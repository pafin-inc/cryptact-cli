// @generated — route-driven CLI spec. Do not edit by hand.

export interface OptionDef {
  flag: string;
  key: string;
  description: string;
  required?: boolean;
  type: "string" | "number" | "boolean" | "json";
  /** Name under which the full value list lives in enumRegistry. Set for every enum field. */
  enumRef?: string;
  /** For JSON flags (arrays, nested objects), enum names reachable inside. */
  nestedEnumRefs?: string[];
  /** Example value from `.meta({ example })`, shown in help and completions. */
  example?: string;
  /** CLI-only flag: surfaced to runtime hooks via `ctx.locals`, never sent to the API. */
  local?: true;
  /** Schema-required but nullable: dispatcher sends `null` when the flag is absent. */
  sendNull?: true;
  /** Nullable in the schema: the literal value `null` on the flag is sent as JSON null. */
  nullable?: true;
  /** Schema-required nested object: dispatcher materialises `{}` when no child flag is set. */
  ensureObject?: true;
  /** Schema-required array: dispatcher sends `[]` ("no constraint") when the flag is absent. */
  ensureArray?: true;
  /** Dispatcher fills this with the caller's own organization when it is absent. */
  fillOwnOrg?: true;
  /** JSON array flag that also takes a comma-separated list (a value not starting with `[`). */
  csv?: true;
  /** With `csv`, each item becomes `{ [csvItemKey]: item }`. */
  csvItemKey?: string;
  /** Dispatcher resolves this value at runtime when the flag is absent. */
  runtimeDefault?: "ledgerReportingCcy" | "connectedExchanges";
  /** Top-level JSON shape the schema requires; checked locally before sending. */
  jsonShape?: "array" | "object";
  /** Enum flag whose value matches in any case (`jpy` → `JPY`). */
  caseInsensitive?: true;
}

export interface ArgumentDef {
  name: string;
  description: string;
  required: boolean;
  /** Original `:param` name when the CLI-facing name was renamed via override. */
  paramName?: string;
  /** Nested request-schema field this positional also fills. */
  bodyPath?: string;
}

export interface CommandDef {
  name: string;
  groupKey: string;
  routeKey: string;
  method: string;
  path: string;
  type: "query" | "mutation";
  paged?: true;
  needsLedger?: true;
  /** Dot-path the resolved ledgerId is written to when it isn't the top-level `ledgerId` key. */
  ledgerIdPath?: string;
  /** Requires --execute (or CRYPTACT_CLI_NO_CONFIRM=1) to run. */
  destructive?: true;
  /** Requires --execute, as `destructive` does, when each of these option keys is null or omitted. */
  destructiveWhenNull?: string[];
  description: string;
  aliases?: string[];
  enterprise?: true;
  hidden?: true;
  arguments?: ArgumentDef[];
  options?: OptionDef[];
  /** Numeric response enums by field name: code → member name, for table output. */
  responseEnumNames?: Record<string, Record<string, string>>;
}

export interface GroupDef {
  name: string;
  description?: string;
  aliases?: string[];
  enterprise?: true;
  hidden?: true;
  commands: CommandDef[];
}

export const spec: GroupDef[] = [
  {
    name: "billing",
    description: "Billing and subscription",
    aliases: ["stripe"],
    commands: [
      {
        name: "invoices",
        groupKey: "stripeRoutes",
        routeKey: "listInvoices",
        method: "GET",
        path: "/stripe/invoices",
        type: "query",
        description: "Show invoice history",
        options: [
          {
            flag: "--ending-before <ending-before>",
            key: "endingBefore",
            description: "endingBefore",
            required: false,
            type: "string"
          },
          {
            flag: "--limit <n>",
            key: "limit",
            description: "limit",
            required: false,
            type: "number"
          },
          {
            flag: "--starting-after <starting-after>",
            key: "startingAfter",
            description: "startingAfter",
            required: false,
            type: "string"
          }
        ]
      },
      {
        name: "plan",
        groupKey: "stripeRoutes",
        routeKey: "getSubscription",
        method: "GET",
        path: "/stripe/subscription",
        type: "query",
        description: "Show current subscription plan"
      },
      {
        name: "plans",
        groupKey: "stripeRoutes",
        routeKey: "getPlans",
        method: "GET",
        path: "/stripe/plans",
        type: "query",
        description: "List available subscription plans"
      }
    ]
  },
  {
    name: "defi",
    description: "DeFi transaction management",
    commands: [
      {
        name: "accept-all",
        groupKey: "defiRoutes",
        routeKey: "acceptAllSuggestions",
        method: "POST",
        path: "/defi/user-edit/accept-all-suggestions",
        type: "mutation",
        needsLedger: true,
        destructive: true,
        description: "Accept all DeFi suggestions",
        options: [
          {
            flag: "--start-time <n>",
            key: "startTime",
            description: "Start time filter (epoch ms).",
            required: false,
            type: "number"
          },
          {
            flag: "--end-time <n>",
            key: "endTime",
            description: "End time filter (epoch ms).",
            required: false,
            type: "number"
          },
          {
            flag: "--chain-family <chain-family>",
            key: "chainFamily",
            description:
              'Chain family to scope to (e.g. \'EVM\'). Omit to cover all chain families. (one of: "EVM", "SOLANA", "COSMOS", "BITCOIN", "CARDANO", "SUI")',
            required: false,
            type: "string",
            enumRef: "chain-family"
          }
        ]
      },
      {
        name: "delete-edit",
        groupKey: "defiRoutes",
        routeKey: "deleteUserEdit",
        method: "DELETE",
        path: "/defi/user-edit",
        type: "mutation",
        needsLedger: true,
        destructive: true,
        description: "Delete a DeFi transaction user edit",
        options: [
          {
            flag: "--transactions <json>",
            key: "transactions",
            description: "transactions — JSON array",
            required: true,
            type: "json",
            jsonShape: "array"
          }
        ]
      },
      {
        name: "edit",
        groupKey: "defiRoutes",
        routeKey: "putUserEdit",
        method: "PUT",
        path: "/defi/user-edit",
        type: "mutation",
        needsLedger: true,
        destructiveWhenNull: ["action", "transferType"],
        description: "Edit a DeFi transaction classification",
        options: [
          {
            flag: "--transactions <json>",
            key: "transactions",
            description:
              "Transactions to reclassify, each a [chain, txHash] pair — chain is the UPPERCASE chain name as returned by DeFi transactions (e.g. 'ETHEREUM'). — JSON array",
            required: true,
            type: "json",
            jsonShape: "array"
          },
          {
            flag: "--action <action>",
            key: "action",
            description:
              "DeFi action to apply (e.g. 'SWAP', 'TRANSFER', 'BONUS', 'PAY', 'HARVEST'). null with a null transferType CLEARS the manual edit of these transactions (an edit already applied is removed at the next sync); repeating it changes nothing (24 values — see: cryptact reference show defi_action) — accepts \"null\"",
            required: true,
            type: "string",
            enumRef: "defi_action",
            nullable: true
          },
          {
            flag: "--transfer-type <transfer-type>",
            key: "transferType",
            description:
              "Transfer type for TRANSFER actions: 'BONUS', 'GIVE', 'PAY', 'RECEIVE', 'SELF', 'LOSS' or 'IGNORE' (accepted by this route, but not offered by the per-transaction edit UI); null otherwise. — accepts \"null\"",
            required: false,
            type: "string",
            nullable: true
          }
        ]
      },
      {
        name: "edits",
        groupKey: "defiRoutes",
        routeKey: "searchUserEdits",
        method: "POST",
        path: "/defi/user-edit/search",
        type: "query",
        needsLedger: true,
        description: "List DeFi user edits",
        options: [
          {
            flag: "--chains <json>",
            key: "chains",
            description:
              "UPPERCASE chain names to include (e.g. 'ETHEREUM'). — JSON array or comma-separated list (JSON for items containing commas) (contains enums: cryptact reference show chain)",
            required: true,
            type: "json",
            jsonShape: "array",
            csv: true,
            nestedEnumRefs: ["chain"]
          }
        ]
      },
      {
        name: "mark-risky",
        groupKey: "defiRoutes",
        routeKey: "markUnclassifiedRisky",
        method: "POST",
        path: "/defi/user-edit/mark-risky",
        type: "mutation",
        needsLedger: true,
        destructive: true,
        description: "Mark unclassified transactions as risky",
        options: [
          {
            flag: "--action <action>",
            key: "action",
            description: "DeFi action to assign (e.g. 'FEEONLY', 'BONUS', 'PAY').",
            required: true,
            type: "string"
          },
          {
            flag: "--start-time <n>",
            key: "startTime",
            description: "Start time filter (epoch ms).",
            required: false,
            type: "number"
          },
          {
            flag: "--end-time <n>",
            key: "endTime",
            description: "End time filter (epoch ms).",
            required: false,
            type: "number"
          },
          {
            flag: "--chain-family <chain-family>",
            key: "chainFamily",
            description:
              'Chain family to scope to (e.g. \'EVM\'). Omit to cover all chain families. (one of: "EVM", "SOLANA", "COSMOS", "BITCOIN", "CARDANO", "SUI")',
            required: false,
            type: "string",
            enumRef: "chain-family"
          }
        ]
      },
      {
        name: "mark-transfers-self",
        groupKey: "defiRoutes",
        routeKey: "markUnclassifiedTransfersSelf",
        method: "POST",
        path: "/defi/user-edit/mark-transfers-self",
        type: "mutation",
        needsLedger: true,
        destructive: true,
        description: "Mark unclassified transfers as self-transfers",
        options: [
          {
            flag: "--start-time <n>",
            key: "startTime",
            description: "Start time filter (epoch ms).",
            required: false,
            type: "number"
          },
          {
            flag: "--chain-family <chain-family>",
            key: "chainFamily",
            description:
              'Chain family to scope to (e.g. \'EVM\'). Omit to cover all chain families. (one of: "EVM", "SOLANA", "COSMOS", "BITCOIN", "CARDANO", "SUI")',
            required: false,
            type: "string",
            enumRef: "chain-family"
          }
        ]
      },
      {
        name: "search",
        groupKey: "defiRoutes",
        routeKey: "getLedgerTransactions",
        method: "POST",
        path: "/defi/ledger/:ledgerId",
        type: "query",
        needsLedger: true,
        description: "Search DeFi transactions across the ledger",
        options: [
          {
            flag: "--chains <json>",
            key: "chains",
            description:
              "UPPERCASE chain names to search (e.g. 'ETHEREUM'). Each one must sit in `chainFamily`, so 'ETHEREUM' with chainFamily 'SOLANA' is rejected, as is naming a deprecated chain. Omit to search every non-deprecated chain in the family; SOLANA and SUI hold a single chain each and ignore it entirely. — JSON array or comma-separated list (JSON for items containing commas) (contains enums: cryptact reference show chain)",
            required: false,
            type: "json",
            jsonShape: "array",
            csv: true,
            nestedEnumRefs: ["chain"]
          },
          {
            flag: "--addresses <json>",
            key: "addresses",
            description:
              "The ledger owner's own wallet addresses, in the chain's own format (hex on EVM); matches transactions any of them took part in. Ignored outside EVM, BITCOIN and CARDANO. — JSON array or comma-separated list (JSON for items containing commas)",
            required: false,
            type: "json",
            jsonShape: "array",
            csv: true
          },
          {
            flag: "--services <json>",
            key: "services",
            description:
              "Contract service names. Ignored on BITCOIN and CARDANO. — JSON array or comma-separated list (JSON for items containing commas)",
            required: false,
            type: "json",
            jsonShape: "array",
            csv: true
          },
          {
            flag: "--action-detail <json>",
            key: "actionDetail",
            description:
              "Matches the effective action detail: the user's edit where there is one, the resolved detail otherwise. — JSON array or comma-separated list (JSON for items containing commas) (contains enums: cryptact reference show action-detail)",
            required: false,
            type: "json",
            jsonShape: "array",
            csv: true,
            nestedEnumRefs: ["action-detail"]
          },
          {
            flag: "--asset-hashes <json>",
            key: "assetHashes",
            description:
              "Asset identifiers in the chain's own format: contract address (hex) on EVM, mint (base58) or the literal 'Native SOL' on Solana, denom on Cosmos, coin type on Sui. Ignored on BITCOIN and CARDANO. — JSON array or comma-separated list (JSON for items containing commas)",
            required: false,
            type: "json",
            jsonShape: "array",
            csv: true
          },
          {
            flag: "--methods <json>",
            key: "methods",
            description:
              "Method IDs (hex), not method names. EVM only. — JSON array or comma-separated list (JSON for items containing commas)",
            required: false,
            type: "json",
            jsonShape: "array",
            csv: true
          },
          {
            flag: "--quick-filter <quick-filter>",
            key: "quickFilter",
            description:
              'Preset bucket. The split is unclassified versus classified: CONFIRM covers every unclassified transaction, narrowed by TRANSFERS, UNKNOWN, CONFIRM_OTHERS or CONFIRM_RISKY; IDENTIFIED_ALL covers every classified one, narrowed by IDENTIFIED_AUTO (classified by the dictionary, excluding anything a transfer classification rule matched), IDENTIFIED_MANUAL (classified by a user edit), IDENTIFIED_RULE (classified by a transfer classification rule) or IDENTIFIED_RISKY. AUTO, MANUAL and RULE are disjoint, so surveying every classified transaction needs all three — or IDENTIFIED_ALL. On both sides the subcategories other than the risky one leave out transactions at or above the risk threshold. (one of: "TRANSFERS", "UNKNOWN", "CONFIRM_OTHERS", "CONFIRM_RISKY", "CONFIRM", "IDENTIFIED_AUTO", "IDENTIFIED_MANUAL", "IDENTIFIED_RULE", "IDENTIFIED_RISKY", "IDENTIFIED_ALL")',
            required: false,
            type: "string",
            enumRef: "quick-filter"
          },
          {
            flag: "--hide-risky <true|false>",
            key: "hideRisky",
            description:
              "Leave out transactions at or above the risk threshold, classified or not. Composes with any quickFilter; ignored with CONFIRM_RISKY and IDENTIFIED_RISKY.",
            required: false,
            type: "boolean"
          },
          {
            flag: "--start-time <start-time>",
            key: "startTime",
            description: "Epoch milliseconds, as a string.",
            required: false,
            type: "string"
          },
          {
            flag: "--end-time <end-time>",
            key: "endTime",
            description: "Epoch milliseconds, as a string.",
            required: false,
            type: "string"
          },
          {
            flag: "--sort-order <sort-order>",
            key: "sortOrder",
            description: 'Sort by timestamp. Defaults to ASC. (one of: "ASC", "DESC")',
            required: false,
            type: "string",
            enumRef: "sort-order"
          },
          {
            flag: "--limit <n>",
            key: "limit",
            description:
              "Page size. Omitted reaches the API as 0 and returns no transactions — use 0 deliberately to read `total` alone.",
            required: false,
            type: "number"
          },
          {
            flag: "--page <n>",
            key: "page",
            description:
              "1-based page number; anything below 1 is served as the first page. `total` is the count for the whole filter, not the page.",
            required: false,
            type: "number"
          },
          {
            flag: "--chain-family <chain-family>",
            key: "chainFamily",
            description:
              'Family the `chains` belong to. Required in practice whenever `chains` is set: an omitted family matches no chain, so every named chain is rejected. Omit both to search the EVM family. (one of: "EVM", "SOLANA", "COSMOS", "BITCOIN", "CARDANO", "SUI")',
            required: false,
            type: "string",
            enumRef: "chain-family"
          }
        ]
      },
      {
        name: "stats",
        groupKey: "defiRoutes",
        routeKey: "getLedgerStats",
        method: "POST",
        path: "/defi/ledger/stats",
        type: "query",
        needsLedger: true,
        description: "Show DeFi ledger stats",
        options: [
          {
            flag: "--start-time <n>",
            key: "startTime",
            description:
              "The ledger's lock date in epoch milliseconds; when set, only transactions from the lock date are counted. Other dates are not supported.",
            required: false,
            type: "number"
          },
          {
            flag: "--chain-family <chain-family>",
            key: "chainFamily",
            description:
              'Chain family to report on. Defaults to EVM. (one of: "EVM", "SOLANA", "COSMOS", "BITCOIN", "CARDANO", "SUI")',
            required: false,
            type: "string",
            enumRef: "chain-family"
          }
        ]
      }
    ]
  },
  {
    name: "exchange",
    description: "Exchange API keys, sync, and files",
    aliases: ["exchange-api", "exchange-file"],
    commands: [
      {
        name: "endpoints",
        groupKey: "exchangeApiRoutes",
        routeKey: "getExchangeEndpoints",
        method: "GET",
        path: "/exchange-api/exchange/endpoints",
        type: "query",
        description: "List exchange endpoints",
        options: [
          {
            flag: "--exchange <exchange>",
            key: "exchange",
            description:
              "Exchange identifier (e.g. 'binance', 'bitflyer'). Must be API-capable. (55 values — see: cryptact reference show api_exchange)",
            required: true,
            type: "string",
            enumRef: "api_exchange"
          }
        ]
      },
      {
        name: "file-details",
        groupKey: "exchangeFileRoutes",
        routeKey: "getDetails",
        method: "POST",
        path: "/exchange-file/details",
        type: "query",
        needsLedger: true,
        description: "Show details of an uploaded file",
        options: [
          {
            flag: "--file-id <n>",
            key: "fileId",
            description: "fileId",
            required: true,
            type: "number"
          }
        ]
      },
      {
        name: "file-history",
        groupKey: "exchangeFileRoutes",
        routeKey: "searchHistory",
        method: "POST",
        path: "/exchange-file/history",
        type: "query",
        paged: true,
        needsLedger: true,
        ledgerIdPath: "filter.ledgerId",
        description: "Show file upload history",
        options: [
          {
            flag: "--filter.file-id <n>",
            key: "filter.fileId",
            description: "Numeric ID of one upload.",
            required: false,
            type: "number"
          },
          {
            flag: "--filter.before-file-id <n>",
            key: "filter.beforeFileId",
            description:
              "Only uploads older than this file ID: pass the last row's `fileId` for the next page.",
            required: false,
            type: "number"
          },
          {
            flag: "--filter.ledger-id <ledger-id>",
            key: "filter.ledgerId",
            description: "Ledger the files were uploaded to.",
            required: false,
            type: "string"
          },
          {
            flag: "--filter.exchange-file-ids <json>",
            key: "filter.exchangeFileIds",
            description:
              'Exchange file format IDs to match (any of), e.g. ["bitflyer.All","coincheck.Standard"]. — JSON array or comma-separated list (JSON for items containing commas)',
            required: false,
            type: "json",
            jsonShape: "array",
            csv: true
          },
          {
            flag: "--filter.state <state>",
            key: "filter.state",
            description: 'Upload processing state. (one of: "QUEUED", "STARTED", "DONE", "ERROR")',
            required: false,
            type: "string",
            enumRef: "state"
          },
          {
            flag: "--filter <json>",
            key: "filter",
            description: "filter — JSON object (alternative to the dot-path flags above)",
            required: false,
            type: "json",
            jsonShape: "object",
            ensureObject: true
          },
          {
            flag: "--offset <n>",
            key: "offset",
            description: "Pagination cursor: row offset into the result set. — e.g. 0",
            required: false,
            type: "number",
            example: "0"
          }
        ]
      },
      {
        name: "files",
        groupKey: "exchangeFileRoutes",
        routeKey: "getActive",
        method: "GET",
        path: "/exchange-file/active",
        type: "query",
        needsLedger: true,
        description: "List active exchange files"
      },
      {
        name: "key-add",
        groupKey: "exchangeApiRoutes",
        routeKey: "createExchangeKey",
        method: "POST",
        path: "/exchange-api/exchange/key",
        type: "mutation",
        needsLedger: true,
        description: "Register a new exchange API key",
        options: [
          {
            flag: "--endpoints <json>",
            key: "endpoints",
            description:
              "endpoints — JSON array (contains enums: cryptact reference show exchange_api_endpoint)",
            required: true,
            type: "json",
            jsonShape: "array",
            nestedEnumRefs: ["exchange_api_endpoint"]
          },
          {
            flag: "--exchange <exchange>",
            key: "exchange",
            description:
              "Exchange identifier (e.g. 'binance'). Must be API-capable (55 values — see: cryptact reference show api_exchange)",
            required: true,
            type: "string",
            enumRef: "api_exchange"
          },
          {
            flag: "--sub-account <sub-account>",
            key: "subAccount",
            description: "subAccount",
            required: false,
            type: "string"
          },
          {
            flag: "--passphrase <passphrase>",
            key: "passphrase",
            description: "passphrase",
            required: false,
            type: "string"
          },
          {
            flag: "--private-key <private-key>",
            key: "privateKey",
            description: "Private/secret API key.",
            required: true,
            type: "string"
          },
          {
            flag: "--public-key <public-key>",
            key: "publicKey",
            description: "publicKey",
            required: true,
            type: "string"
          }
        ]
      },
      {
        name: "key-delete",
        groupKey: "exchangeApiRoutes",
        routeKey: "deleteExchangeKey",
        method: "DELETE",
        path: "/exchange-api/exchange/key",
        type: "mutation",
        needsLedger: true,
        destructive: true,
        description: "Remove an exchange API key",
        options: [
          {
            flag: "--exchange <exchange>",
            key: "exchange",
            description: "exchange",
            required: true,
            type: "string"
          },
          {
            flag: "--sub-account <sub-account>",
            key: "subAccount",
            description: "subAccount",
            required: true,
            type: "string"
          }
        ]
      },
      {
        name: "key-update",
        groupKey: "exchangeApiRoutes",
        routeKey: "updateExchangeKey",
        method: "PUT",
        path: "/exchange-api/exchange/key",
        type: "mutation",
        needsLedger: true,
        description: "Update an exchange API key",
        options: [
          {
            flag: "--endpoints <json>",
            key: "endpoints",
            description:
              "endpoints — JSON array (contains enums: cryptact reference show exchange_api_endpoint)",
            required: true,
            type: "json",
            jsonShape: "array",
            nestedEnumRefs: ["exchange_api_endpoint"]
          },
          {
            flag: "--exchange <exchange>",
            key: "exchange",
            description: "exchange (55 values — see: cryptact reference show api_exchange)",
            required: true,
            type: "string",
            enumRef: "api_exchange"
          },
          {
            flag: "--sub-account <sub-account>",
            key: "subAccount",
            description: "subAccount",
            required: false,
            type: "string"
          }
        ]
      },
      {
        name: "keys",
        groupKey: "exchangeApiRoutes",
        routeKey: "getExchangeKeys",
        method: "GET",
        path: "/exchange-api/exchange/key",
        type: "query",
        needsLedger: true,
        description: "List registered exchange API keys",
        options: [
          {
            flag: "--exchange <exchange>",
            key: "exchange",
            description: "Exchange ID (e.g. 'binance'). Omit for every exchange.",
            required: false,
            type: "string"
          }
        ]
      },
      {
        name: "processing-status",
        groupKey: "exchangeApiRoutes",
        routeKey: "getProcessingStatus",
        method: "GET",
        path: "/exchange-api/processing-status",
        type: "query",
        description: "Show exchange processing status"
      },
      {
        name: "sync",
        groupKey: "exchangeApiRoutes",
        routeKey: "startJob",
        method: "POST",
        path: "/exchange-api/job/start",
        type: "mutation",
        needsLedger: true,
        description: "Start exchange sync job",
        options: [
          {
            flag: "--exchange-id <exchange-id>",
            key: "exchangeId",
            description:
              "Exchange identifier: a CEX exchange ID (e.g. 'binance'), a DeFi chain ID (e.g. 'ethereum'), the literal 'defi' for all chains, or a chain family ('EVM' | 'SOLANA' | 'COSMOS' | 'BITCOIN' | 'SUI'). Omit to sync every connected exchange. (109 values — see: cryptact reference show exchange-id)",
            required: false,
            type: "string",
            enumRef: "exchange-id"
          },
          {
            flag: "--chains <json>",
            key: "chains",
            description:
              'DeFi chain IDs to sync together in one job, e.g. ["ethereum", "base"]. Do not combine with exchangeId, subAccount or endpoint. — JSON array or comma-separated list (JSON for items containing commas) (contains enums: cryptact reference show defi_exchange)',
            required: false,
            type: "json",
            jsonShape: "array",
            csv: true,
            nestedEnumRefs: ["defi_exchange"]
          },
          {
            flag: "--sub-account <sub-account>",
            key: "subAccount",
            description: "Optional sub-account identifier.",
            required: false,
            type: "string"
          },
          {
            flag: "--endpoint <endpoint>",
            key: "endpoint",
            description: "Optional specific endpoint to sync.",
            required: false,
            type: "string"
          }
        ]
      },
      {
        name: "sync-cancel",
        groupKey: "exchangeApiRoutes",
        routeKey: "cancelJob",
        method: "POST",
        path: "/exchange-api/job/cancel",
        type: "mutation",
        needsLedger: true,
        description: "Cancel exchange sync job",
        options: [
          {
            flag: "--filters <json>",
            key: "filters",
            description:
              "Cancellations, each { exchange, subAccount?, endpoint? }. exchange: a CEX exchange ID like 'binance', or 'defi' for blockchain sync jobs. — JSON array (contains enums: cryptact reference show exchange, cryptact reference show endpoint)",
            required: true,
            type: "json",
            jsonShape: "array",
            nestedEnumRefs: ["exchange", "endpoint"]
          }
        ]
      },
      {
        name: "sync-status",
        groupKey: "exchangeApiRoutes",
        routeKey: "getJobStatuses",
        method: "GET",
        path: "/exchange-api/job",
        type: "query",
        needsLedger: true,
        description: "Show exchange sync job statuses",
        options: [
          {
            flag: "--exchange <exchange>",
            key: "exchange",
            description: "Filter by exchange name (e.g. 'binance', 'kraken').",
            required: false,
            type: "string"
          }
        ]
      }
    ]
  },
  {
    name: "instruments",
    description: "Instrument listings",
    commands: [
      {
        name: "list",
        groupKey: "instrumentsRoutes",
        routeKey: "listCryptoFx",
        method: "GET",
        path: "/instruments/list-crypto-fx",
        type: "query",
        description: "List all crypto and FX instruments"
      },
      {
        name: "search",
        groupKey: "instrumentsRoutes",
        routeKey: "search",
        method: "GET",
        path: "/instruments/search",
        type: "query",
        description: "GET /instruments/search",
        options: [
          {
            flag: "--query <query>",
            key: "query",
            description:
              "Case-insensitive substring match against the instrument id or its name in any language. An exact id match is returned first, ahead of the market-cap ordering. Ignored when `symbols` is given.",
            required: false,
            type: "string"
          },
          {
            flag: "--symbols <json>",
            key: "symbols",
            description:
              'Exact instrument ids to look up, case-insensitive (e.g. ["BTC","LTC"]). Takes precedence over `query`, and returns every match regardless of `limit`/`offset`. Ids that are not supported come back in `unsupportedSymbols`. Max 100 per call. — JSON array or comma-separated list (JSON for items containing commas)',
            required: false,
            type: "json",
            csv: true
          },
          {
            flag: "--include <json>",
            key: "include",
            description:
              "Heavy fields to add to each result: 'marketcap', 'tokenAddresses', 'cmcSlug' (crypto only). Omit for the lean { id, type, name } projection. — JSON array or comma-separated list (JSON for items containing commas) (contains enums: cryptact reference show include)",
            required: false,
            type: "json",
            csv: true,
            nestedEnumRefs: ["include"]
          },
          {
            flag: "--language <language>",
            key: "language",
            description:
              'Language of the returned `name`. Defaults to \'en\'; falls back to the English name, then to the id. (one of: "en", "ja", "fr", "ko")',
            required: false,
            type: "string",
            enumRef: "language"
          },
          {
            flag: "--limit <n>",
            key: "limit",
            description: "Page size, 1-100 (default 20).",
            required: false,
            type: "number"
          },
          {
            flag: "--offset <n>",
            key: "offset",
            description:
              "Number of matches to skip (default 0). The instrument table is refreshed periodically, so paging is best-effort: rows can shift between pages when a refresh lands.",
            required: false,
            type: "number"
          }
        ]
      }
    ]
  },
  {
    name: "ledger",
    description: "Ledger processing",
    commands: [
      {
        name: "accessible",
        groupKey: "ledgerRoutes",
        routeKey: "accessible",
        method: "GET",
        path: "/ledger/accessible",
        type: "query",
        description: "List the ledgers you can access, including a tax accountant's clients"
      },
      {
        name: "download",
        groupKey: "ledgerRoutes",
        routeKey: "download",
        method: "POST",
        path: "/ledger/:ledgerId/download",
        type: "mutation",
        needsLedger: true,
        description: "Trigger report download (sent via email)",
        options: [
          {
            flag: "--year <year>",
            key: "selectedFiscalYear",
            description: 'Fiscal year — accepts "null"',
            required: true,
            type: "number",
            nullable: true
          },
          {
            flag: "--instruments <json>",
            key: "instruments",
            description:
              "Restrict the Guardian reports to these instruments. Ignored for every non-Guardian download file. — JSON array or comma-separated list (JSON for items containing commas)",
            required: false,
            type: "json",
            jsonShape: "array",
            csv: true
          }
        ]
      },
      {
        name: "download-preview",
        groupKey: "ledgerRoutes",
        routeKey: "downloadFilesPreview",
        method: "GET",
        path: "/ledger/:ledgerId/download-files-preview",
        type: "query",
        needsLedger: true,
        description: "List available download files",
        options: [
          {
            flag: "--selected-fiscal-year <n>",
            key: "selectedFiscalYear",
            description: 'selectedFiscalYear — accepts "null"',
            required: false,
            type: "number",
            nullable: true
          }
        ]
      },
      {
        name: "list",
        groupKey: "ledgerRoutes",
        routeKey: "userLedgerIds",
        method: "GET",
        path: "/ledger/user-ledger-ids",
        type: "query",
        description: "List user ledger IDs"
      },
      {
        name: "reprocess",
        groupKey: "ledgerRoutes",
        routeKey: "process",
        method: "POST",
        path: "/ledger/:ledgerId/process",
        type: "mutation",
        needsLedger: true,
        destructive: true,
        description: "Trigger ledger processing",
        options: [
          {
            flag: "--force-rebuild <true|false>",
            key: "forceRebuild",
            description: "forceRebuild",
            required: false,
            type: "boolean"
          },
          {
            flag: "--from <timestamp>",
            key: "fromTimestamp",
            description: "Unix timestamp in milliseconds",
            required: false,
            type: "number"
          },
          {
            flag: "--wait",
            key: "wait",
            description: "Poll processing status until it completes (DONE/ERROR/TIMEOUT)",
            type: "boolean",
            local: true
          }
        ]
      },
      {
        name: "show",
        groupKey: "ledgerRoutes",
        routeKey: "detail",
        method: "GET",
        path: "/ledger/:ledgerId",
        type: "query",
        needsLedger: true,
        description: "Display ledger settings"
      },
      {
        name: "status",
        groupKey: "ledgerRoutes",
        routeKey: "processStatus",
        method: "GET",
        path: "/ledger/:ledgerId/process-status",
        type: "query",
        needsLedger: true,
        description: "Show ledger processing status"
      },
      {
        name: "summary",
        groupKey: "ledgerRoutes",
        routeKey: "summary",
        method: "POST",
        path: "/ledger/:ledgerId/summary",
        type: "query",
        needsLedger: true,
        description: "Show yearly tax P&L summary"
      },
      {
        name: "update",
        groupKey: "ledgerRoutes",
        routeKey: "update",
        method: "PUT",
        path: "/ledger/:ledgerId",
        type: "mutation",
        needsLedger: true,
        ledgerIdPath: "ledger.ledgerId",
        description: "Update ledger settings",
        options: [
          {
            flag: "--ledger.ledger-id <ledger-id>",
            key: "ledger.ledgerId",
            description: "ledger.ledgerId",
            required: false,
            type: "string"
          },
          {
            flag: "--ledger.allow-marginal-flip <true|false>",
            key: "ledger.allowMarginalFlip",
            description: "ledger.allowMarginalFlip",
            required: false,
            type: "boolean"
          },
          {
            flag: "--ledger.allow-recover-over-lent <true|false>",
            key: "ledger.allowRecoverOverLent",
            description: "ledger.allowRecoverOverLent",
            required: false,
            type: "boolean"
          },
          {
            flag: "--ledger.always-use-ttm <true|false>",
            key: "ledger.alwaysUseTTM",
            description: "ledger.alwaysUseTTM",
            required: false,
            type: "boolean"
          },
          {
            flag: "--ledger.corporate-mark-to-market-method <corporate-mark-to-market-method>",
            key: "ledger.corporateMarkToMarketMethod",
            description:
              'ledger.corporateMarkToMarketMethod (one of: "reversal", "cutoff") — accepts "null"',
            required: false,
            type: "string",
            enumRef: "corporate-mark-to-market-method",
            nullable: true
          },
          {
            flag: "--ledger.cost-basis-method <cost-basis-method>",
            key: "ledger.costBasisMethod",
            description:
              'ledger.costBasisMethod (one of: "FIFO", "LIFO", "HIFO", "Average Cost", "Periodic Average", "Monthly Periodic Average")',
            required: false,
            type: "string",
            enumRef: "cost-basis-method"
          },
          {
            flag: "--ledger.cost-basis-options.handle-wash-sales <true|false>",
            key: "ledger.costBasisOptions.handleWashSales",
            description: "ledger.costBasisOptions.handleWashSales",
            required: false,
            type: "boolean"
          },
          {
            flag: "--ledger.cost-basis-options.split-pl-by-st-lt <true|false>",
            key: "ledger.costBasisOptions.splitPlByStLt",
            description: "ledger.costBasisOptions.splitPlByStLt",
            required: false,
            type: "boolean"
          },
          {
            flag: "--ledger.cost-basis-options <json>",
            key: "ledger.costBasisOptions",
            description:
              "ledger.costBasisOptions — JSON object (alternative to the dot-path flags above)",
            required: false,
            type: "json",
            jsonShape: "object"
          },
          {
            flag: "--ledger.defi-translator <defi-translator>",
            key: "ledger.defiTranslator",
            description: 'ledger.defiTranslator (one of: "CONFIRM", "DIFFERENTIAL")',
            required: false,
            type: "string",
            enumRef: "defi-translator"
          },
          {
            flag: "--ledger.fiscal-year-end-month <n>",
            key: "ledger.fiscalYearEndMonth",
            description:
              "ledger.fiscalYearEndMonth (13 values — see: cryptact reference show fiscal-year-end-month)",
            required: false,
            type: "number",
            enumRef: "fiscal-year-end-month"
          },
          {
            flag: "--ledger.fx-cost-basis-method <fx-cost-basis-method>",
            key: "ledger.fxCostBasisMethod",
            description: 'ledger.fxCostBasisMethod (one of: "FIFO", "LIFO", "HIFO")',
            required: false,
            type: "string",
            enumRef: "fx-cost-basis-method"
          },
          {
            flag: "--ledger.marginal-flip-threshold <n>",
            key: "ledger.marginalFlipThreshold",
            description: "ledger.marginalFlipThreshold",
            required: false,
            type: "number"
          },
          {
            flag: "--ledger.negative-balance-handling <negative-balance-handling>",
            key: "ledger.negativeBalanceHandling",
            description: 'ledger.negativeBalanceHandling (one of: "IGNORE", "WARN", "ERROR")',
            required: false,
            type: "string",
            enumRef: "negative-balance-handling"
          },
          {
            flag: "--ledger.position-decimal-places <n>",
            key: "ledger.positionDecimalPlaces",
            description: "ledger.positionDecimalPlaces",
            required: false,
            type: "number"
          },
          {
            flag: "--ledger.price-lookup-fallback-to-zero <true|false>",
            key: "ledger.priceLookupFallbackToZero",
            description: "ledger.priceLookupFallbackToZero",
            required: false,
            type: "boolean"
          },
          {
            flag: "--ledger.reporting-ccy <reporting-ccy>",
            key: "ledger.reportingCcy",
            description:
              "ledger.reportingCcy (15 values — see: cryptact reference show reporting-ccy)",
            required: false,
            type: "string",
            enumRef: "reporting-ccy"
          },
          {
            flag: "--ledger.send-fee-expensed <true|false>",
            key: "ledger.sendFeeExpensed",
            description: "ledger.sendFeeExpensed",
            required: false,
            type: "boolean"
          },
          {
            flag: "--ledger.timezone <timezone>",
            key: "ledger.timezone",
            description: "ledger.timezone (597 values — see: cryptact reference show timezone)",
            required: false,
            type: "string",
            enumRef: "timezone"
          },
          {
            flag: "--ledger.use-adjusted-cost-basis-from-fiscal-year <n>",
            key: "ledger.useAdjustedCostBasisFromFiscalYear",
            description: 'ledger.useAdjustedCostBasisFromFiscalYear — accepts "null"',
            required: false,
            type: "number",
            nullable: true
          },
          {
            flag: "--ledger.unidentified-transfers-classification <unidentified-transfers-classification>",
            key: "ledger.unidentifiedTransfersClassification",
            description:
              'ledger.unidentifiedTransfersClassification (one of: "BONUS_SELL", "CONFIRM")',
            required: false,
            type: "string",
            enumRef: "unidentified-transfers-classification"
          },
          {
            flag: "--ledger.risky-incoming <risky-incoming>",
            key: "ledger.riskyIncoming",
            description: 'ledger.riskyIncoming (one of: "CONFIRM", "BONUS", "FEEONLY")',
            required: false,
            type: "string",
            enumRef: "risky-incoming"
          },
          {
            flag: "--ledger.risky-outgoing <risky-outgoing>",
            key: "ledger.riskyOutgoing",
            description: 'ledger.riskyOutgoing (one of: "CONFIRM", "FEEONLY")',
            required: false,
            type: "string",
            enumRef: "risky-outgoing"
          },
          {
            flag: "--ledger.locking-fiscal-year <n>",
            key: "ledger.lockingFiscalYear",
            description:
              'The fiscal year holding the first instant the data lock does NOT cover (a monthly lock covers part of it); null when unlocked. Not the last locked year: the lock ends the day before. — accepts "null"',
            required: false,
            type: "number",
            nullable: true
          },
          {
            flag: "--ledger.locking-fiscal-month <n>",
            key: "ledger.lockingFiscalMonth",
            description:
              'ledger.lockingFiscalMonth (12 values — see: cryptact reference show locking-fiscal-month) — accepts "null"',
            required: false,
            type: "number",
            enumRef: "locking-fiscal-month",
            nullable: true
          },
          {
            flag: "--ledger.onboarding-status <onboarding-status>",
            key: "ledger.onboardingStatus",
            description:
              'ledger.onboardingStatus (one of: "ledger-settings", "starting-balance", "completed-assistant", "completed-balance") — accepts "null"',
            required: false,
            type: "string",
            enumRef: "onboarding-status",
            nullable: true
          },
          {
            flag: "--ledger.reset-unlocked-snapshot <true|false>",
            key: "ledger.resetUnlockedSnapshot",
            description: "ledger.resetUnlockedSnapshot",
            required: false,
            type: "boolean"
          },
          {
            flag: "--ledger.import-asset-movements <true|false>",
            key: "ledger.importAssetMovements",
            description: "ledger.importAssetMovements",
            required: false,
            type: "boolean"
          },
          {
            flag: "--ledger.allow-monthly-periodic-average <true|false>",
            key: "ledger.allowMonthlyPeriodicAverage",
            description: "ledger.allowMonthlyPeriodicAverage",
            required: false,
            type: "boolean"
          },
          {
            flag: "--ledger.journal-enabled <true|false>",
            key: "ledger.journalEnabled",
            description: "ledger.journalEnabled",
            required: false,
            type: "boolean"
          },
          {
            flag: "--ledger <json>",
            key: "ledger",
            description: "ledger — JSON object (alternative to the dot-path flags above)",
            required: false,
            type: "json",
            jsonShape: "object"
          }
        ]
      }
    ]
  },
  {
    name: "live-view",
    description: "Live exchange positions and snapshots",
    commands: [
      {
        name: "enable",
        groupKey: "ledgerRoutes",
        routeKey: "enableSyncSettings",
        method: "POST",
        path: "/ledger/enable-sync-settings",
        type: "mutation",
        needsLedger: true,
        description: "Enable live-view position snapshots",
        options: [
          {
            flag: "--enable <true|false>",
            key: "enable",
            description: "enable",
            required: false,
            type: "boolean"
          }
        ]
      },
      {
        name: "position",
        groupKey: "exchangeApiRoutes",
        routeKey: "getPositions",
        method: "POST",
        path: "/exchange-api/position",
        type: "query",
        needsLedger: true,
        description: "Show live exchange positions",
        options: [
          {
            flag: "--reporting-ccy <reporting-ccy>",
            key: "reportingCcy",
            description:
              "reportingCcy (15 values — see: cryptact reference show reporting-ccy) (defaults to the ledger's reporting currency)",
            type: "string",
            enumRef: "reporting-ccy",
            runtimeDefault: "ledgerReportingCcy",
            caseInsensitive: true
          },
          {
            flag: "--exchanges <json>",
            key: "exchanges",
            description:
              'Exchange accounts to read, as `[{ exchange, subAccount? }]` (e.g. [{"exchange":"binance"},{"exchange":"kraken","subAccount":"trading"}]). Omit `subAccount` for the main account. — JSON array, or a comma-separated list with one exchange per item (defaults to every connected exchange account whose API is still supported; unused with --snapshot-timestamp)',
            type: "json",
            jsonShape: "array",
            csv: true,
            csvItemKey: "exchange",
            runtimeDefault: "connectedExchanges"
          },
          {
            flag: "--snapshot-timestamp <n>",
            key: "snapshotTimestamp",
            description: "snapshotTimestamp",
            required: false,
            type: "number"
          }
        ],
        responseEnumNames: {
          error_code: {
            "0": "NONE",
            "1": "GENERAL_ERROR",
            "2": "UNEXPECTED_ERROR",
            "3": "TIMEOUT_ERROR",
            "4": "CANCELLED_ERROR",
            "100": "CRAWLER_ERROR",
            "101": "MISSING_EXCHANGE_ERROR",
            "102": "EXCHANGE_TEMPORARILY_DISABLED",
            "200": "GLOBAL_EXCHANGE_ERROR",
            "201": "EXPIRED_API_KEY_ERROR",
            "202": "INSUFFICIENT_PERMISSION_API_KEY_ERROR",
            "203": "INVALID_API_KEY_ERROR",
            "204": "EXCHANGE_IN_MAINTENANCE_ERROR",
            "205": "RATE_LIMIT_EXCEEDED_ERROR",
            "206": "NOT_READ_ONLY_API_KEY_ERROR",
            "207": "INVALID_API_PASSPHRASE_ERROR",
            "208": "INVALID_API_SECRET_ERROR",
            "300": "GLOBAL_PARSING_ERROR",
            "301": "VALUE_PARSING_ERROR",
            "302": "UNSUPPORTED_ACTION_ERROR",
            "303": "UNKNOWN_TRANSACTION_ERROR",
            "400": "ACTION_REQUIRED_ERROR",
            "401": "TERMS_AND_CONDITIONS_PENDING_APPROVAL_ERROR",
            "402": "IP_RESTRICTED_ERROR",
            "403": "CANNOT_USE_API_ERROR",
            "404": "ACCOUNT_LOCKED_ERROR",
            "405": "ACCOUNT_NOT_FOUND_ERROR",
            "900": "PLAN_REQUIRE_UPGRADE"
          }
        }
      },
      {
        name: "settings",
        groupKey: "ledgerRoutes",
        routeKey: "getSyncSettings",
        method: "POST",
        path: "/ledger/get-sync-settings",
        type: "query",
        needsLedger: true,
        description: "Show live-view sync settings"
      },
      {
        name: "snapshots",
        groupKey: "exchangeApiRoutes",
        routeKey: "getPositionSnapshotTimestamps",
        method: "POST",
        path: "/exchange-api/position/snapshot-timestamps",
        type: "query",
        needsLedger: true,
        description: "List position snapshot timestamps"
      }
    ]
  },
  {
    name: "mailing-list",
    description: "Mailing list subscriptions",
    commands: [
      {
        name: "show",
        groupKey: "mailingListRoutes",
        routeKey: "getSubscriptions",
        method: "POST",
        path: "/mailing-list/",
        type: "query",
        description: "Show current mailing list subscriptions"
      },
      {
        name: "subscribe",
        groupKey: "mailingListRoutes",
        routeKey: "updateSubscriptions",
        method: "PUT",
        path: "/mailing-list/",
        type: "mutation",
        description: "Update mailing list subscriptions",
        options: [
          {
            flag: "--subscriptions.mandatory <true|false>",
            key: "subscriptions.mandatory",
            description: "subscriptions.mandatory",
            required: false,
            type: "boolean"
          },
          {
            flag: "--subscriptions.announcements <true|false>",
            key: "subscriptions.announcements",
            description: "subscriptions.announcements",
            required: false,
            type: "boolean"
          },
          {
            flag: "--subscriptions.marketing <true|false>",
            key: "subscriptions.marketing",
            description: "subscriptions.marketing",
            required: false,
            type: "boolean"
          },
          {
            flag: "--subscriptions.transactional <true|false>",
            key: "subscriptions.transactional",
            description: "subscriptions.transactional",
            required: false,
            type: "boolean"
          },
          {
            flag: "--subscriptions <json>",
            key: "subscriptions",
            description: "subscriptions — JSON object (alternative to the dot-path flags above)",
            required: false,
            type: "json",
            jsonShape: "object"
          }
        ]
      }
    ]
  },
  {
    name: "portfolio",
    description: "Portfolio views",
    aliases: ["portfolio-aggregates"],
    commands: [
      {
        name: "history",
        groupKey: "portfolioAggregatesRoutes",
        routeKey: "search",
        method: "POST",
        path: "/portfolio-aggregates/search",
        type: "query",
        needsLedger: true,
        description: "Show portfolio history",
        options: [
          {
            flag: "--body <json>",
            key: "@body",
            description:
              "Full request payload as JSON (this route's request schema is a union of shapes)",
            required: true,
            type: "json",
            jsonShape: "object"
          }
        ]
      },
      {
        name: "show",
        groupKey: "portfolioRoutes",
        routeKey: "detail",
        method: "POST",
        path: "/portfolio/:ledgerId",
        type: "query",
        needsLedger: true,
        description: "Show portfolio",
        options: [
          {
            flag: "--reporting-ccy <reporting-ccy>",
            key: "reportingCcy",
            description:
              "Reporting currency code (e.g. JPY, USD). Defaults to the ledger's own. (15 values — see: cryptact reference show reporting-ccy)",
            required: false,
            type: "string",
            enumRef: "reporting-ccy"
          }
        ]
      },
      {
        name: "status",
        groupKey: "portfolioAggregatesRoutes",
        routeKey: "status",
        method: "POST",
        path: "/portfolio-aggregates/status",
        type: "query",
        needsLedger: true,
        description: "Show portfolio generation status"
      }
    ]
  },
  {
    name: "settings",
    description: "User settings",
    commands: [
      {
        name: "show",
        groupKey: "settingsRoutes",
        routeKey: "getUser",
        method: "GET",
        path: "/settings/user",
        type: "query",
        description: "Display user settings"
      },
      {
        name: "update",
        groupKey: "settingsRoutes",
        routeKey: "updateUser",
        method: "POST",
        path: "/settings/user",
        type: "mutation",
        description: "Update user settings",
        options: [
          {
            flag: "--language <language>",
            key: "language",
            description: 'Language preference. (one of: "en", "ja", "fr", "ko")',
            required: true,
            type: "string",
            enumRef: "language"
          }
        ]
      }
    ]
  },
  {
    name: "transaction",
    description: "Transaction management",
    commands: [
      {
        name: "balance-summary",
        groupKey: "transactionRoutes",
        routeKey: "getBalanceSummary",
        method: "POST",
        path: "/transaction/:transactionId/balance-summary",
        type: "query",
        needsLedger: true,
        description: "Show balance summary for a transaction",
        arguments: [
          {
            name: "transactionId",
            description: "transactionId (path parameter)",
            required: true
          }
        ]
      },
      {
        name: "delete-transactions",
        groupKey: "transactionRoutes",
        routeKey: "deleteTransactions",
        method: "DELETE",
        path: "/transaction/",
        type: "mutation",
        needsLedger: true,
        destructive: true,
        description: "DELETE /transaction/",
        aliases: ["delete"],
        options: [
          {
            flag: "--efis <json>",
            key: "efis",
            description:
              "efis — JSON array or comma-separated list (JSON for items containing commas)",
            required: false,
            type: "json",
            jsonShape: "array",
            csv: true
          },
          {
            flag: "--period.start <n>",
            key: "period.start",
            description: "period.start",
            required: false,
            type: "number"
          },
          {
            flag: "--period.end <n>",
            key: "period.end",
            description: "period.end",
            required: false,
            type: "number"
          },
          {
            flag: "--period <json>",
            key: "period",
            description: "period — JSON object (alternative to the dot-path flags above)",
            required: false,
            type: "json",
            jsonShape: "object"
          },
          {
            flag: "--upload-file-id <n>",
            key: "uploadFileId",
            description:
              "Delete one uploaded file, given with its exact type and period. Refused if a transaction of its type, or of a linked type, comes from elsewhere on or after its first remaining one.",
            required: false,
            type: "number"
          },
          {
            flag: "--sub-ids <json>",
            key: "subIds",
            description:
              "subIds — JSON array or comma-separated list (JSON for items containing commas)",
            required: false,
            type: "json",
            jsonShape: "array",
            csv: true
          },
          {
            flag: "--transaction.uuid <uuid>",
            key: "transaction.uuid",
            description: "transaction.uuid",
            required: false,
            type: "string"
          },
          {
            flag: "--transaction <json>",
            key: "transaction",
            description: "transaction — JSON object (alternative to the dot-path flags above)",
            required: false,
            type: "json",
            jsonShape: "object"
          }
        ]
      },
      {
        name: "edit",
        groupKey: "transactionRoutes",
        routeKey: "update",
        method: "PUT",
        path: "/transaction/:transactionId",
        type: "mutation",
        needsLedger: true,
        description: "Edit a transaction",
        arguments: [
          {
            name: "transactionId",
            description: "transactionId (path parameter)",
            required: true,
            bodyPath: "transaction.uuid"
          }
        ],
        options: [
          {
            flag: "--transaction.act <act>",
            key: "transaction.act",
            description:
              "transaction.act (35 values — see: cryptact reference show transaction_action)",
            required: false,
            type: "string",
            enumRef: "transaction_action"
          },
          {
            flag: "--transaction.bc <bc>",
            key: "transaction.bc",
            description: "Base currency: the asset being transacted.",
            required: false,
            type: "string"
          },
          {
            flag: "--transaction.cc <cc>",
            key: "transaction.cc",
            description: "Counter currency: what one unit of `bc` is priced in.",
            required: false,
            type: "string"
          },
          {
            flag: "--transaction.comment <comment>",
            key: "transaction.comment",
            description: 'Free-text note, at most 256 characters. — accepts "null"',
            required: false,
            type: "string",
            nullable: true
          },
          {
            flag: "--transaction.efi <efi>",
            key: "transaction.efi",
            description:
              "Exchange file / API id identifying the source (e.g. 'coincheck.Standard').",
            required: false,
            type: "string"
          },
          {
            flag: "--transaction.fc <fc>",
            key: "transaction.fc",
            description: "Fee currency.",
            required: false,
            type: "string"
          },
          {
            flag: "--transaction.fee <fee>",
            key: "transaction.fee",
            description: "Fee amount, expressed in `fc`.",
            required: false,
            type: "string"
          },
          {
            flag: "--transaction.prc <prc>",
            key: "transaction.prc",
            description: "Unit price of one `bc`, expressed in `cc`.",
            required: false,
            type: "string"
          },
          {
            flag: "--transaction.src <src>",
            key: "transaction.src",
            description: "Source the transaction belongs to.",
            required: false,
            type: "string"
          },
          {
            flag: "--transaction.ts <ts>",
            key: "transaction.ts",
            description: "transaction.ts",
            required: false,
            type: "string"
          },
          {
            flag: "--transaction.uuid <uuid>",
            key: "transaction.uuid",
            description: "transaction.uuid",
            required: false,
            type: "string"
          },
          {
            flag: "--transaction.vol <vol>",
            key: "transaction.vol",
            description: "Volume: amount of `bc` transacted.",
            required: false,
            type: "string"
          },
          {
            flag: "--transaction.rc <rc>",
            key: "transaction.rc",
            description: 'Derivatives only: realized-P&L currency, or null. — accepts "null"',
            required: false,
            type: "string",
            nullable: true
          },
          {
            flag: "--transaction.realized <realized>",
            key: "transaction.realized",
            description:
              'Derivatives only: realized P&L provided by the exchange, or null. — accepts "null"',
            required: false,
            type: "string",
            nullable: true
          },
          {
            flag: "--transaction <json>",
            key: "transaction",
            description:
              "The transaction to edit. uuid identifies the row; other keys are the backend's short forms: act (action), bc/cc (base/counter currency), fc (fee currency), vol, prc (price), fee, ts (timestamp), comment. — JSON object (alternative to the dot-path flags above)",
            required: false,
            type: "json",
            jsonShape: "object"
          }
        ]
      },
      {
        name: "exclude",
        groupKey: "transactionRoutes",
        routeKey: "excludeOrUnexclude",
        method: "POST",
        path: "/transaction/:transactionId/:excludeOrUnexclude(exclude|unexclude)",
        type: "mutation",
        needsLedger: true,
        description: "Exclude or re-include a transaction (action given as exclude|unexclude)",
        aliases: ["unexclude"],
        arguments: [
          {
            name: "transactionId",
            description: "transactionId (path parameter)",
            required: true,
            bodyPath: "transaction.uuid"
          },
          {
            name: "action",
            description: "Either 'exclude' or 'unexclude'",
            required: true,
            paramName: "excludeOrUnexclude"
          }
        ],
        options: [
          {
            flag: "--transaction.ts <ts>",
            key: "transaction.ts",
            description: "transaction.ts",
            required: false,
            type: "string"
          },
          {
            flag: "--transaction.uuid <uuid>",
            key: "transaction.uuid",
            description: "transaction.uuid",
            required: false,
            type: "string"
          },
          {
            flag: "--transaction <json>",
            key: "transaction",
            description:
              "The target: { uuid, ts } — JSON object (alternative to the dot-path flags above)",
            required: false,
            type: "json",
            jsonShape: "object"
          }
        ]
      },
      {
        name: "loan-summary",
        groupKey: "transactionRoutes",
        routeKey: "getLoanSummary",
        method: "POST",
        path: "/transaction/:transactionId/loan-summary",
        type: "query",
        needsLedger: true,
        description: "Show loan summary for a transaction",
        arguments: [
          {
            name: "transactionId",
            description: "transactionId (path parameter)",
            required: true
          }
        ]
      },
      {
        name: "open-close",
        groupKey: "transactionRoutes",
        routeKey: "getOpenClose",
        method: "POST",
        path: "/transaction/:transactionId/open-close",
        type: "query",
        needsLedger: true,
        description: "Show open/close details for a transaction",
        arguments: [
          {
            name: "transactionId",
            description: "transactionId (path parameter)",
            required: true
          }
        ]
      },
      {
        name: "patch",
        groupKey: "transactionRoutes",
        routeKey: "patch",
        method: "POST",
        path: "/transaction/:transactionId/patch",
        type: "mutation",
        needsLedger: true,
        description: "Change some fields of a transaction; the others keep their stored values",
        arguments: [
          {
            name: "transactionId",
            description: "transactionId (path parameter)",
            required: true
          }
        ],
        options: [
          {
            flag: "--act <act>",
            key: "act",
            description: "act (35 values — see: cryptact reference show transaction_action)",
            required: false,
            type: "string",
            enumRef: "transaction_action"
          },
          {
            flag: "--bc <bc>",
            key: "bc",
            description: "Base currency: the asset being transacted.",
            required: false,
            type: "string"
          },
          {
            flag: "--cc <cc>",
            key: "cc",
            description: "Counter currency: what one unit of `bc` is priced in.",
            required: false,
            type: "string"
          },
          {
            flag: "--comment <comment>",
            key: "comment",
            description: 'Free-text note, at most 256 characters. — accepts "null"',
            required: false,
            type: "string",
            nullable: true
          },
          {
            flag: "--fc <fc>",
            key: "fc",
            description: "Fee currency.",
            required: false,
            type: "string"
          },
          {
            flag: "--fee <fee>",
            key: "fee",
            description: "Fee amount, expressed in `fc`.",
            required: false,
            type: "string"
          },
          {
            flag: "--prc <prc>",
            key: "prc",
            description: "Unit price of one `bc`, expressed in `cc`.",
            required: false,
            type: "string"
          },
          {
            flag: "--ts <ts>",
            key: "ts",
            description: "Timestamp, ISO 8601 (e.g. 2024-01-31T09:00:00Z)",
            required: false,
            type: "string"
          },
          {
            flag: "--vol <vol>",
            key: "vol",
            description: "Volume: amount of `bc` transacted.",
            required: false,
            type: "string"
          }
        ]
      },
      {
        name: "search",
        groupKey: "transactionRoutes",
        routeKey: "search",
        method: "POST",
        path: "/transaction/search",
        type: "query",
        paged: true,
        needsLedger: true,
        ledgerIdPath: "filter.ledgerId",
        description: "Search transactions",
        options: [
          {
            flag: "--filter.action <json>",
            key: "filter.action",
            description:
              "Actions to match; [] = any. — JSON array or comma-separated list (JSON for items containing commas) (contains enums: cryptact reference show transaction_action)",
            required: false,
            type: "json",
            jsonShape: "array",
            csv: true,
            nestedEnumRefs: ["transaction_action"]
          },
          {
            flag: "--filter.fee-currency <json>",
            key: "filter.feeCurrency",
            description:
              "Fee currency symbols to match; [] = any. — JSON array or comma-separated list (JSON for items containing commas)",
            required: false,
            type: "json",
            jsonShape: "array",
            csv: true
          },
          {
            flag: "--filter.feedback-numeric-code <json>",
            key: "filter.feedbackNumericCode",
            description:
              "Rows carrying any of these feedback codes. Ignored when hasError is set. — JSON array",
            required: false,
            type: "json",
            jsonShape: "array"
          },
          {
            flag: "--filter.from <from>",
            key: "filter.from",
            description:
              'Earliest timestamp, inclusive (ISO date or date-time); null = no bound. — accepts "null"',
            required: false,
            type: "string",
            nullable: true
          },
          {
            flag: "--filter.from-process-order <n>",
            key: "filter.fromProcessOrder",
            description: 'Lowest processing-order position, inclusive. — accepts "null"',
            required: false,
            type: "number",
            nullable: true
          },
          {
            flag: "--filter.has-error <true|false>",
            key: "filter.hasError",
            description: "true = only rows with an error, false = only rows without one.",
            required: false,
            type: "boolean"
          },
          {
            flag: "--filter.ledger-id <ledger-id>",
            key: "filter.ledgerId",
            description: 'filter.ledgerId — accepts "null"',
            required: false,
            type: "string",
            sendNull: true,
            nullable: true
          },
          {
            flag: "--filter.limit <n>",
            key: "filter.limit",
            description: 'Page size. — accepts "null"',
            required: false,
            type: "number",
            nullable: true
          },
          {
            flag: "--filter.order-by <json>",
            key: "filter.orderBy",
            description:
              "Sort keys, applied in order. Omitted = newest first (ts DESC). — JSON array (contains enums: cryptact reference show column, cryptact reference show sort-order)",
            required: false,
            type: "json",
            jsonShape: "array",
            nestedEnumRefs: ["column", "sort-order"]
          },
          {
            flag: "--filter.pair <json>",
            key: "filter.pair",
            description:
              "Pairs to match, as in each row's `pair` value; [] = any. — JSON array or comma-separated list (JSON for items containing commas)",
            required: false,
            type: "json",
            jsonShape: "array",
            csv: true
          },
          {
            flag: "--filter.source <json>",
            key: "filter.source",
            description:
              "Source labels, matched exactly against each row's `src` value; [] = any. — JSON array or comma-separated list (JSON for items containing commas)",
            required: false,
            type: "json",
            jsonShape: "array",
            csv: true
          },
          {
            flag: "--filter.source-mode <source-mode>",
            key: "filter.sourceMode",
            description:
              'include (default) keeps only the listed sources; exclude hides them. (one of: "include", "exclude")',
            required: false,
            type: "string",
            enumRef: "source-mode"
          },
          {
            flag: "--filter.to <to>",
            key: "filter.to",
            description:
              'Latest timestamp, inclusive (ISO date or date-time). A date-only value means 00:00 of that day: pass a date-time to include the whole day. null = no bound. — accepts "null"',
            required: false,
            type: "string",
            nullable: true
          },
          {
            flag: "--filter.to-process-order <n>",
            key: "filter.toProcessOrder",
            description: 'Processing-order position upper bound, exclusive. — accepts "null"',
            required: false,
            type: "number",
            nullable: true
          },
          {
            flag: "--filter <json>",
            key: "filter",
            description:
              "Search criteria. Only ledgerId is required: omitted source/action/pair/feeCurrency match any value, omitted from/to set no bound, and orderBy defaults to newest first ([{column:'ts',order:'DESC'}]). sourceMode 'include' (default) keeps only the listed sources, 'exclude' hides them. from/to: ISO date or null. — JSON object (alternative to the dot-path flags above)",
            required: false,
            type: "json",
            jsonShape: "object",
            ensureObject: true
          },
          {
            flag: "--offset <n>",
            key: "offset",
            description: "Pagination cursor: row offset into the result set. — e.g. 0",
            required: false,
            type: "number",
            example: "0"
          }
        ]
      },
      {
        name: "show",
        groupKey: "transactionRoutes",
        routeKey: "getProcessedDetail",
        method: "POST",
        path: "/transaction/:transactionId/processed",
        type: "query",
        needsLedger: true,
        description: "Show a single transaction as calculated by the ledger",
        arguments: [
          {
            name: "transactionId",
            description: "transactionId (path parameter)",
            required: true
          }
        ]
      },
      {
        name: "show-unprocessed",
        groupKey: "transactionRoutes",
        routeKey: "getUnprocessedDetail",
        method: "POST",
        path: "/transaction/:transactionId/unprocessed",
        type: "query",
        needsLedger: true,
        description: "Show a single transaction as imported, before ledger calculation",
        arguments: [
          {
            name: "transactionId",
            description: "transactionId (path parameter)",
            required: true
          }
        ]
      },
      {
        name: "summary",
        groupKey: "transactionRoutes",
        routeKey: "getSummary",
        method: "POST",
        path: "/transaction/:transactionId/summary",
        type: "query",
        needsLedger: true,
        description: "Show after-transaction P&L summary",
        arguments: [
          {
            name: "transactionId",
            description: "transactionId (path parameter)",
            required: true
          }
        ]
      }
    ]
  },
  {
    name: "user",
    description: "User account",
    commands: [
      {
        name: "info",
        groupKey: "userRoutes",
        routeKey: "getInfo",
        method: "GET",
        path: "/user/info",
        type: "query",
        description: "Show user info"
      },
      {
        name: "referrals",
        groupKey: "userRoutes",
        routeKey: "getReferrals",
        method: "GET",
        path: "/user/referrals",
        type: "query",
        description: "Show referral stats"
      }
    ]
  },
  {
    name: "wallet",
    description: "DeFi wallet addresses",
    commands: [
      {
        name: "add",
        groupKey: "exchangeApiRoutes",
        routeKey: "createWalletAddress",
        method: "POST",
        path: "/exchange-api/defi/address",
        type: "mutation",
        needsLedger: true,
        description: "Add a DeFi wallet address",
        options: [
          {
            flag: "--address <address>",
            key: "address",
            description: "Wallet address.",
            required: true,
            type: "string"
          },
          {
            flag: "--memo <memo>",
            key: "memo",
            description: "Optional memo/label for the wallet.",
            required: false,
            type: "string"
          },
          {
            flag: "--chain <chain>",
            key: "chain",
            description:
              "Lowercase chain identifier (e.g. 'ethereum', 'bitcoin'). (47 values — see: cryptact reference show defi_exchange) — additional validation applies; some listed values may be rejected",
            required: true,
            type: "string",
            enumRef: "defi_exchange"
          }
        ]
      },
      {
        name: "add-multi",
        groupKey: "exchangeApiRoutes",
        routeKey: "createWalletAddressMulti",
        method: "POST",
        path: "/exchange-api/defi/address-multi",
        type: "mutation",
        needsLedger: true,
        description: "Add a wallet address to multiple chains",
        options: [
          {
            flag: "--address <address>",
            key: "address",
            description: "Wallet address.",
            required: true,
            type: "string"
          },
          {
            flag: "--memo <memo>",
            key: "memo",
            description: "Optional memo/label for the wallet.",
            required: false,
            type: "string"
          },
          {
            flag: "--chains <json>",
            key: "chains",
            description:
              "chains — JSON array or comma-separated list (JSON for items containing commas) (contains enums: cryptact reference show defi_exchange)",
            required: true,
            type: "json",
            jsonShape: "array",
            csv: true,
            nestedEnumRefs: ["defi_exchange"]
          }
        ]
      },
      {
        name: "delete",
        groupKey: "exchangeApiRoutes",
        routeKey: "deleteWalletAddress",
        method: "DELETE",
        path: "/exchange-api/defi/address",
        type: "mutation",
        needsLedger: true,
        destructive: true,
        description: "Remove a DeFi wallet address",
        options: [
          {
            flag: "--chain <chain>",
            key: "chain",
            description: "chain",
            required: true,
            type: "string"
          },
          {
            flag: "--address <address>",
            key: "address",
            description: "address",
            required: true,
            type: "string"
          }
        ]
      },
      {
        name: "delete-all",
        groupKey: "exchangeApiRoutes",
        routeKey: "deleteAllWallets",
        method: "DELETE",
        path: "/exchange-api/defi",
        type: "mutation",
        needsLedger: true,
        destructive: true,
        description: "Remove all DeFi wallet addresses"
      },
      {
        name: "list",
        groupKey: "exchangeApiRoutes",
        routeKey: "getWalletAddresses",
        method: "GET",
        path: "/exchange-api/defi/address",
        type: "query",
        needsLedger: true,
        description: "List DeFi wallet addresses"
      },
      {
        name: "update",
        groupKey: "exchangeApiRoutes",
        routeKey: "updateWalletAddress",
        method: "POST",
        path: "/exchange-api/defi/address-update",
        type: "mutation",
        needsLedger: true,
        description: "Update a DeFi wallet address",
        options: [
          {
            flag: "--address <address>",
            key: "address",
            description: "Wallet address.",
            required: true,
            type: "string"
          },
          {
            flag: "--memo <memo>",
            key: "memo",
            description: "Optional memo/label for the wallet.",
            required: false,
            type: "string"
          },
          {
            flag: "--chain <chain>",
            key: "chain",
            description:
              "Lowercase chain identifier (e.g. 'ethereum', 'bitcoin'). (47 values — see: cryptact reference show defi_exchange) — additional validation applies; some listed values may be rejected",
            required: true,
            type: "string",
            enumRef: "defi_exchange"
          }
        ]
      }
    ]
  }
];

export const enumRegistry: Record<string, (string | number)[]> = {
  language: ["en", "ja", "fr", "ko"],
  chain: [
    "BSC",
    "ETHEREUM",
    "FANTOM",
    "HECO",
    "POLYGON",
    "POLYGON_ZKEVM",
    "AVALANCHE",
    "ARBITRUM",
    "OPTIMISM",
    "BASE",
    "BERACHAIN",
    "BLAST",
    "ASTAR",
    "ASTAR_ZKEVM",
    "OASYS",
    "MCHVERSE",
    "TCGVERSE",
    "HOMEVERSE",
    "CHAINVERSE",
    "SAAKURUVERSE",
    "YOOLDOVERSE",
    "DEFIVERSE",
    "DM2VERSE",
    "GESOVERSE",
    "ZKSYNC_ERA",
    "FLARE",
    "GNOSIS",
    "LINEA",
    "SCROLL",
    "SEI_EVM",
    "SONEIUM",
    "SONIC",
    "UNICHAIN",
    "ABSTRACT",
    "CELO",
    "MANTLE",
    "WORLD",
    "PLASMA",
    "HYPEREVM",
    "ROBINHOOD",
    "SOLANA",
    "SEI",
    "DYMENSION",
    "BITCOIN",
    "BITCOIN_SIGNET",
    "CARDANO",
    "SUI"
  ],
  "action-detail": [
    "ERROR",
    "EXCHANGE_TRANSFER",
    "UNSUPPORTED",
    "APPROVE",
    "SWAP",
    "ADD_LIQUIDITY",
    "REMOVE_LIQUIDITY",
    "ENTER_LP_STAKING",
    "LEAVE_LP_STAKING",
    "ENTER_STAKING",
    "LEAVE_STAKING",
    "ENTER_LENDING",
    "LEAVE_LENDING",
    "BORROW",
    "RETURN",
    "WRAP",
    "UNWRAP",
    "HARVEST",
    "BONUS",
    "PAY",
    "IGNORE",
    "FEEONLY",
    "UNKNOWN",
    "COMPLEX",
    "LOSS",
    "TRANSFER_CANCEL",
    "TRANSFER_SELF",
    "TRANSFER_IN",
    "TRANSFER_OUT",
    "UNABLE_TO_PROCESS",
    "CONVERTED"
  ],
  "quick-filter": [
    "TRANSFERS",
    "UNKNOWN",
    "CONFIRM_OTHERS",
    "CONFIRM_RISKY",
    "CONFIRM",
    "IDENTIFIED_AUTO",
    "IDENTIFIED_MANUAL",
    "IDENTIFIED_RULE",
    "IDENTIFIED_RISKY",
    "IDENTIFIED_ALL"
  ],
  "sort-order": ["ASC", "DESC"],
  "chain-family": ["EVM", "SOLANA", "COSMOS", "BITCOIN", "CARDANO", "SUI"],
  defi_action: [
    "BONUS",
    "LOSS",
    "PAY",
    "FEEONLY",
    "TRANSFER",
    "SWAP",
    "HARVEST",
    "ADD_LIQUIDITY",
    "REMOVE_LIQUIDITY",
    "ENTER_STAKING",
    "LEAVE_STAKING",
    "ENTER_LP_STAKING",
    "LEAVE_LP_STAKING",
    "ENTER_LENDING",
    "LEAVE_LENDING",
    "BORROW",
    "RETURN",
    "APPROVE",
    "WRAP",
    "UNWRAP",
    "IGNORE",
    "UNKNOWN",
    "COMPLEX",
    "CONVERTED"
  ],
  api_exchange: [
    "ascendex",
    "backpack",
    "binance",
    "binance-us",
    "bingx",
    "bitbns",
    "bitbank",
    "bitfinex",
    "bitget",
    "bithumb",
    "bitmart",
    "bitrue",
    "bitstamp",
    "bittrex",
    "bittrade",
    "bitunix",
    "btcc",
    "btcmarkets",
    "btse",
    "bybit",
    "coinbase",
    "coinbasepro",
    "coincheck",
    "coindcx",
    "coinex",
    "coinjar",
    "coinlistpro",
    "coinspot",
    "coinswitch",
    "cryptocom",
    "decurret-store",
    "deepcoin",
    "digitalsurge",
    "deribit",
    "ftx",
    "ftx-japan",
    "gateio",
    "globiance",
    "hashkey",
    "htx",
    "kraken",
    "kucoin",
    "kucoin-futures",
    "mexc",
    "ndax",
    "okj",
    "okx",
    "phemex",
    "poloniex",
    "swyftx",
    "wazirx",
    "whitebit",
    "upbit",
    "xt",
    "zaif"
  ],
  exchange_api_endpoint: [
    "trades",
    "deposits_withdrawals",
    "convert_dust",
    "deposits",
    "interests",
    "perp_futures",
    "rfq_trades",
    "withdrawals",
    "bnb_conversions",
    "conversions",
    "convert_transfer",
    "distributions",
    "eth_staking_redemptions",
    "eth_staking_staking",
    "eth_staking_wbeth_unwraps",
    "eth_staking_wbeth_wraps",
    "european_options",
    "fiat_payments",
    "futures_coin_m_income",
    "futures_usds_m_income",
    "locked_staking_early_redemptions",
    "margin_borrows_cross",
    "margin_borrows_isolated",
    "margin_repays_cross",
    "margin_repays_isolated",
    "margin_trade_cross",
    "margin_trade_isolated",
    "pay",
    "rebate_commissions",
    "rebate_referrals",
    "simple_earn_flexible_realtime_rewards",
    "referral_rewards_referee",
    "referral_rewards_referrer",
    "staking_rewards_history",
    "coin_m_futures",
    "futures_pnl_fund_flow",
    "jpy_deposits",
    "jpy_withdrawals",
    "margin_trades",
    "lending",
    "spot_tax_records",
    "spot_tax_records_uta",
    "other_tax_records_uta",
    "futures_coin",
    "futures_coin_uta",
    "futures_usdc",
    "futures_usdc_uta",
    "futures_usdt",
    "futures_usdt_uta",
    "krw_deposits",
    "krw_withdrawals",
    "futures",
    "orders",
    "store",
    "tax_records",
    "convert",
    "convert_small_balances_funding_account",
    "derivative_inverse_futures",
    "derivative_inverse_perp",
    "derivative_linear_futures",
    "derivative_linear_perp_usdc",
    "derivative_linear_perp_usdt",
    "fee_refunds",
    "usdc_options",
    "usdt_options",
    "advanced_trades",
    "buys",
    "rewards",
    "sells",
    "sends",
    "fills",
    "fee_charges",
    "affiliate_payments",
    "referral_payments",
    "fiat_deposits",
    "fiat_withdrawals",
    "referral_trade_commissions",
    "transactions",
    "swaps",
    "borrowing",
    "lt_creations",
    "funding",
    "lt_redemptions",
    "staking",
    "spot_account_book",
    "deposit",
    "spend",
    "transfer",
    "withdrawal",
    "bonus_and_staking",
    "margin_borrow_interests",
    "clawbacks",
    "funding_futures",
    "funding_swaps",
    "liquidations",
    "margin",
    "options",
    "adjustments",
    "affiliate_payouts",
    "earn",
    "usdt_m_futures",
    "auto_invest",
    "blvt_redemptions",
    "blvt_subscriptions",
    "vanilla_options",
    "leveraged_token",
    "margin_borrows",
    "margin_repays",
    "lendings"
  ],
  defi_exchange: [
    "bsc",
    "ethereum",
    "fantom",
    "heco",
    "polygon",
    "polygon_zkevm",
    "avalanche",
    "arbitrum",
    "optimism",
    "base",
    "berachain",
    "blast",
    "astar",
    "astar_zkevm",
    "oasys",
    "mchverse",
    "tcgverse",
    "homeverse",
    "chainverse",
    "saakuruverse",
    "yooldoverse",
    "defiverse",
    "dm2verse",
    "gesoverse",
    "zksync_era",
    "flare",
    "gnosis",
    "linea",
    "scroll",
    "sei_evm",
    "soneium",
    "sonic",
    "unichain",
    "abstract",
    "celo",
    "mantle",
    "world",
    "plasma",
    "hyperevm",
    "robinhood",
    "solana",
    "sei",
    "dymension",
    "bitcoin",
    "bitcoin_signet",
    "cardano",
    "sui"
  ],
  exchange: [
    "ascendex",
    "backpack",
    "binance",
    "binance-us",
    "bingx",
    "bitbns",
    "bitbank",
    "bitfinex",
    "bitget",
    "bithumb",
    "bitmart",
    "bitrue",
    "bitstamp",
    "bittrex",
    "bittrade",
    "bitunix",
    "btcc",
    "btcmarkets",
    "btse",
    "bybit",
    "coinbase",
    "coinbasepro",
    "coincheck",
    "coindcx",
    "coinex",
    "coinjar",
    "coinlistpro",
    "coinspot",
    "coinswitch",
    "cryptocom",
    "decurret-store",
    "deepcoin",
    "digitalsurge",
    "deribit",
    "ftx",
    "ftx-japan",
    "gateio",
    "globiance",
    "hashkey",
    "htx",
    "kraken",
    "kucoin",
    "kucoin-futures",
    "mexc",
    "ndax",
    "okj",
    "okx",
    "phemex",
    "poloniex",
    "swyftx",
    "wazirx",
    "whitebit",
    "upbit",
    "xt",
    "zaif",
    "defi"
  ],
  endpoint: [
    "trades",
    "deposits_withdrawals",
    "convert_dust",
    "deposits",
    "interests",
    "perp_futures",
    "rfq_trades",
    "withdrawals",
    "bnb_conversions",
    "conversions",
    "convert_transfer",
    "distributions",
    "eth_staking_redemptions",
    "eth_staking_staking",
    "eth_staking_wbeth_unwraps",
    "eth_staking_wbeth_wraps",
    "european_options",
    "fiat_payments",
    "futures_coin_m_income",
    "futures_usds_m_income",
    "locked_staking_early_redemptions",
    "margin_borrows_cross",
    "margin_borrows_isolated",
    "margin_repays_cross",
    "margin_repays_isolated",
    "margin_trade_cross",
    "margin_trade_isolated",
    "pay",
    "rebate_commissions",
    "rebate_referrals",
    "simple_earn_flexible_realtime_rewards",
    "referral_rewards_referee",
    "referral_rewards_referrer",
    "staking_rewards_history",
    "coin_m_futures",
    "futures_pnl_fund_flow",
    "jpy_deposits",
    "jpy_withdrawals",
    "margin_trades",
    "lending",
    "spot_tax_records",
    "spot_tax_records_uta",
    "other_tax_records_uta",
    "futures_coin",
    "futures_coin_uta",
    "futures_usdc",
    "futures_usdc_uta",
    "futures_usdt",
    "futures_usdt_uta",
    "krw_deposits",
    "krw_withdrawals",
    "futures",
    "orders",
    "store",
    "tax_records",
    "convert",
    "convert_small_balances_funding_account",
    "derivative_inverse_futures",
    "derivative_inverse_perp",
    "derivative_linear_futures",
    "derivative_linear_perp_usdc",
    "derivative_linear_perp_usdt",
    "fee_refunds",
    "usdc_options",
    "usdt_options",
    "advanced_trades",
    "buys",
    "rewards",
    "sells",
    "sends",
    "fills",
    "fee_charges",
    "affiliate_payments",
    "referral_payments",
    "fiat_deposits",
    "fiat_withdrawals",
    "referral_trade_commissions",
    "transactions",
    "swaps",
    "borrowing",
    "lt_creations",
    "funding",
    "lt_redemptions",
    "staking",
    "spot_account_book",
    "deposit",
    "spend",
    "transfer",
    "withdrawal",
    "bonus_and_staking",
    "margin_borrow_interests",
    "clawbacks",
    "funding_futures",
    "funding_swaps",
    "liquidations",
    "margin",
    "options",
    "adjustments",
    "affiliate_payouts",
    "earn",
    "usdt_m_futures",
    "auto_invest",
    "blvt_redemptions",
    "blvt_subscriptions",
    "vanilla_options",
    "leveraged_token",
    "margin_borrows",
    "margin_repays",
    "lendings",
    "bsc",
    "ethereum",
    "fantom",
    "heco",
    "polygon",
    "polygon_zkevm",
    "avalanche",
    "arbitrum",
    "optimism",
    "base",
    "berachain",
    "blast",
    "astar",
    "astar_zkevm",
    "oasys",
    "mchverse",
    "tcgverse",
    "homeverse",
    "chainverse",
    "saakuruverse",
    "yooldoverse",
    "defiverse",
    "dm2verse",
    "gesoverse",
    "zksync_era",
    "flare",
    "gnosis",
    "linea",
    "scroll",
    "sei_evm",
    "soneium",
    "sonic",
    "unichain",
    "abstract",
    "celo",
    "mantle",
    "world",
    "plasma",
    "hyperevm",
    "robinhood",
    "solana",
    "sei",
    "dymension",
    "bitcoin",
    "bitcoin_signet",
    "cardano",
    "sui"
  ],
  "exchange-id": [
    "ascendex",
    "backpack",
    "binance",
    "binance-us",
    "bingx",
    "bitbns",
    "bitbank",
    "bitfinex",
    "bitget",
    "bithumb",
    "bitmart",
    "bitrue",
    "bitstamp",
    "bittrex",
    "bittrade",
    "bitunix",
    "btcc",
    "btcmarkets",
    "btse",
    "bybit",
    "coinbase",
    "coinbasepro",
    "coincheck",
    "coindcx",
    "coinex",
    "coinjar",
    "coinlistpro",
    "coinspot",
    "coinswitch",
    "cryptocom",
    "decurret-store",
    "deepcoin",
    "digitalsurge",
    "deribit",
    "ftx",
    "ftx-japan",
    "gateio",
    "globiance",
    "hashkey",
    "htx",
    "kraken",
    "kucoin",
    "kucoin-futures",
    "mexc",
    "ndax",
    "okj",
    "okx",
    "phemex",
    "poloniex",
    "swyftx",
    "wazirx",
    "whitebit",
    "upbit",
    "xt",
    "zaif",
    "bsc",
    "ethereum",
    "fantom",
    "heco",
    "polygon",
    "polygon_zkevm",
    "avalanche",
    "arbitrum",
    "optimism",
    "base",
    "berachain",
    "blast",
    "astar",
    "astar_zkevm",
    "oasys",
    "mchverse",
    "tcgverse",
    "homeverse",
    "chainverse",
    "saakuruverse",
    "yooldoverse",
    "defiverse",
    "dm2verse",
    "gesoverse",
    "zksync_era",
    "flare",
    "gnosis",
    "linea",
    "scroll",
    "sei_evm",
    "soneium",
    "sonic",
    "unichain",
    "abstract",
    "celo",
    "mantle",
    "world",
    "plasma",
    "hyperevm",
    "robinhood",
    "solana",
    "sei",
    "dymension",
    "bitcoin",
    "bitcoin_signet",
    "cardano",
    "sui",
    "defi",
    "EVM",
    "SOLANA",
    "COSMOS",
    "BITCOIN",
    "CARDANO",
    "SUI"
  ],
  "reporting-ccy": [
    "AUD",
    "BRL",
    "CAD",
    "CHF",
    "EUR",
    "GBP",
    "HKD",
    "INR",
    "JPY",
    "KRW",
    "NZD",
    "SGD",
    "TRY",
    "TWD",
    "USD"
  ],
  state: ["QUEUED", "STARTED", "DONE", "ERROR"],
  timezone: [
    "Africa/Abidjan",
    "Africa/Accra",
    "Africa/Addis_Ababa",
    "Africa/Algiers",
    "Africa/Asmara",
    "Africa/Asmera",
    "Africa/Bamako",
    "Africa/Bangui",
    "Africa/Banjul",
    "Africa/Bissau",
    "Africa/Blantyre",
    "Africa/Brazzaville",
    "Africa/Bujumbura",
    "Africa/Cairo",
    "Africa/Casablanca",
    "Africa/Ceuta",
    "Africa/Conakry",
    "Africa/Dakar",
    "Africa/Dar_es_Salaam",
    "Africa/Djibouti",
    "Africa/Douala",
    "Africa/El_Aaiun",
    "Africa/Freetown",
    "Africa/Gaborone",
    "Africa/Harare",
    "Africa/Johannesburg",
    "Africa/Juba",
    "Africa/Kampala",
    "Africa/Khartoum",
    "Africa/Kigali",
    "Africa/Kinshasa",
    "Africa/Lagos",
    "Africa/Libreville",
    "Africa/Lome",
    "Africa/Luanda",
    "Africa/Lubumbashi",
    "Africa/Lusaka",
    "Africa/Malabo",
    "Africa/Maputo",
    "Africa/Maseru",
    "Africa/Mbabane",
    "Africa/Mogadishu",
    "Africa/Monrovia",
    "Africa/Nairobi",
    "Africa/Ndjamena",
    "Africa/Niamey",
    "Africa/Nouakchott",
    "Africa/Ouagadougou",
    "Africa/Porto-Novo",
    "Africa/Sao_Tome",
    "Africa/Timbuktu",
    "Africa/Tripoli",
    "Africa/Tunis",
    "Africa/Windhoek",
    "America/Adak",
    "America/Anchorage",
    "America/Anguilla",
    "America/Antigua",
    "America/Araguaina",
    "America/Argentina/Buenos_Aires",
    "America/Argentina/Catamarca",
    "America/Argentina/ComodRivadavia",
    "America/Argentina/Cordoba",
    "America/Argentina/Jujuy",
    "America/Argentina/La_Rioja",
    "America/Argentina/Mendoza",
    "America/Argentina/Rio_Gallegos",
    "America/Argentina/Salta",
    "America/Argentina/San_Juan",
    "America/Argentina/San_Luis",
    "America/Argentina/Tucuman",
    "America/Argentina/Ushuaia",
    "America/Aruba",
    "America/Asuncion",
    "America/Atikokan",
    "America/Atka",
    "America/Bahia",
    "America/Bahia_Banderas",
    "America/Barbados",
    "America/Belem",
    "America/Belize",
    "America/Blanc-Sablon",
    "America/Boa_Vista",
    "America/Bogota",
    "America/Boise",
    "America/Buenos_Aires",
    "America/Cambridge_Bay",
    "America/Campo_Grande",
    "America/Cancun",
    "America/Caracas",
    "America/Catamarca",
    "America/Cayenne",
    "America/Cayman",
    "America/Chicago",
    "America/Chihuahua",
    "America/Ciudad_Juarez",
    "America/Coral_Harbour",
    "America/Cordoba",
    "America/Costa_Rica",
    "America/Coyhaique",
    "America/Creston",
    "America/Cuiaba",
    "America/Curacao",
    "America/Danmarkshavn",
    "America/Dawson",
    "America/Dawson_Creek",
    "America/Denver",
    "America/Detroit",
    "America/Dominica",
    "America/Edmonton",
    "America/Eirunepe",
    "America/El_Salvador",
    "America/Ensenada",
    "America/Fort_Nelson",
    "America/Fort_Wayne",
    "America/Fortaleza",
    "America/Glace_Bay",
    "America/Godthab",
    "America/Goose_Bay",
    "America/Grand_Turk",
    "America/Grenada",
    "America/Guadeloupe",
    "America/Guatemala",
    "America/Guayaquil",
    "America/Guyana",
    "America/Halifax",
    "America/Havana",
    "America/Hermosillo",
    "America/Indiana/Indianapolis",
    "America/Indiana/Knox",
    "America/Indiana/Marengo",
    "America/Indiana/Petersburg",
    "America/Indiana/Tell_City",
    "America/Indiana/Vevay",
    "America/Indiana/Vincennes",
    "America/Indiana/Winamac",
    "America/Indianapolis",
    "America/Inuvik",
    "America/Iqaluit",
    "America/Jamaica",
    "America/Jujuy",
    "America/Juneau",
    "America/Kentucky/Louisville",
    "America/Kentucky/Monticello",
    "America/Knox_IN",
    "America/Kralendijk",
    "America/La_Paz",
    "America/Lima",
    "America/Los_Angeles",
    "America/Louisville",
    "America/Lower_Princes",
    "America/Maceio",
    "America/Managua",
    "America/Manaus",
    "America/Marigot",
    "America/Martinique",
    "America/Matamoros",
    "America/Mazatlan",
    "America/Mendoza",
    "America/Menominee",
    "America/Merida",
    "America/Metlakatla",
    "America/Mexico_City",
    "America/Miquelon",
    "America/Moncton",
    "America/Monterrey",
    "America/Montevideo",
    "America/Montreal",
    "America/Montserrat",
    "America/Nassau",
    "America/New_York",
    "America/Nipigon",
    "America/Nome",
    "America/Noronha",
    "America/North_Dakota/Beulah",
    "America/North_Dakota/Center",
    "America/North_Dakota/New_Salem",
    "America/Nuuk",
    "America/Ojinaga",
    "America/Panama",
    "America/Pangnirtung",
    "America/Paramaribo",
    "America/Phoenix",
    "America/Port-au-Prince",
    "America/Port_of_Spain",
    "America/Porto_Acre",
    "America/Porto_Velho",
    "America/Puerto_Rico",
    "America/Punta_Arenas",
    "America/Rainy_River",
    "America/Rankin_Inlet",
    "America/Recife",
    "America/Regina",
    "America/Resolute",
    "America/Rio_Branco",
    "America/Rosario",
    "America/Santa_Isabel",
    "America/Santarem",
    "America/Santiago",
    "America/Santo_Domingo",
    "America/Sao_Paulo",
    "America/Scoresbysund",
    "America/Shiprock",
    "America/Sitka",
    "America/St_Barthelemy",
    "America/St_Johns",
    "America/St_Kitts",
    "America/St_Lucia",
    "America/St_Thomas",
    "America/St_Vincent",
    "America/Swift_Current",
    "America/Tegucigalpa",
    "America/Thule",
    "America/Thunder_Bay",
    "America/Tijuana",
    "America/Toronto",
    "America/Tortola",
    "America/Vancouver",
    "America/Virgin",
    "America/Whitehorse",
    "America/Winnipeg",
    "America/Yakutat",
    "America/Yellowknife",
    "Antarctica/Casey",
    "Antarctica/Davis",
    "Antarctica/DumontDUrville",
    "Antarctica/Macquarie",
    "Antarctica/Mawson",
    "Antarctica/McMurdo",
    "Antarctica/Palmer",
    "Antarctica/Rothera",
    "Antarctica/South_Pole",
    "Antarctica/Syowa",
    "Antarctica/Troll",
    "Antarctica/Vostok",
    "Arctic/Longyearbyen",
    "Asia/Aden",
    "Asia/Almaty",
    "Asia/Amman",
    "Asia/Anadyr",
    "Asia/Aqtau",
    "Asia/Aqtobe",
    "Asia/Ashgabat",
    "Asia/Ashkhabad",
    "Asia/Atyrau",
    "Asia/Baghdad",
    "Asia/Bahrain",
    "Asia/Baku",
    "Asia/Bangkok",
    "Asia/Barnaul",
    "Asia/Beirut",
    "Asia/Bishkek",
    "Asia/Brunei",
    "Asia/Calcutta",
    "Asia/Chita",
    "Asia/Choibalsan",
    "Asia/Chongqing",
    "Asia/Chungking",
    "Asia/Colombo",
    "Asia/Dacca",
    "Asia/Damascus",
    "Asia/Dhaka",
    "Asia/Dili",
    "Asia/Dubai",
    "Asia/Dushanbe",
    "Asia/Famagusta",
    "Asia/Gaza",
    "Asia/Harbin",
    "Asia/Hebron",
    "Asia/Ho_Chi_Minh",
    "Asia/Hong_Kong",
    "Asia/Hovd",
    "Asia/Irkutsk",
    "Asia/Istanbul",
    "Asia/Jakarta",
    "Asia/Jayapura",
    "Asia/Jerusalem",
    "Asia/Kabul",
    "Asia/Kamchatka",
    "Asia/Karachi",
    "Asia/Kashgar",
    "Asia/Kathmandu",
    "Asia/Katmandu",
    "Asia/Khandyga",
    "Asia/Kolkata",
    "Asia/Krasnoyarsk",
    "Asia/Kuala_Lumpur",
    "Asia/Kuching",
    "Asia/Kuwait",
    "Asia/Macao",
    "Asia/Macau",
    "Asia/Magadan",
    "Asia/Makassar",
    "Asia/Manila",
    "Asia/Muscat",
    "Asia/Nicosia",
    "Asia/Novokuznetsk",
    "Asia/Novosibirsk",
    "Asia/Omsk",
    "Asia/Oral",
    "Asia/Phnom_Penh",
    "Asia/Pontianak",
    "Asia/Pyongyang",
    "Asia/Qatar",
    "Asia/Qostanay",
    "Asia/Qyzylorda",
    "Asia/Rangoon",
    "Asia/Riyadh",
    "Asia/Saigon",
    "Asia/Sakhalin",
    "Asia/Samarkand",
    "Asia/Seoul",
    "Asia/Shanghai",
    "Asia/Singapore",
    "Asia/Srednekolymsk",
    "Asia/Taipei",
    "Asia/Tashkent",
    "Asia/Tbilisi",
    "Asia/Tehran",
    "Asia/Tel_Aviv",
    "Asia/Thimbu",
    "Asia/Thimphu",
    "Asia/Tokyo",
    "Asia/Tomsk",
    "Asia/Ujung_Pandang",
    "Asia/Ulaanbaatar",
    "Asia/Ulan_Bator",
    "Asia/Urumqi",
    "Asia/Ust-Nera",
    "Asia/Vientiane",
    "Asia/Vladivostok",
    "Asia/Yakutsk",
    "Asia/Yangon",
    "Asia/Yekaterinburg",
    "Asia/Yerevan",
    "Atlantic/Azores",
    "Atlantic/Bermuda",
    "Atlantic/Canary",
    "Atlantic/Cape_Verde",
    "Atlantic/Faeroe",
    "Atlantic/Faroe",
    "Atlantic/Jan_Mayen",
    "Atlantic/Madeira",
    "Atlantic/Reykjavik",
    "Atlantic/South_Georgia",
    "Atlantic/St_Helena",
    "Atlantic/Stanley",
    "Australia/ACT",
    "Australia/Adelaide",
    "Australia/Brisbane",
    "Australia/Broken_Hill",
    "Australia/Canberra",
    "Australia/Currie",
    "Australia/Darwin",
    "Australia/Eucla",
    "Australia/Hobart",
    "Australia/LHI",
    "Australia/Lindeman",
    "Australia/Lord_Howe",
    "Australia/Melbourne",
    "Australia/NSW",
    "Australia/North",
    "Australia/Perth",
    "Australia/Queensland",
    "Australia/South",
    "Australia/Sydney",
    "Australia/Tasmania",
    "Australia/Victoria",
    "Australia/West",
    "Australia/Yancowinna",
    "Brazil/Acre",
    "Brazil/DeNoronha",
    "Brazil/East",
    "Brazil/West",
    "CET",
    "CST6CDT",
    "Canada/Atlantic",
    "Canada/Central",
    "Canada/Eastern",
    "Canada/Mountain",
    "Canada/Newfoundland",
    "Canada/Pacific",
    "Canada/Saskatchewan",
    "Canada/Yukon",
    "Chile/Continental",
    "Chile/EasterIsland",
    "Cuba",
    "EET",
    "EST",
    "EST5EDT",
    "Egypt",
    "Eire",
    "Etc/GMT",
    "Etc/GMT+0",
    "Etc/GMT+1",
    "Etc/GMT+10",
    "Etc/GMT+11",
    "Etc/GMT+12",
    "Etc/GMT+2",
    "Etc/GMT+3",
    "Etc/GMT+4",
    "Etc/GMT+5",
    "Etc/GMT+6",
    "Etc/GMT+7",
    "Etc/GMT+8",
    "Etc/GMT+9",
    "Etc/GMT-0",
    "Etc/GMT-1",
    "Etc/GMT-10",
    "Etc/GMT-11",
    "Etc/GMT-12",
    "Etc/GMT-13",
    "Etc/GMT-14",
    "Etc/GMT-2",
    "Etc/GMT-3",
    "Etc/GMT-4",
    "Etc/GMT-5",
    "Etc/GMT-6",
    "Etc/GMT-7",
    "Etc/GMT-8",
    "Etc/GMT-9",
    "Etc/GMT0",
    "Etc/Greenwich",
    "Etc/UCT",
    "Etc/UTC",
    "Etc/Universal",
    "Etc/Zulu",
    "Europe/Amsterdam",
    "Europe/Andorra",
    "Europe/Astrakhan",
    "Europe/Athens",
    "Europe/Belfast",
    "Europe/Belgrade",
    "Europe/Berlin",
    "Europe/Bratislava",
    "Europe/Brussels",
    "Europe/Bucharest",
    "Europe/Budapest",
    "Europe/Busingen",
    "Europe/Chisinau",
    "Europe/Copenhagen",
    "Europe/Dublin",
    "Europe/Gibraltar",
    "Europe/Guernsey",
    "Europe/Helsinki",
    "Europe/Isle_of_Man",
    "Europe/Istanbul",
    "Europe/Jersey",
    "Europe/Kaliningrad",
    "Europe/Kiev",
    "Europe/Kirov",
    "Europe/Kyiv",
    "Europe/Lisbon",
    "Europe/Ljubljana",
    "Europe/London",
    "Europe/Luxembourg",
    "Europe/Madrid",
    "Europe/Malta",
    "Europe/Mariehamn",
    "Europe/Minsk",
    "Europe/Monaco",
    "Europe/Moscow",
    "Europe/Nicosia",
    "Europe/Oslo",
    "Europe/Paris",
    "Europe/Podgorica",
    "Europe/Prague",
    "Europe/Riga",
    "Europe/Rome",
    "Europe/Samara",
    "Europe/San_Marino",
    "Europe/Sarajevo",
    "Europe/Saratov",
    "Europe/Simferopol",
    "Europe/Skopje",
    "Europe/Sofia",
    "Europe/Stockholm",
    "Europe/Tallinn",
    "Europe/Tirane",
    "Europe/Tiraspol",
    "Europe/Ulyanovsk",
    "Europe/Uzhgorod",
    "Europe/Vaduz",
    "Europe/Vatican",
    "Europe/Vienna",
    "Europe/Vilnius",
    "Europe/Volgograd",
    "Europe/Warsaw",
    "Europe/Zagreb",
    "Europe/Zaporozhye",
    "Europe/Zurich",
    "GB",
    "GB-Eire",
    "GMT",
    "GMT+0",
    "GMT-0",
    "GMT0",
    "Greenwich",
    "HST",
    "Hongkong",
    "Iceland",
    "Indian/Antananarivo",
    "Indian/Chagos",
    "Indian/Christmas",
    "Indian/Cocos",
    "Indian/Comoro",
    "Indian/Kerguelen",
    "Indian/Mahe",
    "Indian/Maldives",
    "Indian/Mauritius",
    "Indian/Mayotte",
    "Indian/Reunion",
    "Iran",
    "Israel",
    "Jamaica",
    "Japan",
    "Kwajalein",
    "Libya",
    "MET",
    "MST",
    "MST7MDT",
    "Mexico/BajaNorte",
    "Mexico/BajaSur",
    "Mexico/General",
    "NZ",
    "NZ-CHAT",
    "Navajo",
    "PRC",
    "PST8PDT",
    "Pacific/Apia",
    "Pacific/Auckland",
    "Pacific/Bougainville",
    "Pacific/Chatham",
    "Pacific/Chuuk",
    "Pacific/Easter",
    "Pacific/Efate",
    "Pacific/Enderbury",
    "Pacific/Fakaofo",
    "Pacific/Fiji",
    "Pacific/Funafuti",
    "Pacific/Galapagos",
    "Pacific/Gambier",
    "Pacific/Guadalcanal",
    "Pacific/Guam",
    "Pacific/Honolulu",
    "Pacific/Johnston",
    "Pacific/Kanton",
    "Pacific/Kiritimati",
    "Pacific/Kosrae",
    "Pacific/Kwajalein",
    "Pacific/Majuro",
    "Pacific/Marquesas",
    "Pacific/Midway",
    "Pacific/Nauru",
    "Pacific/Niue",
    "Pacific/Norfolk",
    "Pacific/Noumea",
    "Pacific/Pago_Pago",
    "Pacific/Palau",
    "Pacific/Pitcairn",
    "Pacific/Pohnpei",
    "Pacific/Ponape",
    "Pacific/Port_Moresby",
    "Pacific/Rarotonga",
    "Pacific/Saipan",
    "Pacific/Samoa",
    "Pacific/Tahiti",
    "Pacific/Tarawa",
    "Pacific/Tongatapu",
    "Pacific/Truk",
    "Pacific/Wake",
    "Pacific/Wallis",
    "Pacific/Yap",
    "Poland",
    "Portugal",
    "ROC",
    "ROK",
    "Singapore",
    "Turkey",
    "UCT",
    "US/Alaska",
    "US/Aleutian",
    "US/Arizona",
    "US/Central",
    "US/East-Indiana",
    "US/Eastern",
    "US/Hawaii",
    "US/Indiana-Starke",
    "US/Michigan",
    "US/Mountain",
    "US/Pacific",
    "US/Samoa",
    "UTC",
    "Universal",
    "W-SU",
    "WET",
    "Zulu"
  ],
  include: ["marketcap", "tokenAddresses", "cmcSlug"],
  "corporate-mark-to-market-method": ["reversal", "cutoff"],
  "cost-basis-method": [
    "FIFO",
    "LIFO",
    "HIFO",
    "Average Cost",
    "Periodic Average",
    "Monthly Periodic Average"
  ],
  "defi-translator": ["CONFIRM", "DIFFERENTIAL"],
  "fiscal-year-end-month": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 45],
  "fx-cost-basis-method": ["FIFO", "LIFO", "HIFO"],
  "negative-balance-handling": ["IGNORE", "WARN", "ERROR"],
  "unidentified-transfers-classification": ["BONUS_SELL", "CONFIRM"],
  "risky-incoming": ["CONFIRM", "BONUS", "FEEONLY"],
  "risky-outgoing": ["CONFIRM", "FEEONLY"],
  "locking-fiscal-month": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  "onboarding-status": [
    "ledger-settings",
    "starting-balance",
    "completed-assistant",
    "completed-balance"
  ],
  transaction_action: [
    "BONUS",
    "BORROW",
    "BUY",
    "CASH",
    "CONFIRM",
    "DEFIFEE",
    "DEPOSIT",
    "EXPENSE",
    "FUNDING",
    "LEND",
    "LENDING",
    "LEVELUP",
    "LOSS",
    "MARGINGAIN",
    "MARGINLOSS",
    "MINING",
    "PAY",
    "REBRAND",
    "RECOVER",
    "REDUCE",
    "RETURN",
    "SELL",
    "SENDFEE",
    "STAKING",
    "TIP",
    "WITHDRAW",
    "FEEPAID",
    "FEERECV",
    "IGNORE",
    "REALIZED",
    "SENDFEEEXPENSE",
    "SENDFEEREDUCE",
    "SETTLE",
    "TIPREDUCE",
    "UNSUPPORTED"
  ],
  column: ["ts", "processOrder", "vol", "fee", "pl"],
  "source-mode": ["include", "exclude"],
  "exchange-file-id": [
    "aacoin.Dividend",
    "aidos.Trades",
    "aidos.Deposits",
    "aidos.Withdrawals",
    "ascendex.Trades",
    "binance.TransactionRecords",
    "binance.Trades",
    "binance.Margin",
    "binance.Borrow",
    "binance.Repayment",
    "binance.TradesIsolatedMargin",
    "binance.BorrowIsolatedMargin",
    "binance.RepaysIsolatedMargin",
    "binance.FuturesTransactionsCoin",
    "binance.FuturesTransactionsUSDT",
    "binance.BuyHistory",
    "binance.Convert",
    "binance.AutoInvest",
    "binance.BotTrading",
    "binance.C2C",
    "binance.Subscription",
    "binance.Redemption",
    "binance.ReferralCommission",
    "binance.ReferralCommissionShared",
    "binance.Mining",
    "binance.LockedStakingInterests",
    "binance.Eth2StakingHistoryRedemptions",
    "binance.Eth2StakingHistoryStake",
    "binance.Eth2StakingHistoryInterest",
    "binance.Eth2StakingHistoryWbethWraps",
    "binance.Eth2StakingHistoryWbethUnwraps",
    "binance.FlexibleRealtimeAPRRewards",
    "binance.FlexibleBonusReward",
    "binance.FlexibleInterest",
    "binance.FlexibleTrialFund",
    "binance.Locked",
    "binance.LockedSavings",
    "binance.SavingsActivities",
    "binance.Deposits",
    "binance.FiatDeposits",
    "binance.Withdrawal",
    "binance.FiatWithdrawals",
    "bingx.Trades",
    "bingx.StandardFutures",
    "bingx.UsdmFuturesStatement",
    "bingx.CoinmFuturesStatement",
    "bingx.DepositsWithdrawals",
    "bitbuy.Trades",
    "bitbank.Trades",
    "bitbank.Store",
    "bitbank.Margin",
    "bitbank.Lending",
    "bitbank.Deposits",
    "bitbank.JpyDeposits",
    "bitbank.Withdrawals",
    "bitbank.JpyWithdrawals",
    "bitcastle.Trades",
    "bitfinex.Trades",
    "bitfinex.Lending",
    "bitfinex.DepositsWithdrawals",
    "bitflyer.All",
    "bitflyer.Collateral",
    "bitflyer.Conversion",
    "bitflyer.Lightning",
    "bitget.Trades",
    "bitget.FuturesCoin",
    "bitget.FuturesUSDC",
    "bitget.FuturesUSDT",
    "bitget.CrossMargin",
    "bitget.Margin",
    "bitget.Onchain",
    "bitget.TradesUTA",
    "bitget.FuturesUSDTUTA",
    "bitlending.Lending",
    "bitmart.Trades",
    "bitmart.Futures",
    "bitmaxme.Trades",
    "bitmex.Wallet",
    "bitpoint.Trades",
    "bitpoint.Leverage",
    "bitpoint.TradesNew",
    "bitpoint.Cashflow",
    "bitrue.Trades",
    "bitrue.Benefits",
    "bitrue.TransactionHistory",
    "bitrue.Deposits",
    "bitrue.Withdraw",
    "bitstamp.Transactions",
    "bittrex.Orders",
    "bittrex.DepositsWithdrawals",
    "bittrade.Trades",
    "bittrade.Store",
    "bittrade.Lending",
    "bittrade.Withdrawals",
    "bitz.Trades",
    "bkex.Spot",
    "bkex.Contract",
    "bkex.Fund",
    "blockfi.Trades",
    "btcbox.Trades",
    "btcbox.easytrade",
    "btcbox.DepositsWithdrawals",
    "btcc.Futures",
    "btse.Spot",
    "btse.Rewards",
    "btse.Withdrawals",
    "bybit.Trades",
    "bybit.ByFi",
    "bybit.CopyTrading",
    "bybit.DerivativeClosedPNL",
    "bybit.DerivativeUSDTPerpetual",
    "bybit.DerivativeUSDCPerpetual",
    "bybit.DerivativeUTA",
    "bybit.SpotUTA",
    "bybit.UsdcOptions",
    "bybit.UsdtOptions",
    "bybit.LendingAccrual",
    "bybit.WalletFlow",
    "c0ban.Trades",
    "c0ban.Buys",
    "caleb-and-brown.Trades",
    "cardano-pooltool.Staking",
    "changelly.Trades",
    "chocoin.Lending",
    "coinbase.Trades",
    "coinbase-japan.Trades",
    "coinbasepro.Fills",
    "coinbasepro.Account",
    "coinbest.Trades",
    "coinbook.Trades",
    "coincheck.Standard",
    "coincheck.StandardAPICompatible",
    "coincheck.Margin",
    "coincheck.Otc",
    "coincheck.Staking",
    "coindcx.Trades",
    "coindcx.Insta",
    "coindcx.FuturesInrM",
    "coindcx.FuturesUsdtM",
    "coinex.Trades",
    "coinex.Gifts",
    "coinexchange.Trades",
    "coinexchange.Deposits",
    "coinexchange.Withdrawals",
    "coinjar.Fills",
    "coinjar.PurchasesAndSales",
    "coinjar.Withdrawals",
    "coinlist.Wallet",
    "coinlistpro.Trades",
    "coinon.Lending",
    "coinsquare.Trades",
    "coinspot.Trades",
    "coinspot.SendsReceives",
    "coinstash.Transactions",
    "coinswitch.Trades",
    "coinswitch.Futures",
    "cointax.Confirm",
    "cointax.BybitAssetChangeUta",
    "cointax.BybitFunding",
    "cointax.BybitMiningDual",
    "cointrade.Trades",
    "cointrade.Cashflow",
    "crossexchange.Trades",
    "crossexchange.Wallet",
    "cryptocom.App",
    "cryptocom.Trades",
    "cryptocom.Withdrawal",
    "cryptopia.Trades",
    "cryptopia.DepositsWithdrawals",
    "User.Custom",
    "cygnos.Trades",
    "decurret-exchange.Trades",
    "deepcoin.InversePerpetual",
    "deepcoin.UsdtPerpetual",
    "daedalus.Wallet",
    "daedalus.DepositsWithdrawals",
    "edgex.UsdtPerpetual",
    "dhealthtax.Transfers",
    "dhealthtax.Receipt",
    "dmm.Trades",
    "dmm.Cashflow",
    "exodus.Wallet",
    "fintertech.LoanDisposal",
    "fintertech.LoanPayment",
    "fintertech.Staking",
    "fisco.Trades",
    "fisco.Deposits",
    "fisco.Withdrawals",
    "ftx.Trades",
    "ftx.Funds",
    "ftx.Creation",
    "ftx.Redemption",
    "ftx.Borrow",
    "ftx.Lending",
    "ftx.Staking",
    "ftx.RebateReferrals",
    "ftx.Deposits",
    "ftx.Withdrawals",
    "ftx-earn.Earn",
    "ftx-japan.Trades",
    "ftx-japan.Funds",
    "ftx-japan.Borrow",
    "ftx-japan.Lending",
    "ftx-japan.Earn",
    "ftx-japan.RebateReferrals",
    "ftx-japan.Deposits",
    "ftx-japan.Withdrawals",
    "fxcoin.Trades",
    "fxcoin.Cashflow",
    "fuelco.tokutokuStaking",
    "fuelco.kotsukotsuStaking",
    "fuelco.wakuwakuStaking",
    "fuelhash.Mining",
    "gateio.Trades",
    "gateio.TradesBatchData",
    "gateio.PilotTrading",
    "gateio.Futures",
    "gateio.AccountBook",
    "gateio.Deposits",
    "gateio.Withdrawals",
    "ginco.Wallet",
    "gmo.Trades",
    "gmo.Pre2017Trades",
    "gmo.LegacyTrades",
    "gmo.CryptoDepositsWithdrawals",
    "gmo.CashDepositsWithdrawals",
    "globiance.Trades",
    "gtax.Common",
    "hashhub-lending.Lending",
    "hitbtc.Trades",
    "hitbtc.DepositsWithdrawals",
    "hotbit.Trades",
    "htx.TradesNew",
    "htx.Trades",
    "htx.FuturesUSDT",
    "htx.Movements",
    "hyperlending.Lending",
    "hyperliquid.Trades",
    "hyperliquid.Funding",
    "hyperliquid.StakingRewards",
    "indodax.TransactionArchive",
    "inx.Trades",
    "inx.Withdrawal",
    "kanga.Trades",
    "kanga.Wallet",
    "koindex.Wallet",
    "kraken.Ledger",
    "kraken.Trades",
    "ledn.Trades",
    "ledn.Growth",
    "kucoin.Trades",
    "kucoin.Conversions",
    "kucoin.P2PFiatTrades",
    "kucoin.Rewards",
    "kucoin.Deposits",
    "kucoin.Withdrawals",
    "kucoin-futures.Transactions",
    "lbank.Spot",
    "ledger.DepositsWithdrawals",
    "lendee.Lending",
    "liqui.Trades",
    "liqui.Deposits",
    "liqui.Withdrawals",
    "liquid.Trades",
    "mercatox.Trades",
    "mercoin.Trades",
    "mexc.Trades",
    "mexc.Futures",
    "mexc.FundingHistory",
    "mexc.SpotAccountStatement",
    "mexc.Deposits",
    "mexc.Withdrawals",
    "midex.Trades",
    "mudrex.Trades",
    "nemwallet.Transfers",
    "nemwallet.Harvests",
    "newton.Trades",
    "nexo.Wallet",
    "nexo.Futures",
    "nexopro.Trades",
    "nexopro.Futures",
    "okj.Trades",
    "okj.DepositsWithdrawals",
    "okx.Trades",
    "okx.FundingHistory",
    "paradex.Fills",
    "pbrlending.Lending",
    "pbrlending.Wallet",
    "phemex.Trades",
    "phemex.Convert",
    "phemex.Contracts",
    "phemex.Deposits",
    "phemex.Withdrawals",
    "pointpay.Staking",
    "poloniex.Trades",
    "poloniex.Borrow",
    "poloniex.Lending",
    "poloniex.Adjustments",
    "poloniex.Deposits",
    "poloniex.Withdrawals",
    "probit.Trades",
    "probit.Transfers",
    "rakuten.Trades",
    "rakuten.Leverage",
    "renkin.Lending",
    "sbivc.TradesNew",
    "sbivc.Trades",
    "sbivc.FLRDelegateRewards",
    "sbivc.Cashflow",
    "sblox.Trades",
    "shakepay.Trades",
    "special-org.Binance",
    "special-org.Bitbank",
    "special-org.Bitflyer",
    "special-org.BitflyerCollateral",
    "special-org.BybitAssetChangeUta",
    "special-org.CoincheckAccountComplete",
    "special-org.CoincheckHistory",
    "special-org.Gmo",
    "special-org.Okx",
    "special-org.SbivcTradeAccountComplete",
    "spectrocoin.Trades",
    "stex.Trades",
    "suncrypto.Trades",
    "swissborg.AccountStatement",
    "swyftx.Trades",
    "taotao.Trades",
    "taotao.Cashflow",
    "tidex.Trades",
    "tradesatoshi.Trades",
    "tradesatoshi.Transfers",
    "tradesatoshi.Deposits",
    "tradesatoshi.Withdrawals",
    "trezor.Wallet",
    "trezor.Suite",
    "walletofsatoshi.Custody",
    "walletofsatoshi.SelfCustody",
    "wazirx.Trades",
    "wealthsimple.Swaps",
    "wealthsimple.Trades",
    "whalefin.Balance",
    "whitebit.Trades",
    "whitebit.Convert",
    "whitebit.Earn",
    "whitebit.Deposits",
    "whitebit.Withdrawals",
    "ultorex.Trades",
    "ultorex.Wallet",
    "uphold.Transfers",
    "vantage-trading.ClosedTrades",
    "xemtax.Transfers",
    "xemtax.Receipt",
    "yobit.Trade",
    "yobit.Deposit",
    "yobit.Withdrawal",
    "yoroi.Trades",
    "youhodler.Trades",
    "zaif.Trades2014",
    "zaif.Trades2015",
    "zaif.Trades2016",
    "zaif.Trades2017",
    "zaif.Trades2018",
    "zaif.Trades2019",
    "zaif.Trades2020",
    "zaif.Trades2021",
    "zaif.Trades2022",
    "zaif.Trades2023",
    "zaif.Trades2024",
    "zaif.Trades2025",
    "zaif.Trades2026",
    "zaif.AirFX2014",
    "zaif.AirFX2015",
    "zaif.AirFX2016",
    "zaif.AirFX2017",
    "zaif.AirFX2018",
    "zaif.AirFX2019",
    "zaif.AirFX2020",
    "zaif.AirFX2021",
    "zaif.Margin2015",
    "zaif.Margin2016",
    "zaif.Margin2017",
    "zaif.Margin2018",
    "zaif.Margin2019",
    "zaif.CreditTrade",
    "zaif.Reserve",
    "zaif.Adjustment",
    "zaif.Bonus",
    "zaif.InterestBonus",
    "zaif.SentTip",
    "zaif.ReceivedTip",
    "zaif.Deposits",
    "zaif.Withdrawals",
    "zebpay.consolidatedTrades",
    "zebpay.Perpetual",
    "zoomex.DerivativeUSDTPerpetual",
    "cex.DepositsWithdrawals",
    "coinsuper.Trades",
    "coinsuper.Deposits",
    "coinsuper.Withdrawals",
    "focrex.TradeHistory",
    "idex.Trades",
    "idex.DepositsWithdrawals"
  ]
};

/** Exchanges whose API connection is retired: their keys can no longer return positions. */
export const deprecatedApiExchanges: string[] = [
  "ascendex",
  "bitmart",
  "bittrex",
  "btcc",
  "coinbasepro",
  "coinex",
  "coinlistpro",
  "decurret-store",
  "ftx",
  "ftx-japan",
  "globiance"
];
