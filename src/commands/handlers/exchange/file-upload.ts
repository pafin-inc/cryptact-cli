import { Command } from "commander";
import * as fs from "fs";
import * as path from "path";
import { errors } from "../../../i18n/cli-errors";
import { apiPost } from "../../../lib/api-client";
import {
  CliError,
  ExitCode,
  fetchOrTransportError,
  NetworkError,
  readOrTransportError,
  UsageError
} from "../../../lib/errors";
import { t } from "../../../lib/i18n";
import { isJsonMode, printJson, success } from "../../../lib/output";

interface FileUploadOptions {
  exchangeFileId?: string;
  subId?: string;
  password?: string;
  timezone?: string;
}

/** Reads the file to upload, with typed errors before any request: exit 4 for a missing
 *  path or a directory, exit 1 for any other filesystem failure (e.g. `EACCES`). */
function readUploadFile(filePath: string) {
  let stat: fs.Stats;
  try {
    stat = fs.statSync(filePath);
  } catch (err) {
    if (isErrnoCode(err, "ENOENT") || isErrnoCode(err, "ENOTDIR")) {
      throw new UsageError(t(errors, "fileNotFound", { path: filePath }), "file-not-found", {
        path: filePath
      });
    }
    throw fileUnreadable(filePath, err);
  }
  if (!stat.isFile()) {
    throw new UsageError(t(errors, "notAFile", { path: filePath }), "not-a-file", {
      path: filePath
    });
  }
  try {
    return fs.readFileSync(filePath);
  } catch (err) {
    throw fileUnreadable(filePath, err);
  }
}

function isErrnoCode(err: unknown, code: string): boolean {
  return err instanceof Error && (err as NodeJS.ErrnoException).code === code;
}

function fileUnreadable(filePath: string, err: unknown): CliError {
  const reason = err instanceof Error ? err.message : String(err);
  return new CliError(
    t(errors, "fileUnreadable", { path: filePath, detail: reason }),
    ExitCode.GENERAL,
    "file-unreadable",
    { path: filePath, reason }
  );
}

export async function handler({
  ledgerId,
  options,
  args,
  cmd
}: {
  ledgerId: string;
  options: FileUploadOptions;
  args: { file: string };
  cmd: Command;
}): Promise<void> {
  const filePath = path.resolve(args.file);
  const fileBuffer = readUploadFile(filePath);
  const fileName = path.basename(filePath);
  const fileSize = fileBuffer.byteLength;

  const uploadFile: Record<string, unknown> = {
    exchangeFileId: options.exchangeFileId,
    name: fileName,
    size: fileSize,
    subId: options.subId || null
  };
  if (options.password) uploadFile.password = options.password;

  // Step 1: Pre-upload — get S3 presigned URL
  const preUploadBody: Record<string, unknown> = {
    ledgerId,
    files: [uploadFile],
    timezone: options.timezone || null
  };

  const preUpload = await apiPost<{
    results: ({ url: string; fields: Record<string, string> } | null)[];
  }>("/exchange-file/pre-upload", preUploadBody);

  const presigned = preUpload.results?.[0];
  if (!presigned) {
    throw new CliError(
      t(errors, "presignedUrlMissing"),
      ExitCode.GENERAL,
      "presigned-url-missing",
      {
        route: "/exchange-file/pre-upload"
      }
    );
  }

  // Step 2: Upload to S3 via multipart form
  const formData = new FormData();
  for (const [key, value] of Object.entries(presigned.fields)) {
    formData.append(key, value);
  }
  formData.append("file", new Blob([fileBuffer]), fileName);

  const s3Res = await fetchOrTransportError(
    presigned.url,
    { method: "POST", body: formData },
    "file-upload-unreachable"
  );
  if (!s3Res.ok) {
    // A complete S3 error is exit 5 below; one whose body drops is a transport failure (exit 1).
    const text = await readOrTransportError(
      s3Res,
      r => r.text(),
      { url: presigned.url, method: "POST" },
      "file-upload-interrupted"
    );
    throw new NetworkError(
      t(errors, "fileUploadFailed", { status: s3Res.status, detail: text }),
      "file-upload-failed",
      { status: s3Res.status, body: text }
    );
  }

  // Step 3: Post-upload — notify backend
  const postUploadBody: Record<string, unknown> = {
    ledgerId,
    files: [
      {
        ...uploadFile,
        bucket: presigned.fields.bucket || presigned.fields.Bucket,
        key: presigned.fields.key || presigned.fields.Key
      }
    ],
    timezone: options.timezone || null
  };

  const result = await apiPost<Record<string, unknown>>(
    "/exchange-file/post-upload",
    postUploadBody
  );

  if (isJsonMode(cmd)) {
    printJson(result);
    return;
  }

  success(`File "${fileName}" uploaded successfully.`);
}
