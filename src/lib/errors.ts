/**
 * Typed CLI errors and process exit codes.
 *
 * Scripts and agents branch on the exit code instead of parsing stderr:
 *   0 success · 1 general · 2 auth · 3 rate-limit · 4 bad params · 5 network
 */

import { errors } from "../i18n/cli-errors";
import { t } from "./i18n";

export const ExitCode = {
  OK: 0,
  GENERAL: 1,
  AUTH: 2,
  RATE_LIMIT: 3,
  BAD_PARAMS: 4,
  NETWORK: 5
} as const;

export type ExitCodeValue = (typeof ExitCode)[keyof typeof ExitCode];

/** Local failures carry structured context. API failures keep their raw body as a string. */
type LocalErrorDetail = Readonly<Record<string, unknown>>;

export class CliError extends Error {
  readonly exitCode: ExitCodeValue;
  /** Machine-readable local or API error code, carried through to `--json` output. */
  readonly code?: string;
  readonly detail?: LocalErrorDetail | string;
  constructor(
    message: string,
    exitCode: ExitCodeValue,
    code?: string,
    detail?: LocalErrorDetail | string
  ) {
    super(message);
    this.name = new.target.name;
    this.exitCode = exitCode;
    this.code = code;
    this.detail = detail;
  }
}

/** Not logged in, or the API rejected the session (401). A 403 is an ApiError: the
 * account is not permitted and logging in again will not change that. */
export class AuthError extends CliError {
  constructor(message: string, code?: string, detail?: LocalErrorDetail | string) {
    super(message, ExitCode.AUTH, code, detail);
  }
}

/** No stored session: `auth login` has not run (or `auth logout` cleared it). */
export const NOT_LOGGED_IN_CODE = "not-logged-in";
/** The stored session could not be refreshed; `auth login` starts a new one. */
export const SESSION_EXPIRED_CODE = "session-expired";
/** A 401 whose body named no error code. */
export const UNAUTHORIZED_CODE = "unauthorized";
/** A 429 whose body named no error code. */
export const RATE_LIMITED_CODE = "rate-limited";
/** Any other API failure whose body named no error code (a proxy page, `{ success: false }`). */
export const API_ERROR_CODE = "api-error";

/** The API rate-limited the request (429). Safe to retry later. */
export class RateLimitError extends CliError {
  constructor(message: string, code?: string, detail?: string) {
    super(message, ExitCode.RATE_LIMIT, code, detail);
  }
}

/** Invalid arguments/flags, or a refused destructive command (missing --execute). */
export class UsageError extends CliError {
  constructor(message: string, code: string, detail: LocalErrorDetail = {}) {
    super(message, ExitCode.BAD_PARAMS, code, detail);
  }
}

/** The request never reached the API (DNS, connection reset, timeout). */
export class NetworkError extends CliError {
  constructor(message: string, code: string, detail: LocalErrorDetail) {
    super(message, ExitCode.NETWORK, code, detail);
  }
}

/** The API answered with a non-auth, non-rate-limit error status. */
export class ApiError extends CliError {
  readonly status: number;
  /** The raw response body, for `--json` error output. */
  declare readonly detail?: string;
  constructor(message: string, status: number, code?: string, detail?: string) {
    super(
      message,
      status === 400 || status === 422 ? ExitCode.BAD_PARAMS : ExitCode.GENERAL,
      code,
      detail
    );
    this.status = status;
  }
}

// Mirrors CttApiErrorCode.GeneralInvalidRequest in packages/common/src/ctt-api-error-code.ts
// (not imported, for the same reason as LEGAL_CONSENT_REQUIRED_CODE below).
/** The API's request validation failed; the response does not name the field. */
export const GENERAL_INVALID_REQUEST_CODE = "general-invalid-request";

// Mirrors CttApiErrorCode.LegalConsentRequired in
// packages/common/src/ctt-api-error-code.ts. Not imported from
// @cryptact/dashboard-common: that package is a devDependency here (used only
// by the spec generator), and importing it at runtime would break the CLI
// once published outside the monorepo.
export const LEGAL_CONSENT_REQUIRED_CODE = "legal-consent-required";

/** 403 with `error.code === "legal-consent-required"`: the account is blocked
 * until a human accepts the updated Terms of Use / Privacy Policy in the web
 * or mobile app. Re-logging in or retrying does not clear it. */
export class ConsentRequiredError extends ApiError {
  constructor(status: number, detail?: string) {
    super(t(errors, "legalConsentRequired"), status, LEGAL_CONSENT_REQUIRED_CODE, detail);
  }
}

// Not imported from @cryptact/dashboard-common, for the same reason as above.
export const REAUTH_REQUIRED_CODE = "user-auth-reauth-required";

/** 403 with `error.code === "user-auth-reauth-required"`: deleting your own account
 * needs a re-authentication that only the browser can do. */
export class ReauthRequiredError extends ApiError {
  constructor(status: number, detail?: string) {
    super(t(errors, "reauthRequired"), status, REAUTH_REQUIRED_CODE, detail);
  }
}

export const ONBOARDING_REQUIRED_CODE = "onboarding-required";

/** A `Verified` account that has not been set up yet: it has no ledger until the
 * user finishes setup in the browser. Retrying or re-logging in does not clear it. */
export class OnboardingRequiredError extends CliError {
  constructor(url: string) {
    super(t(errors, "onboardingRequired", { url }), ExitCode.GENERAL, ONBOARDING_REQUIRED_CODE, {
      url
    });
  }
}

/** `fetch`, with a transport rejection (DNS, connection reset, TLS) raised as a typed
 *  `CliError` so `--json` still gets an envelope. HTTP error statuses resolve as usual.
 *  Exit 1, not 5: login, logout and upload transport failures always exited 1, and
 *  scripts branch on it. Only API requests (`api-client`) report exit 5. */
export async function fetchOrTransportError(
  url: string,
  init: RequestInit,
  code: string
): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    throw new CliError(
      t(errors, "serverUnreachable", { url, detail: reason }),
      ExitCode.GENERAL,
      code,
      {
        method: init.method ?? "GET",
        url,
        reason
      }
    );
  }
}

/** Reads the body of a `fetchOrTransportError` response. A connection dropped after the
 *  headers is a transport failure too: exit 1, typed so `--json` still gets an envelope.
 *  A complete body that `read` cannot parse (`SyntaxError`, e.g. an empty 200 to `json()`)
 *  is exit 1 under `invalidCode` when given, and rethrown unchanged otherwise. */
export async function readOrTransportError<T>(
  res: Response,
  read: (res: Response) => Promise<T>,
  request: { url: string; method: string },
  code: string,
  invalidCode?: string
): Promise<T> {
  try {
    return await read(res);
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    // By name, not `instanceof`: the body parser may raise it from another realm.
    if ((err as { name?: unknown } | null)?.name === "SyntaxError") {
      if (invalidCode === undefined) throw err;
      throw new CliError(
        t(errors, "responseInvalid", { url: request.url, status: res.status }),
        ExitCode.GENERAL,
        invalidCode,
        // No `reason`: a JSON `SyntaxError` quotes the body, which may hold credentials.
        { method: request.method, url: request.url, status: res.status }
      );
    }
    throw new CliError(
      t(errors, "responseInterrupted", { url: request.url, status: res.status, detail: reason }),
      ExitCode.GENERAL,
      code,
      { method: request.method, url: request.url, status: res.status, reason }
    );
  }
}

/** A non-fatal notice about the command's input (e.g. an enum check skipped on request). */
export interface CliWarning {
  message: string;
  code: string;
  detail: LocalErrorDetail;
}

export function exitCodeForError(err: unknown): ExitCodeValue {
  return err instanceof CliError ? err.exitCode : ExitCode.GENERAL;
}
