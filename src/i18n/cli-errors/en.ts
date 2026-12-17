export const en = {
  notLoggedIn: "Not logged in. Run `cryptact auth login` first.",
  noIdToken: "No id_token found. Run `cryptact auth login` first.",
  malformedIdToken: "Malformed id_token. Run `cryptact auth login` to re-authenticate.",
  noUserIdentity: "Could not determine user identity from token.",
  sessionExpired:
    "Session expired and refresh failed. Run `cryptact auth login` to re-authenticate.",
  tokenExchangeFailed: "Token exchange failed ({status}): {detail}",
  tokenRefreshFailed: "Token refresh failed ({status}): {detail}",
  tokenRevocationFailed: "Token revocation failed ({status}): {detail}",
  consentRevocationFailed: "Consent revocation failed ({status}): {detail}",
  deviceCodeRequestFailed: "Failed to request device code ({status}): {detail}",
  authorizationDenied: "Authorization was denied by the user.",
  deviceCodeExpired: "Device code expired before authorization was completed.",
  /** `error` is the OAuth error code from the token endpoint, or the HTTP status text. */
  deviceCodePollingFailed: "Unexpected error during device code polling: {error}",
  legalConsentRequired:
    "Legal consent required: this account must accept the updated Terms of Use and Privacy Policy before it can use the API. Open the cryptact web app, accept them in the welcome dialog, then retry.",
  reauthRequired:
    "Re-authentication required: deleting your own account must be confirmed in the browser. Sign in to the cryptact web app, open account settings and delete your account there.",
  onboardingRequired: "Finish setting up your account: {url}",
  apiUnreachable: "Could not reach the API ({method} {path}): {detail}",
  /** A login, logout or file-upload request that never got an answer (DNS, reset, timeout). */
  serverUnreachable: "Could not reach {url}: {detail}",
  /** A login or file-upload response whose connection dropped after the headers. */
  responseInterrupted: "Response from {url} was interrupted ({status}): {detail}",
  /** A complete login response whose body is empty or not the expected JSON. */
  responseInvalid: "Response from {url} was not valid JSON ({status})",
  fileNotFound: "File not found: {path}",
  notAFile: "Not a file: {path}",
  fileUnreadable: "Could not read {path}: {detail}",
  presignedUrlMissing: "Failed to get presigned upload URL.",
  fileUploadFailed: "File upload failed ({status}): {detail}",
  logoutRevocationFailed:
    "Local tokens were cleared, but server-side session revocation failed. Retry logout to revoke the server-side session.",
  apiRequestFailed: "API request failed ({status} {method} {path}): {detail}",
  apiResponseInterrupted: "API response was interrupted ({status} {method} {path}): {detail}",
  apiNonJsonBody: "API returned a non-JSON body ({status} {method} {path})",
  apiErrorCode: "API error: {code}",
  /** The API rejected the request's values; its response does not name the field. */
  invalidRequest:
    "The API rejected the request: one or more values are invalid ({code}, {status} {method} {path}).",
  /** `params` is the JSON `error.params` object from the API response. */
  apiErrorParams: "Details: {params}",
  /** `command` is the full help command, e.g. `cryptact settings update --help`. */
  checkFlagsWith: "Check the flags with: {command}",
  customerFlagEnterpriseOnly: "The --customer flag is only available for enterprise accounts.",
  /** `customerGuid` is the value passed to `--customer`. */
  customerNotAccessible:
    "No accessible client with customer ID {customerGuid}. Run `cryptact ledger accessible` to list your clients.",
  /** `customers` is one indented line per client: customer ID and name. */
  multipleCustomerLedgers:
    "Your account can access several clients' ledgers. Pass --customer with one of these customer IDs to choose:\n{customers}",
  selectCustomer:
    "Enterprise account detected. Run `cryptact customer select` to choose a customer.",
  customerNotFound: 'No customer found with name "{name}".',
  noLedger: "No ledger found for your account.",
  noActiveClient: "Your organization has no client with an active contract.",
  /** `ledgers` is one indented line per ledger: id and owner. */
  multipleLedgers:
    "Multiple ledgers found. This CLI is for personal accounts with a single ledger.\n{ledgers}",
  /**
   * Owner shown for a ledger with neither email nor customer name.
   * @i18n-allow-duplicate the CLI must not import other packages' catalogs at runtime (OSS build)
   */
  unknownLedgerOwner: "unknown",
  enterpriseRequired: "This command requires an enterprise account.",
  noOrganization: "No organization found for your account.",
  organizationCommandsUnavailable: "Organization commands are not available in this build.",
  billingEnterprise:
    "Billing is managed at the organization level and is not available for enterprise accounts.",
  ledgerProcessingTimeout:
    "Timed out waiting for ledger processing to complete ({minutes} minutes)",
  expectedBoolean: "Expected true or false, got {value}",
  expectedNumber: "Expected a number, got {value}",
  expectedJson: "Expected JSON, got {value}",
  expectedJsonArray: "Expected a JSON array, got {value}",
  expectedJsonObject: "Expected a JSON object, got {value}",
  /** `example` is a sample value for the flag. */
  forExample: "e.g. {example}",
  /** `values` is the comma-separated list of every accepted value. */
  notOneOf: "{value} is not one of: {values}.",
  /** For long value lists; `count` is how many values the list `ref` holds. */
  notAValue: "{value} is not a valid value (all {count}: cryptact reference show {ref}).",
  /** `matches` is a comma-separated list of close values or names. */
  didYouMean: "Did you mean {matches}?",
  /** `message` is the rejection (e.g. `"de" is not one of: en, ja, fr, ko`); the value is sent anyway. */
  enumCheckSkipped:
    "Warning: {flag}: {message} Sending it anyway (CRYPTACT_CLI_SKIP_ENUM_CHECK=1).",
  emptyList: "Expected at least one comma-separated item; pass [] for an empty JSON array",
  noConnectedExchanges:
    "No exchange with a supported API is connected to this ledger. Add a key with `cryptact exchange key-add`, or pass --exchanges.",
  /** `flags` is the comma-separated list of missing flags; `command` the help command. */
  missingRequiredOptions: "Missing required options: {flags} (see: {command})",
  allWithCursor: "--all cannot be combined with {flag}: drop one of them",
  maxPagesInvalid: "--max-pages expects a positive integer, got ''{value}''",
  unknownFormat: "Unknown --format ''{format}''. Supported: table, json, csv"
} as const;
