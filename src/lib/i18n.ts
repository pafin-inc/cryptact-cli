/**
 * Self-contained locale support: `@cryptact/i18n` is not published, so the OSS
 * build cannot import it at runtime. `test/lib/i18n.test.ts` keeps `CLI_LOCALES`
 * in sync with its `LOCALES`.
 */
export const CLI_LOCALES = ["en", "ja", "fr", "ko"] as const;

type CliLocale = (typeof CLI_LOCALES)[number];

const FALLBACK_LOCALE: CliLocale = "en";

/** Unreleased (GRID-7244): resolved only with `CRYPTACT_PREVIEW_LOCALES=1`. */
const PREVIEW_LOCALES: readonly CliLocale[] = ["fr", "ko"];

type SourceMessages = { readonly [key: string]: string };

/** Same keys as the source catalog; a missing or extra key fails tsc. */
export type Messages<S extends SourceMessages> = { readonly [K in keyof S]: string };

type Catalog<S extends SourceMessages> = { readonly en: S } & {
  readonly [L in Exclude<CliLocale, "en">]: Messages<NoInfer<S>>;
};

/** Groups the per-locale files of one namespace; fails tsc when a locale from `CLI_LOCALES` is missing. */
export const defineCatalog = <S extends SourceMessages>(catalog: Catalog<S>): Catalog<S> => catalog;

function isCliLocale(value: unknown): value is CliLocale {
  return (CLI_LOCALES as readonly unknown[]).includes(value);
}

/** Supported locale for a BCP 47 or POSIX tag (`ja-JP`, `ja_JP.UTF-8`), or `undefined`. */
export function matchLocale(
  tag: string | null | undefined,
  previewLocales = true
): CliLocale | undefined {
  const language = tag?.toLowerCase().split(/[-_.@]/)[0];
  if (!isCliLocale(language)) return undefined;
  return previewLocales || !PREVIEW_LOCALES.includes(language) ? language : undefined;
}

/**
 * `CRYPTACT_LANG` > POSIX (`LC_ALL` > `LC_MESSAGES` > `LANG`, first non-empty wins) > `en`.
 * The id_token carries no language claim (pafin.co consent only sets `email`).
 */
export function resolveLocale(env: NodeJS.ProcessEnv = process.env): CliLocale {
  const posix = env.LC_ALL || env.LC_MESSAGES || env.LANG;
  const preview = env.CRYPTACT_PREVIEW_LOCALES === "1";
  return matchLocale(env.CRYPTACT_LANG, preview) ?? matchLocale(posix, preview) ?? FALLBACK_LOCALE;
}

type MessageArgs = Record<string, string | number>;

/**
 * Formats the ICU subset used by CLI catalogs: `{arg}` substitution and `''` as a literal
 * apostrophe. No plural/select/number formatting.
 */
export function formatMessage(template: string, args: MessageArgs = {}): string {
  return template.replace(/''|\{(\w+)\}/g, (match, name: string | undefined) => {
    if (name === undefined) return "'";
    return name in args ? String(args[name]) : match;
  });
}

/** Message `key` of `catalog` in the locale resolved from the environment. */
export function t<S extends SourceMessages>(
  catalog: Catalog<S>,
  key: keyof S & string,
  args?: MessageArgs
): string {
  return formatMessage(catalog[resolveLocale()][key], args);
}
