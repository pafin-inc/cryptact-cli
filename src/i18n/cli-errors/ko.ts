import type { Messages } from "../../lib/i18n";
import type { en } from "./en";

export const ko = {
  notLoggedIn: "로그인되어 있지 않습니다. 먼저 `cryptact auth login`을 실행하세요.",
  noIdToken: "id_token을 찾을 수 없습니다. 먼저 `cryptact auth login`을 실행하세요.",
  malformedIdToken:
    "id_token 형식이 올바르지 않습니다. `cryptact auth login`을 실행하여 다시 인증하세요.",
  noUserIdentity: "토큰에서 사용자를 확인할 수 없습니다.",
  sessionExpired:
    "세션이 만료되었고 갱신에도 실패했습니다. `cryptact auth login`을 실행하여 다시 인증하세요.",
  tokenExchangeFailed: "토큰 교환에 실패했습니다({status}): {detail}",
  tokenRefreshFailed: "토큰 갱신에 실패했습니다({status}): {detail}",
  tokenRevocationFailed: "토큰 폐기에 실패했습니다({status}): {detail}",
  consentRevocationFailed: "동의 철회에 실패했습니다({status}): {detail}",
  deviceCodeRequestFailed: "디바이스 코드 요청에 실패했습니다({status}): {detail}",
  authorizationDenied: "사용자가 인가를 거부했습니다.",
  deviceCodeExpired: "인가가 완료되기 전에 디바이스 코드가 만료되었습니다.",
  deviceCodePollingFailed: "디바이스 코드 폴링 중 예기치 않은 오류가 발생했습니다: {error}",
  legalConsentRequired:
    "약관 동의가 필요합니다: API를 사용하려면 이 계정에서 개정된 이용약관과 개인정보 처리방침에 동의해야 합니다. cryptact 웹 앱을 열고 환영 대화 상자에서 동의한 후 다시 시도하세요.",
  reauthRequired:
    "재인증이 필요합니다: 본인 계정 삭제는 브라우저에서 확인해야 합니다. cryptact 웹 앱에 로그인한 후 계정 설정에서 계정을 삭제하세요.",
  onboardingRequired: "계정 설정을 완료하세요: {url}",
  apiUnreachable: "API에 연결할 수 없습니다({method} {path}): {detail}",
  apiRequestFailed: "API 요청에 실패했습니다({status} {method} {path}): {detail}",
  apiNonJsonBody: "API가 JSON이 아닌 응답을 반환했습니다({status} {method} {path})",
  apiErrorCode: "API 오류: {code}",
  customerFlagEnterpriseOnly: "--customer 플래그는 엔터프라이즈 계정에서만 사용할 수 있습니다.",
  customerNotAccessible:
    "고객 ID {customerGuid}에 해당하는 접근 가능한 고객이 없습니다. `cryptact ledger accessible`을 실행하여 고객 목록을 확인하세요.",
  multipleCustomerLedgers:
    "계정에서 여러 고객의 원장에 접근할 수 있습니다. 다음 고객 ID 중 하나를 --customer로 지정하세요:\n{customers}",
  selectCustomer:
    "엔터프라이즈 계정입니다. `cryptact customer select`를 실행하여 고객을 선택하세요.",
  customerNotFound: "이름이 “{name}”인 고객을 찾을 수 없습니다.",
  noLedger: "계정에서 원장을 찾을 수 없습니다.",
  noActiveClient: "조직에 활성 계약이 있는 고객이 없습니다.",
  multipleLedgers:
    "여러 원장이 발견되었습니다. 이 CLI는 원장이 1개인 개인 계정용입니다.\n{ledgers}",
  unknownLedgerOwner: "알 수 없음",
  enterpriseRequired: "이 명령에는 엔터프라이즈 계정이 필요합니다.",
  noOrganization: "계정에서 조직을 찾을 수 없습니다.",
  organizationCommandsUnavailable: "이 빌드에서는 조직 명령을 사용할 수 없습니다.",
  billingEnterprise: "결제는 조직 단위로 관리되므로 엔터프라이즈 계정에서는 사용할 수 없습니다.",
  ledgerProcessingTimeout: "원장 처리 완료 대기 시간이 초과되었습니다({minutes}분)",
  expectedBoolean: "true 또는 false를 지정하세요(입력값: {value})",
  expectedNumber: "숫자를 지정하세요(입력값: {value})",
  expectedJson: "JSON을 지정하세요(입력값: {value})",
  allWithCursor: "--all과 {flag}는 함께 지정할 수 없습니다. 둘 중 하나를 제거하세요",
  emptyList: "쉼표로 구분된 값을 1개 이상 지정하세요(빈 배열은 JSON의 []로 지정할 수 있습니다)",
  noConnectedExchanges:
    "이 원장에 API를 지원하는 거래소가 연결되어 있지 않습니다. `cryptact exchange key-add`로 키를 등록하거나 --exchanges를 지정하세요.",
  maxPagesInvalid: "--max-pages에는 양의 정수를 지정하세요(입력값: ''{value}'')",
  unknownFormat: "알 수 없는 --format ''{format}''입니다. 지정 가능한 값: table, json, csv"
} satisfies Messages<typeof en>;
