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

export class CliError extends Error {
  readonly exitCode: ExitCodeValue;
  /** Machine-readable error code, when the API supplied one. Carried through to `--json` output. */
  readonly code?: string;
  constructor(message: string, exitCode: ExitCodeValue = ExitCode.GENERAL, code?: string) {
    super(message);
    this.name = new.target.name;
    this.exitCode = exitCode;
    this.code = code;
  }
}

/** Not logged in, or the API rejected the session (401). A 403 is an ApiError: the
 * account is not permitted and logging in again will not change that. */
export class AuthError extends CliError {
  constructor(message: string) {
    super(message, ExitCode.AUTH);
  }
}

/** The API rate-limited the request (429). Safe to retry later. */
export class RateLimitError extends CliError {
  constructor(message: string) {
    super(message, ExitCode.RATE_LIMIT);
  }
}

/** Invalid arguments/flags, or a refused destructive command (missing --execute). */
export class UsageError extends CliError {
  constructor(message: string) {
    super(message, ExitCode.BAD_PARAMS);
  }
}

/** The request never reached the API (DNS, connection reset, timeout). */
export class NetworkError extends CliError {
  constructor(message: string) {
    super(message, ExitCode.NETWORK);
  }
}

/** The API answered with a non-auth, non-rate-limit error status. */
export class ApiError extends CliError {
  readonly status: number;
  constructor(message: string, status: number, code?: string) {
    super(message, status === 400 || status === 422 ? ExitCode.BAD_PARAMS : ExitCode.GENERAL, code);
    this.status = status;
  }
}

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
  constructor(status: number) {
    super(t(errors, "legalConsentRequired"), status, LEGAL_CONSENT_REQUIRED_CODE);
  }
}

// Not imported from @cryptact/dashboard-common, for the same reason as above.
export const REAUTH_REQUIRED_CODE = "user-auth-reauth-required";

/** 403 with `error.code === "user-auth-reauth-required"`: deleting your own account
 * needs a re-authentication that only the browser can do. */
export class ReauthRequiredError extends ApiError {
  constructor(status: number) {
    super(t(errors, "reauthRequired"), status, REAUTH_REQUIRED_CODE);
  }
}

export const ONBOARDING_REQUIRED_CODE = "onboarding-required";

/** A `Verified` account that has not been set up yet: it has no ledger until the
 * user finishes setup in the browser. Retrying or re-logging in does not clear it. */
export class OnboardingRequiredError extends CliError {
  constructor(url: string) {
    super(t(errors, "onboardingRequired", { url }), ExitCode.GENERAL, ONBOARDING_REQUIRED_CODE);
  }
}

export function exitCodeForError(err: unknown): ExitCodeValue {
  return err instanceof CliError ? err.exitCode : ExitCode.GENERAL;
}
