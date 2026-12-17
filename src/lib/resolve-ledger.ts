/**
 * Personal accounts: their single ledger, derived from the id token. Tax-accountant (Enterprise)
 * and client (Customer) logins: a ledger from `/ledger/accessible`, picked with `--customer`.
 */

import { errors } from "../i18n/cli-errors";
import { apiGet, apiPost } from "./api-client";
import { CliError, ExitCode, UsageError } from "./errors";
import { t } from "./i18n";
import { getUserInfo } from "./resolve-enterprise";
import { loadTokens } from "./token-store";

interface LedgerSearchResult {
  ledgerId: string;
  customerName: string | null;
  email: string | null;
}

interface LedgerSearchResponse {
  results: LedgerSearchResult[];
  total: number;
}

interface AccessibleLedger {
  ledgerId: string;
  customerGuid: string | null;
  customerName: string | null;
}

/** A tax-accountant's clients, or a client login's own ledger. */
async function resolveOrganizationLedgerId(customerGuidOverride?: string): Promise<string> {
  const { ledgers } = await apiGet<{ ledgers: AccessibleLedger[] }>("/ledger/accessible");

  if (customerGuidOverride) {
    const match = ledgers.find(
      l => l.customerGuid?.toLowerCase() === customerGuidOverride.toLowerCase()
    );
    if (!match) {
      throw new UsageError(
        t(errors, "customerNotAccessible", { customerGuid: customerGuidOverride }),
        "customer-not-accessible",
        { flag: "--customer", value: customerGuidOverride }
      );
    }
    return match.ledgerId;
  }

  if (ledgers.length === 0) {
    throw new CliError(t(errors, "noActiveClient"), ExitCode.GENERAL, "no-active-client", {
      customerGuids: []
    });
  }
  if (ledgers.length > 1) {
    const list = ledgers
      .map(l => `  ${l.customerGuid ?? "-"}  ${l.customerName ?? t(errors, "unknownLedgerOwner")}`)
      .join("\n");
    throw new UsageError(
      t(errors, "multipleCustomerLedgers", { customers: list }),
      "multiple-customer-ledgers",
      { flag: "--customer", customerGuids: ledgers.map(l => l.customerGuid) }
    );
  }
  return ledgers[0].ledgerId;
}

function getUserGuidFromIdToken(): string {
  const tokens = loadTokens();
  if (!tokens?.id_token) {
    throw new CliError(t(errors, "noIdToken"), ExitCode.GENERAL, "missing-id-token", {
      field: "id_token"
    });
  }
  const parts = tokens.id_token.split(".");
  const payload = parts[1];
  if (!payload) {
    throw new CliError(t(errors, "malformedIdToken"), ExitCode.GENERAL, "malformed-id-token", {
      field: "id_token"
    });
  }
  let decoded: { sub?: unknown } | null;
  try {
    decoded = JSON.parse(Buffer.from(payload, "base64url").toString());
  } catch {
    decoded = null;
  }
  if (typeof decoded !== "object" || decoded === null) {
    throw new CliError(t(errors, "malformedIdToken"), ExitCode.GENERAL, "malformed-id-token", {
      field: "id_token"
    });
  }
  if (!decoded.sub) {
    throw new CliError(t(errors, "noUserIdentity"), ExitCode.GENERAL, "missing-user-identity", {
      field: "sub"
    });
  }
  return decoded.sub as string;
}

export async function resolveLedgerId(customerGuidOverride?: string): Promise<string> {
  const { role } = await getUserInfo();
  if (role === "Enterprise" || role === "Customer") {
    return resolveOrganizationLedgerId(customerGuidOverride);
  }
  // Fail loudly instead of silently falling back to the caller's own ledger.
  if (customerGuidOverride) {
    throw new UsageError(t(errors, "customerFlagEnterpriseOnly"), "customer-flag-unavailable", {
      flag: "--customer",
      role
    });
  }
  const userguid = getUserGuidFromIdToken();
  const data = await apiPost<LedgerSearchResponse>("/ledger/search", {
    filter: { userguid, orgId: null },
    offset: 0
  });

  if (data.results.length === 0) {
    throw new CliError(t(errors, "noLedger"), ExitCode.GENERAL, "no-ledger", { ledgerIds: [] });
  }

  if (data.results.length > 1) {
    const list = data.results
      .map(r => `  ${r.ledgerId} (${r.email || r.customerName || t(errors, "unknownLedgerOwner")})`)
      .join("\n");
    throw new CliError(
      t(errors, "multipleLedgers", { ledgers: list }),
      ExitCode.GENERAL,
      "multiple-ledgers",
      { ledgerIds: data.results.map(r => r.ledgerId) }
    );
  }

  return data.results[0].ledgerId;
}
