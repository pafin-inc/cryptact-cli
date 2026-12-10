import { Command } from "commander";
import { errors } from "../../../i18n/cli-errors";
import { login } from "../../../lib/auth-flow";
import { clearCustomer } from "../../../lib/customer-store";
import { t } from "../../../lib/i18n";
import { needsSetup, setupUrl } from "../../../lib/onboarding";
import { isJsonMode, printJson, warn } from "../../../lib/output";
import {
  clearEnterpriseCache,
  clearUserInfoCache,
  getUserInfo
} from "../../../lib/resolve-enterprise";

export async function handler({
  options,
  cmd
}: {
  options: Record<string, unknown>;
  cmd: Command;
}): Promise<void> {
  if (options.deviceCode) {
    const { deviceCodeLogin } = await import("../../../lib/device-code-flow");
    await deviceCodeLogin();
  } else {
    await login();
  }

  // A fresh login may be a different account: drop the prior account's cached
  // orgId / selected customer so they aren't reused (logout clears them too).
  clearCustomer();
  clearEnterpriseCache();
  clearUserInfoCache();

  // A new account is only set up by a web login; send it there before any API command.
  // Best effort: the login itself succeeded, and every API command checks again.
  const info = await getUserInfo().catch(() => undefined);
  const url = info && needsSetup(info) ? setupUrl() : undefined;
  if (url) {
    if (!isJsonMode(cmd)) warn(t(errors, "onboardingRequired", { url }));
    try {
      const open = (await import("open")).default;
      await open(url);
    } catch {
      // Headless (e.g. `--device-code` over SSH): the printed URL is enough.
    }
  }

  if (isJsonMode(cmd)) {
    printJson({
      authenticated: true,
      method: options.deviceCode ? "device_code" : "pkce",
      ...(url && { onboarded: false, setupUrl: url })
    });
  }
}
