import { Command } from "commander";
import { errors } from "../../../i18n/cli-errors";
import { refreshAccessToken, revokeConsent, revokeToken } from "../../../lib/auth-flow";
import { clearCustomer } from "../../../lib/customer-store";
import { reportError } from "../../../lib/default-handler";
import { CliError, ExitCode } from "../../../lib/errors";
import { t } from "../../../lib/i18n";
import { isJsonMode, printJson, success } from "../../../lib/output";
import { clearEnterpriseCache, clearUserInfoCache } from "../../../lib/resolve-enterprise";
import { clearTokens, loadTokens } from "../../../lib/token-store";

// Server-side revoke, then clear local. Client-scoped consent revoke is the real kill:
// drops access + refresh tokens + activity entry, spares the shared login session.
async function revokeServerSide(): Promise<Error | null> {
  let tokens = loadTokens();
  if (!tokens) return null;

  // Ensure a valid access token for consent revocation (introspect rejects expired tokens).
  const now = Math.floor(Date.now() / 1000);
  if (tokens.expires_at - now < 60 && tokens.refresh_token) {
    try {
      tokens = await refreshAccessToken(tokens.refresh_token);
    } catch {
      // Proceed with the potentially expired token.
    }
  }

  try {
    await revokeConsent(tokens.access_token);
  } catch (err) {
    // Backstop: consent endpoint (pafinUrl) is down but Hydra (different host) may be up, so
    // revoke the refresh token directly. Best-effort; surface the original consent error.
    if (tokens.refresh_token) {
      await revokeToken(tokens.refresh_token).catch(() => {});
    }
    return err instanceof Error ? err : new Error(String(err));
  }

  return null;
}

export async function handler({
  cmd
}: {
  options: Record<string, unknown>;
  cmd: Command;
}): Promise<void> {
  const revocationError = await revokeServerSide();

  clearTokens();
  clearCustomer();
  clearEnterpriseCache();
  clearUserInfoCache();

  if (isJsonMode(cmd)) {
    printJson({ loggedOut: true });
  } else if (!revocationError) {
    success("Logged out. Tokens cleared.");
  }

  // After the stdout result: the local cleanup above already happened either way.
  if (revocationError) {
    reportError(
      new CliError(
        t(errors, "logoutRevocationFailed"),
        ExitCode.GENERAL,
        "server-revocation-failed",
        { reason: revocationError.message }
      ),
      cmd
    );
  }
}
