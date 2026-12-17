import type { Messages } from "../../lib/i18n";
import type { en } from "./en";

export const ja = {
  notLoggedIn: "ログインしていません。先に `cryptact auth login` を実行してください。",
  noIdToken: "id_token が見つかりません。先に `cryptact auth login` を実行してください。",
  malformedIdToken:
    "id_token の形式が不正です。`cryptact auth login` を実行して再認証してください。",
  noUserIdentity: "トークンからユーザーを特定できませんでした。",
  sessionExpired:
    "セッションの有効期限が切れ、更新にも失敗しました。`cryptact auth login` を実行して再認証してください。",
  tokenExchangeFailed: "トークンの取得に失敗しました（{status}）: {detail}",
  tokenRefreshFailed: "トークンの更新に失敗しました（{status}）: {detail}",
  tokenRevocationFailed: "トークンの失効に失敗しました（{status}）: {detail}",
  consentRevocationFailed: "同意の取り消しに失敗しました（{status}）: {detail}",
  deviceCodeRequestFailed: "デバイスコードの取得に失敗しました（{status}）: {detail}",
  authorizationDenied: "ユーザーにより認可が拒否されました。",
  deviceCodeExpired: "認可が完了する前にデバイスコードの有効期限が切れました。",
  deviceCodePollingFailed: "デバイスコードのポーリング中に予期しないエラーが発生しました: {error}",
  legalConsentRequired:
    "規約への同意が必要です: API を利用するには、このアカウントで改定後の利用規約とプライバシーポリシーに同意する必要があります。cryptact の Web アプリを開き、ウェルカムダイアログで同意してから再度お試しください。",
  reauthRequired:
    "再認証が必要です: 自分のアカウントの削除はブラウザーで確認する必要があります。cryptact の Web アプリにサインインし、アカウント設定からアカウントを削除してください。",
  onboardingRequired: "アカウントの初期設定を完了してください: {url}",
  apiUnreachable: "API に接続できませんでした（{method} {path}）: {detail}",
  serverUnreachable: "{url} に接続できませんでした: {detail}",
  responseInterrupted: "{url} からのレスポンスが途中で切断されました（{status}）: {detail}",
  responseInvalid: "{url} からのレスポンスが有効な JSON ではありません（{status}）",
  fileNotFound: "ファイルが見つかりません: {path}",
  notAFile: "ファイルではありません: {path}",
  fileUnreadable: "{path} を読み込めませんでした: {detail}",
  presignedUrlMissing: "アップロード用の署名付き URL を取得できませんでした。",
  fileUploadFailed: "ファイルのアップロードに失敗しました（{status}）: {detail}",
  logoutRevocationFailed:
    "ローカルのトークンは削除しましたが、サーバー側のセッションの取り消しに失敗しました。もう一度ログアウトしてサーバー側のセッションを取り消してください。",
  apiRequestFailed: "API リクエストに失敗しました（{status} {method} {path}）: {detail}",
  apiResponseInterrupted:
    "API のレスポンスが途中で切断されました（{status} {method} {path}）: {detail}",
  apiNonJsonBody: "API から JSON 以外のレスポンスが返されました（{status} {method} {path}）",
  apiErrorCode: "API エラー: {code}",
  invalidRequest:
    "API がリクエストを受け付けませんでした。指定した値に誤りがあります（{code}, {status} {method} {path}）。",
  apiErrorParams: "詳細: {params}",
  checkFlagsWith: "指定できるフラグの確認: {command}",
  customerFlagEnterpriseOnly: "--customer フラグはエンタープライズアカウントでのみ利用できます。",
  customerNotAccessible:
    "顧客 ID {customerGuid} の顧客にはアクセスできません。`cryptact ledger accessible` で顧客の一覧を確認してください。",
  multipleCustomerLedgers:
    "このアカウントは複数の顧客の台帳にアクセスできます。--customer に以下の顧客 ID のいずれかを指定してください:\n{customers}",
  selectCustomer:
    "エンタープライズアカウントです。`cryptact customer select` を実行して顧客を選択してください。",
  customerNotFound: "名前が「{name}」の顧客が見つかりません。",
  noLedger: "アカウントに台帳が見つかりません。",
  noActiveClient: "組織に有効な契約中の顧客がいません。",
  multipleLedgers:
    "複数の台帳が見つかりました。この CLI は台帳が1つの個人アカウント向けです。\n{ledgers}",
  unknownLedgerOwner: "不明",
  enterpriseRequired: "このコマンドにはエンタープライズアカウントが必要です。",
  noOrganization: "アカウントに組織が見つかりません。",
  organizationCommandsUnavailable: "このビルドでは組織コマンドは利用できません。",
  billingEnterprise:
    "請求は組織単位で管理されているため、エンタープライズアカウントでは利用できません。",
  ledgerProcessingTimeout: "台帳の処理完了待ちがタイムアウトしました（{minutes}分）",
  expectedBoolean: "true または false を指定してください（指定値: {value}）",
  expectedNumber: "数値を指定してください（指定値: {value}）",
  expectedJson: "JSON を指定してください（指定値: {value}）",
  expectedJsonArray: "JSON 配列を指定してください（指定値: {value}）",
  expectedJsonObject: "JSON オブジェクトを指定してください（指定値: {value}）",
  forExample: "例: {example}",
  notOneOf: "{value} は指定できません。指定可能な値: {values}。",
  notAValue: "{value} は指定できません（全 {count} 件: cryptact reference show {ref}）。",
  didYouMean: "{matches} のことですか？",
  enumCheckSkipped:
    "警告: {flag}: {message} CRYPTACT_CLI_SKIP_ENUM_CHECK=1 のため、そのまま送信します。",
  emptyList: "カンマ区切りで1つ以上の値を指定してください（空の配列は JSON の [] で指定できます）",
  noConnectedExchanges:
    "この台帳には、API が利用可能な取引所が接続されていません。`cryptact exchange key-add` でキーを登録するか、--exchanges を指定してください。",
  missingRequiredOptions: "必須のオプションが指定されていません: {flags}（参照: {command}）",
  allWithCursor: "--all と {flag} は同時に指定できません。どちらか一方を外してください",
  maxPagesInvalid: "--max-pages には正の整数を指定してください（指定値: ''{value}''）",
  unknownFormat: "不明な --format ''{format}'' です。指定可能な値: table, json, csv"
} satisfies Messages<typeof en>;
