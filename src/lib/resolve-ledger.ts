/**
 * Personal accounts: their single ledger, derived from the id token. Tax-accountant (Enterprise)
 * and client (Customer) logins: a ledger from `/ledger/accessible`, picked with `--customer`.
 */

import { errors } from "../i18n/cli-errors";
import { apiGet, apiPost } from "./api-client";
import { UsageError } from "./errors";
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
        t(errors, "customerNotAccessible", { customerGuid: customerGuidOverride })
      );
    }
    return match.ledgerId;
  }

  if (ledgers.length === 0) {
    throw new Error(t(errors, "noActiveClient"));
  }
  if (ledgers.length > 1) {
    const list = ledgers
      .map(l => `  ${l.customerGuid ?? "-"}  ${l.customerName ?? t(errors, "unknownLedgerOwner")}`)
      .join("\n");
    throw new UsageError(t(errors, "multipleCustomerLedgers", { customers: list }));
  }
  return ledgers[0].ledgerId;
}

function getUserGuidFromIdToken(): string {
  const tokens = loadTokens();
  if (!tokens?.id_token) {
    throw new Error(t(errors, "noIdToken"));
  }
  const parts = tokens.id_token.split(".");
  const payload = parts[1];
  if (!payload) {
    throw new Error(t(errors, "malformedIdToken"));
  }
  const decoded = JSON.parse(Buffer.from(payload, "base64url").toString());
  if (!decoded.sub) {
    throw new Error(t(errors, "noUserIdentity"));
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
    throw new UsageError(t(errors, "customerFlagEnterpriseOnly"));
  }
  const userguid = getUserGuidFromIdToken();
  const data = await apiPost<LedgerSearchResponse>("/ledger/search", {
    filter: { userguid, orgId: null },
    offset: 0
  });

  if (data.results.length === 0) {
    throw new Error(t(errors, "noLedger"));
  }

  if (data.results.length > 1) {
    const list = data.results
      .map(r => `  ${r.ledgerId} (${r.email || r.customerName || t(errors, "unknownLedgerOwner")})`)
      .join("\n");
    throw new Error(t(errors, "multipleLedgers", { ledgers: list }));
  }

  return data.results[0].ledgerId;
}
