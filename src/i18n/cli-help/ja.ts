import type { Messages } from "../../lib/i18n";
import type { en } from "./en";

export const ja = {
  requiredMarker: "（必須）",
  authGroup: "ログイン、ログアウト、セッションの確認",
  referenceGroup: "列挙型フラグに指定できる値の一覧"
} satisfies Messages<typeof en>;
