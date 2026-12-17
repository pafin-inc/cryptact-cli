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
  serverUnreachable: "Impossible de joindre {url} : {detail}",
  responseInterrupted: "La réponse de {url} a été interrompue ({status}) : {detail}",
  responseInvalid: "La réponse de {url} n’est pas un JSON valide ({status})",
  fileNotFound: "Fichier introuvable : {path}",
  notAFile: "Ce n’est pas un fichier : {path}",
  fileUnreadable: "Impossible de lire {path} : {detail}",
  presignedUrlMissing: "Impossible d’obtenir l’URL présignée de téléversement.",
  fileUploadFailed: "Échec du téléversement du fichier ({status}) : {detail}",
  logoutRevocationFailed:
    "Les jetons locaux ont été supprimés, mais la révocation de la session côté serveur a échoué. Relancez la déconnexion pour révoquer la session côté serveur.",
  apiRequestFailed: "Échec de la requête API ({status} {method} {path}) : {detail}",
  apiResponseInterrupted:
    "La réponse de l’API a été interrompue ({status} {method} {path}) : {detail}",
  apiNonJsonBody: "L’API a renvoyé un corps non JSON ({status} {method} {path})",
  apiErrorCode: "Erreur API : {code}",
  invalidRequest:
    "L’API a rejeté la requête : une ou plusieurs valeurs ne sont pas valides ({code}, {status} {method} {path}).",
  apiErrorParams: "Détails : {params}",
  checkFlagsWith: "Vérifiez les options avec : {command}",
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
  expectedJsonArray: "Tableau JSON attendu, valeur reçue : {value}",
  expectedJsonObject: "Objet JSON attendu, valeur reçue : {value}",
  forExample: "p. ex. {example}",
  notOneOf: "{value} ne fait pas partie des valeurs acceptées : {values}.",
  notAValue:
    "{value} n’est pas une valeur valide (les {count} valeurs : cryptact reference show {ref}).",
  didYouMean: "Vouliez-vous dire {matches} ?",
  enumCheckSkipped:
    "Avertissement : {flag} : {message} Envoi quand même (CRYPTACT_CLI_SKIP_ENUM_CHECK=1).",
  allWithCursor: "--all ne peut pas être combiné avec {flag} : retirez l’une des deux options",
  emptyList:
    "Au moins un élément séparé par des virgules est attendu ; passez [] pour un tableau JSON vide",
  noConnectedExchanges:
    "Aucune plateforme d’échange dont l’API est prise en charge n’est connectée à ce registre. Ajoutez une clé avec `cryptact exchange key-add`, ou passez --exchanges.",
  missingRequiredOptions: "Options requises manquantes : {flags} (voir : {command})",
  maxPagesInvalid: "--max-pages attend un entier positif, valeur reçue : ''{value}''",
  unknownFormat: "--format ''{format}'' inconnu. Valeurs prises en charge : table, json, csv"
} satisfies Messages<typeof en>;
