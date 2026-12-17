/**
 * Help text shared by the Commander tree (`index.ts`) and the shell completion
 * scripts (`completions.ts`), so the two can't drift apart.
 */
import { help } from "../i18n/cli-help";
import { t } from "./i18n";

/** Options declared on the root program and accepted by every command. */
export const GLOBAL_OPTIONS: readonly { flag: string; description: string; values?: string[] }[] = [
  {
    flag: "--json",
    description: "Output raw JSON instead of formatted tables (same as --format json)"
  },
  {
    flag: "--format <format>",
    description: "Output format: table (default), json, or csv",
    values: ["table", "json", "csv"]
  },
  {
    flag: "--customer <customerGuid>",
    description:
      "Client to work on for this command (tax accountants; IDs from `ledger accessible`)"
  }
];

/** Description of a group made only of extra commands (no route group behind it). */
export function extraGroupDescription(name: string): string | undefined {
  switch (name) {
    case "auth":
      return t(help, "authGroup");
    case "reference":
      return t(help, "referenceGroup");
    default:
      return undefined;
  }
}
