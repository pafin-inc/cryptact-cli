/** Single ledger per account, derived from the id token. Customer-aware paths are enterprise-only. */

import { errors } from "../i18n/cli-errors";
import { apiPost } from "./api-client";
import { UsageError } from "./errors";
import { t } from "./i18n";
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
  // `--customer` is enterprise-only — fail loudly instead of silently falling
  // back to the caller's own ledger.
  if (customerGuidOverride) {
    throw new UsageError(t(errors, "customerFlagUnsupported"));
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
