import { getConfig } from "./config";
import { resolveLocale } from "./i18n";

interface OnboardingInfo {
  role: string;
  onboarded: boolean;
}

/**
 * Only a `Verified` account is set up on its first web login (the backend's
 * `/oauth/callback`), which CLI logins never reach. Admin, Enterprise and
 * Customer accounts may stay `onboarded: false` and must not be held back.
 */
export function needsSetup(info: OnboardingInfo): boolean {
  return info.role === "Verified" && !info.onboarded;
}

/** The web login: its callback sets the account up and opens the setup wizard. */
export function setupUrl(): string {
  return `${getConfig().apiUrl}/oauth/authorize?locale=${resolveLocale()}`;
}
