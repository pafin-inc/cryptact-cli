import type { Messages } from "../../lib/i18n";
import type { en } from "./en";

export const ko = {
  requiredMarker: "(필수)",
  authGroup: "로그인, 로그아웃 및 세션 확인",
  referenceGroup: "열거형 플래그에 지정할 수 있는 값 목록"
} satisfies Messages<typeof en>;
