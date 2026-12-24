/**
 * Pure option-parsing helpers for route-backed commands.
 *
 * Extracted from `index.ts` (which has import-time side effects) so the three
 * subtle behaviours can be unit-tested in isolation:
 *   - the nullable `"null"` sentinel (JSON `null` vs the literal string),
 *   - `parseOptionValue` failures surfacing as `UsageError` (exit 4) naming the
 *     offending flag,
 *   - the `--execute` gate on destructive commands,
 *   - comma-separated lists on array flags and opt-in case-insensitive enum values,
 *   - enum values and JSON shapes checked locally, before any auth or network.
 */
import { enumRegistry, type OptionDef } from "../cli-spec";
import { errors } from "../i18n/cli-errors";
import { type CliWarning, UsageError } from "./errors";
import { t } from "./i18n";
import { closestMatches } from "./suggest";

export function parseOptionValue(
  raw: unknown,
  type: "string" | "number" | "boolean" | "json"
): unknown {
  if (raw === undefined) return undefined;
  switch (type) {
    case "boolean":
      // `true` = bare presence flag (CLI-only extraOptions like `--wait`);
      // schema-derived booleans take an explicit value so `false` is sendable.
      if (raw === true || raw === "true") return true;
      if (raw === "false") return false;
      throw new Error(t(errors, "expectedBoolean", { value: JSON.stringify(raw) }));
    case "number": {
      if (typeof raw === "number") return raw;
      // Number("") / Number("  ") === 0 and Number("1e999") === Infinity
      // (which JSON-serializes as null) — reject both, not just NaN.
      const trimmed = String(raw).trim();
      const n = Number(trimmed);
      if (trimmed === "" || !Number.isFinite(n)) {
        throw new Error(t(errors, "expectedNumber", { value: JSON.stringify(raw) }));
      }
      return n;
    }
    case "json":
      if (typeof raw !== "string") return raw;
      try {
        return JSON.parse(raw);
      } catch {
        throw new Error(t(errors, "expectedJson", { value: JSON.stringify(raw) }));
      }
    default:
      return raw;
  }
}

/**
 * A `csv` flag value that doesn't open a JSON array: `BTC, ETH` → `["BTC","ETH"]`,
 * or with an item key `binance,kraken` → `[{ exchange: "binance" }, { exchange: "kraken" }]`.
 */
function parseCsvList(raw: string, itemKey?: string): unknown[] {
  const items = raw
    .split(",")
    .map(item => item.trim())
    .filter(item => item !== "");
  if (items.length === 0) throw new Error(t(errors, "emptyList"));
  return itemKey ? items.map(item => ({ [itemKey]: item })) : items;
}

/**
 * Text that opens a JSON array, object or string (or a single-quoted pseudo-JSON string),
 * or is the JSON token `null`: never read as a comma-separated list, so `null` still
 * leaves the flag unset and the rest fails as invalid JSON instead.
 */
function looksLikeJson(raw: string): boolean {
  return /^\s*(?:[[{"']|null\s*$)/.test(raw);
}

/** The enum's own spelling of a value given in another case (`jpy` → `JPY`); else the value as given. */
function canonicalEnumValue(value: unknown, enumRef: string | undefined): unknown {
  const values = enumRef ? enumRegistry[enumRef] : undefined;
  if (typeof value !== "string" || !values || values.includes(value)) return value;
  const matches = values.filter(
    v => typeof v === "string" && v.toLowerCase() === value.toLowerCase()
  );
  return matches.length === 1 ? matches[0] : value;
}

/** Enums up to this size list every value in the rejection; longer ones point at `reference show`. */
const INLINE_VALUES_MAX = 15;

/** The message and context for an invalid enum value; `undefined` when it is accepted. */
function enumRejection(value: unknown, ref: string | undefined) {
  const values = ref ? enumRegistry[ref] : undefined;
  if (!ref || !values || value === null || value === undefined) return undefined;
  if (values.includes(value as string | number)) return undefined;
  const shown = JSON.stringify(value);
  const message =
    values.length <= INLINE_VALUES_MAX
      ? t(errors, "notOneOf", { value: shown, values: values.map(String).join(", ") })
      : t(errors, "notAValue", { value: shown, count: values.length, ref });
  const matches =
    typeof value === "string"
      ? closestMatches(
          value,
          values.filter((v): v is string => typeof v === "string")
        )
      : [];
  return {
    message:
      matches.length > 0
        ? `${message} ${t(errors, "didYouMean", { matches: matches.join(", ") })}`
        : message,
    detail: { value, expected: values, suggestions: matches }
  };
}

/** Why a JSON flag's value has the wrong top-level shape (array vs object); else `undefined`. */
function jsonShapeRejection(parsed: unknown, raw: unknown, opt: OptionDef): string | undefined {
  // `null` is left to the API: some array/object fields are nullable.
  if (!opt.jsonShape || parsed === null) return undefined;
  const isArray = Array.isArray(parsed);
  const isObject = typeof parsed === "object" && !isArray;
  if (opt.jsonShape === "array" ? isArray : isObject) return undefined;
  const value = JSON.stringify(raw);
  const message = t(
    errors,
    opt.jsonShape === "array" ? "expectedJsonArray" : "expectedJsonObject",
    {
      value
    }
  );
  return opt.example
    ? `${message} (${t(errors, "forExample", { example: opt.example })})`
    : message;
}

export function optionKeyFromFlag(flag: string): string {
  const m = flag.match(/--(\S+?)(?:\s+<[^>]+>)?(?:\s|$)/);
  if (!m) throw new Error(`Cannot parse flag: ${flag}`);
  let name = m[1];
  if (name.startsWith("no-")) name = name.slice(3);
  // Commander camelCases each dash-segment but keeps dots, so "--filter.client-type"
  // is stored under "filter.clientType". The regex never crosses a dot, so dotted
  // paths survive without splitting on them.
  return name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
}

export interface ParsedFlags {
  /** Values sent to the API, keyed by dot-path field key. */
  flags: Record<string, unknown>;
  /** CLI-only values surfaced to runtime hooks, never sent to the API. */
  locals: Record<string, unknown>;
  /** Enum rejections downgraded by `CRYPTACT_CLI_SKIP_ENUM_CHECK=1`; the caller prints them. */
  warnings: CliWarning[];
}

/**
 * Parse raw Commander option values into typed flag/local maps.
 *
 * A nullable flag given the literal `"null"` becomes JSON `null` (the sentinel);
 * a `csv` flag whose value isn't JSON (`[…]`, `null`, …) is a comma-separated list;
 * every other value goes through `parseOptionValue`, whose failures are
 * re-thrown as `UsageError` (exit 4) naming the flag. On a `caseInsensitive`
 * flag, an enum value in the wrong case is normalized to the enum's spelling;
 * a value outside the enum, or JSON of the wrong shape, is a `UsageError` too.
 * `CRYPTACT_CLI_SKIP_ENUM_CHECK=1` turns the enum rejection into a returned
 * warning, for a value the API accepts before this CLI knows it.
 */
export function parseFlags(
  options: readonly OptionDef[],
  rawOptions: Record<string, unknown>,
  env: NodeJS.ProcessEnv = process.env
): ParsedFlags {
  const flags: Record<string, unknown> = {};
  const locals: Record<string, unknown> = {};
  const warnings: CliWarning[] = [];
  for (const opt of options) {
    // Commander keeps dots in attribute names: "--transaction.uuid" is stored
    // under "transaction.uuid" (camelCased per dash-segment only).
    const raw = rawOptions[optionKeyFromFlag(opt.flag)];
    if (raw === undefined) continue;
    const flag = opt.flag.split(" ")[0];
    let parsed: unknown;
    if (opt.nullable && raw === "null") {
      parsed = null;
    } else {
      const csv = opt.csv && typeof raw === "string" && !looksLikeJson(raw);
      try {
        parsed = csv ? parseCsvList(raw, opt.csvItemKey) : parseOptionValue(raw, opt.type);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        throw new UsageError(`${opt.flag}: ${msg}`, "invalid-option-value", {
          flag,
          value: raw,
          expected: csv ? "non-empty-list" : opt.type
        });
      }
      const shapeError = jsonShapeRejection(parsed, raw, opt);
      if (shapeError) {
        throw new UsageError(`${opt.flag}: ${shapeError}`, "invalid-json-shape", {
          flag,
          value: parsed,
          expected: opt.jsonShape,
          example: opt.example
        });
      }
      if (opt.caseInsensitive) parsed = canonicalEnumValue(parsed, opt.enumRef);
      const rejections = [enumRejection(parsed, opt.enumRef)];
      // A string-array flag's single item enum (`--chains ETHEREUM,BASE`).
      const itemEnum = opt.csv && !opt.csvItemKey ? opt.nestedEnumRefs : undefined;
      if (Array.isArray(parsed) && itemEnum?.length === 1) {
        rejections.push(...parsed.map(item => enumRejection(item, itemEnum[0])));
      }
      for (const rejection of rejections) {
        if (rejection === undefined) continue;
        const { message, detail } = rejection;
        if (env.CRYPTACT_CLI_SKIP_ENUM_CHECK !== "1") {
          throw new UsageError(`${opt.flag}: ${message}`, "invalid-enum-value", {
            flag,
            ...detail
          });
        }
        warnings.push({
          message: t(errors, "enumCheckSkipped", { flag: opt.flag, message }),
          code: "enum-check-skipped",
          detail: { flag, ...detail }
        });
      }
    }
    if (opt.local) locals[opt.key] = parsed;
    else flags[opt.key] = parsed;
  }
  return { flags, locals, warnings };
}

/** Long names of the required flags left out (`--endpoints`), in declaration order. */
export function missingRequiredFlags(
  options: readonly { flag: string; required?: boolean }[],
  rawOptions: Record<string, unknown>
): string[] {
  return options
    .filter(opt => opt.required && rawOptions[optionKeyFromFlag(opt.flag)] === undefined)
    .map(opt => opt.flag.split(" ")[0]);
}

/** Cursor filters that `--all` cannot walk: a cursor request gets no `total`. */
const CURSOR_FLAGS = [
  { parent: "filter", field: "beforeFileId", flag: "--filter.before-file-id" }
] as const;

/**
 * The cursor flag set alongside `--all`, as the user passed it: the dot-path flag,
 * or `--filter (beforeFileId)` for a cursor inside the parent's JSON flag.
 * `--all` walks offsets until `total`, so with a cursor it would stop after one page.
 */
export function cursorFlagBlockingAll(flags: Record<string, unknown>): string | undefined {
  for (const { parent, field, flag } of CURSOR_FLAGS) {
    if (flags[`${parent}.${field}`] !== undefined) return flag;
    const json = flags[parent];
    if (typeof json === "object" && json !== null && field in json) {
      return `--${parent} (${field})`;
    }
  }
  return undefined;
}

/**
 * Whether a destructive command must refuse to run: it is marked destructive, or
 * each of its `destructiveWhenNull` flags is null or omitted in the parsed
 * `flags`; the user did not pass `--execute`; and the `CRYPTACT_CLI_NO_CONFIRM=1`
 * bypass is not set.
 */
export function shouldRefuseDestructive(
  cmdDef: { destructive?: boolean; destructiveWhenNull?: string[] },
  rawOptions: Record<string, unknown>,
  flags: Record<string, unknown>,
  env: NodeJS.ProcessEnv = process.env
): boolean {
  const destructive =
    cmdDef.destructive === true ||
    (cmdDef.destructiveWhenNull?.every(key => flags[key] === null || flags[key] === undefined) ??
      false);
  return destructive && rawOptions.execute !== true && env.CRYPTACT_CLI_NO_CONFIRM !== "1";
}
