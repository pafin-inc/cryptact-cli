import { errors } from "../i18n/cli-errors";
import { refreshAccessToken } from "./auth-flow";
import { getConfig, version } from "./config";
import {
  ApiError,
  AuthError,
  ConsentRequiredError,
  LEGAL_CONSENT_REQUIRED_CODE,
  NetworkError,
  RateLimitError,
  REAUTH_REQUIRED_CODE,
  ReauthRequiredError
} from "./errors";
import { t } from "./i18n";
import { loadTokens, StoredTokens, saveTokens } from "./token-store";

type ApiErrorResponse = {
  success: false;
  error: { code: string; params?: Record<string, unknown> };
};

function isRecord(data: unknown): data is Record<string, unknown> {
  return typeof data === "object" && data !== null;
}

function isApiError(data: unknown): data is ApiErrorResponse {
  return isRecord(data) && data.success === false;
}

/** Reads `error.code` off a parsed error body, if it has that shape. */
function errorCodeFromParsed(data: unknown): string | undefined {
  if (!isRecord(data) || !isRecord(data.error)) return undefined;
  const code = data.error.code;
  return typeof code === "string" ? code : undefined;
}

/** Best-effort read of `error.code` from a raw error body; `undefined` for non-JSON bodies. */
function errorCodeFromBody(text: string): string | undefined {
  try {
    return errorCodeFromParsed(JSON.parse(text));
  } catch {
    return undefined;
  }
}

async function getValidToken(): Promise<string> {
  const tokens = loadTokens();
  if (!tokens) {
    throw new AuthError(t(errors, "notLoggedIn"));
  }

  const now = Math.floor(Date.now() / 1000);
  if (tokens.expires_at - now < 60) {
    // Token is about to expire, refresh it
    let refreshed: StoredTokens;
    try {
      refreshed = await refreshAccessToken(tokens.refresh_token);
    } catch {
      throw new AuthError(t(errors, "sessionExpired"));
    }
    // Hydra may omit `id_token` on a refresh response; keep the previous one so
    // the `sub`-derived defaults (`ownUserguid`, enterprise lookup) survive a refresh.
    const merged: StoredTokens = { ...refreshed, id_token: refreshed.id_token ?? tokens.id_token };
    saveTokens(merged);
    return merged.access_token;
  }

  return tokens.access_token;
}

/** GET retries on transient failures (network error / 5xx / 429). */
const READ_RETRIES = 2;
const RETRY_DELAY_MS = [300, 1000];

async function requestOnce<T>(method: string, path: string, body?: unknown): Promise<T> {
  const config = getConfig();
  const token = await getValidToken();

  const url = `${config.apiUrl}${path}`;
  const headers: Record<string, string> = {
    Authorization: token,
    "X-Cryptact-Client": `cryptact-cli:v${version}`,
    "Content-Type": "application/json"
  };

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (err) {
    throw new NetworkError(
      t(errors, "apiUnreachable", {
        method,
        path,
        detail: err instanceof Error ? err.message : String(err)
      })
    );
  }

  if (!res.ok) {
    const text = await res.text();
    const message = t(errors, "apiRequestFailed", {
      status: res.status,
      method,
      path,
      detail: text
    });
    // 401 only: the session is bad and `auth login` fixes it. A 403 means the
    // account lacks permission — re-logging in changes nothing, so it stays an
    // ApiError.
    if (res.status === 401) throw new AuthError(message);
    if (res.status === 429) throw new RateLimitError(message);
    if (res.status === 403 && errorCodeFromBody(text) === LEGAL_CONSENT_REQUIRED_CODE) {
      throw new ConsentRequiredError(res.status);
    }
    if (res.status === 403 && errorCodeFromBody(text) === REAUTH_REQUIRED_CODE) {
      throw new ReauthRequiredError(res.status);
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) return {} as unknown as T;

  let data: unknown;
  try {
    data = await res.json();
  } catch {
    // Proxy error page or empty body — not an API response. NetworkError, not
    // ApiError: isRetryable() gates on `status >= 500`, so a 2xx ApiError never retries.
    throw new NetworkError(t(errors, "apiNonJsonBody", { status: res.status, method, path }));
  }
  if (isApiError(data)) {
    const errCode = data.error?.code || "UNKNOWN";
    throw new ApiError(t(errors, "apiErrorCode", { code: errCode }), res.status);
  }

  return data as T;
}

function isRetryable(err: unknown): boolean {
  if (err instanceof NetworkError) return true;
  if (err instanceof RateLimitError) return true;
  if (err instanceof ApiError) return err.status >= 500;
  return false;
}

/**
 * Reads (GET) retry transient failures. Mutations (POST/PUT/DELETE) are sent
 * exactly once: a timed-out mutation may still have been applied server-side,
 * and retrying it could duplicate the write. Callers decide, not the client.
 */
async function apiRequest<T>(method: string, path: string, body?: unknown): Promise<T> {
  if (method !== "GET") {
    return requestOnce<T>(method, path, body);
  }
  let lastError: unknown;
  for (let attempt = 0; attempt <= READ_RETRIES; attempt++) {
    if (attempt > 0) {
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS[attempt - 1]));
    }
    try {
      return await requestOnce<T>(method, path, body);
    } catch (err) {
      if (!isRetryable(err)) throw err;
      lastError = err;
    }
  }
  throw lastError;
}

export async function apiGet<T>(path: string): Promise<T> {
  return apiRequest<T>("GET", path);
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  return apiRequest<T>("POST", path, body);
}

export async function apiPut<T>(path: string, body?: unknown): Promise<T> {
  return apiRequest<T>("PUT", path, body);
}

export async function apiDelete<T>(path: string, body?: unknown): Promise<T> {
  return apiRequest<T>("DELETE", path, body);
}
