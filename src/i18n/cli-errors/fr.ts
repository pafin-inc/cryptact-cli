import type { Messages } from "../../lib/i18n";
import type { en } from "./en";

export const fr = {
  notLoggedIn: "Non connecté. Exécutez d’abord `cryptact auth login`.",
  noIdToken: "Aucun id_token trouvé. Exécutez d’abord `cryptact auth login`.",
  malformedIdToken: "id_token mal formé. Exécutez `cryptact auth login` pour vous réauthentifier.",
  noUserIdentity: "Impossible de déterminer l’identité de l’utilisateur à partir du jeton.",
  sessionExpired:
    "La session a expiré et son actualisation a échoué. Exécutez `cryptact auth login` pour vous réauthentifier.",
  tokenExchangeFailed: "Échec de l’échange du jeton ({status}) : {detail}",
  tokenRefreshFailed: "Échec de l’actualisation du jeton ({status}) : {detail}",
  tokenRevocationFailed: "Échec de la révocation du jeton ({status}) : {detail}",
  consentRevocationFailed: "Échec de la révocation du consentement ({status}) : {detail}",
  deviceCodeRequestFailed: "Échec de la demande du code d’appareil ({status}) : {detail}",
  authorizationDenied: "L’autorisation a été refusée par l’utilisateur.",
  deviceCodeExpired: "Le code d’appareil a expiré avant la fin de l’autorisation.",
  deviceCodePollingFailed: "Erreur inattendue lors de l’interrogation du code d’appareil : {error}",
  legalConsentRequired:
    "Consentement requis : ce compte doit accepter les Conditions d’utilisation et la Politique de confidentialité mises à jour avant de pouvoir utiliser l’API. Ouvrez l’application web cryptact, acceptez-les dans la fenêtre de bienvenue, puis réessayez.",
  reauthRequired:
    "Nouvelle authentification requise : la suppression de votre propre compte doit être confirmée dans le navigateur. Connectez-vous à l’application web cryptact, ouvrez les paramètres du compte et supprimez-y votre compte.",
  onboardingRequired: "Terminez la configuration de votre compte : {url}",
  apiUnreachable: "Impossible de joindre l’API ({method} {path}) : {detail}",
  apiRequestFailed: "Échec de la requête API ({status} {method} {path}) : {detail}",
  apiNonJsonBody: "L’API a renvoyé un corps non JSON ({status} {method} {path})",
  apiErrorCode: "Erreur API : {code}",
  customerFlagEnterpriseOnly:
    "L’option --customer est disponible uniquement pour les comptes entreprise.",
  customerNotAccessible:
    "Aucun client accessible avec l’ID client {customerGuid}. Exécutez `cryptact ledger accessible` pour lister vos clients.",
  multipleCustomerLedgers:
    "Votre compte a accès aux registres de plusieurs clients. Passez --customer avec l’un de ces ID client pour choisir :\n{customers}",
  selectCustomer:
    "Compte entreprise détecté. Exécutez `cryptact customer select` pour choisir un client.",
  customerNotFound: "Aucun client trouvé avec le nom « {name} ».",
  noLedger: "Aucun registre trouvé pour votre compte.",
  noActiveClient: "Votre organisation n’a aucun client avec un contrat actif.",
  multipleLedgers:
    "Plusieurs registres trouvés. Ce CLI est destiné aux comptes personnels avec un seul registre.\n{ledgers}",
  unknownLedgerOwner: "inconnu",
  enterpriseRequired: "Cette commande nécessite un compte entreprise.",
  noOrganization: "Aucune organisation trouvée pour votre compte.",
  organizationCommandsUnavailable:
    "Les commandes d’organisation ne sont pas disponibles dans cette version.",
  billingEnterprise:
    "La facturation est gérée au niveau de l’organisation et n’est pas disponible pour les comptes entreprise.",
  ledgerProcessingTimeout:
    "Délai dépassé en attendant la fin du traitement du registre ({minutes} minutes)",
  expectedBoolean: "true ou false attendu, valeur reçue : {value}",
  expectedNumber: "Nombre attendu, valeur reçue : {value}",
  expectedJson: "JSON attendu, valeur reçue : {value}",
  allWithCursor: "--all ne peut pas être combiné avec {flag} : retirez l’une des deux options",
  emptyList:
    "Au moins un élément séparé par des virgules est attendu ; passez [] pour un tableau JSON vide",
  noConnectedExchanges:
    "Aucune plateforme d’échange dont l’API est prise en charge n’est connectée à ce registre. Ajoutez une clé avec `cryptact exchange key-add`, ou passez --exchanges.",
  maxPagesInvalid: "--max-pages attend un entier positif, valeur reçue : ''{value}''",
  unknownFormat: "--format ''{format}'' inconnu. Valeurs prises en charge : table, json, csv"
} satisfies Messages<typeof en>;
