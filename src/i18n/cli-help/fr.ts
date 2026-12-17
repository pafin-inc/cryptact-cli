import type { Messages } from "../../lib/i18n";
import type { en } from "./en";

export const fr = {
  requiredMarker: "(obligatoire)",
  authGroup: "Se connecter, se déconnecter et vérifier la session",
  referenceGroup: "Listes des valeurs acceptées par les options à choix fixes"
} satisfies Messages<typeof en>;
