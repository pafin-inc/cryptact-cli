/**
 * Pure option-parsing helpers for route-backed commands.
 *
 * Extracted from `index.ts` (which has import-time side effects) so the three
 * subtle behaviours can be unit-tested in isolation:
 *   - the nullable `"null"` sentinel (JSON `null` vs the literal string),
 *   - `parseOptionValue` failures surfacing as `UsageError` (exit 4) naming the
 *     offending flag,
 *   - the `--execute` gate on destructive commands,
 *   - comma-separated lists on array flags and opt-in case-insensitive enum values.
 */
import { enumRegistry, type OptionDef } from "../cli-spec";
import { errors } from "../i18n/cli-errors";
import { UsageError } from "./errors";
import { t } from "./i18n";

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
}

/**
 * Parse raw Commander option values into typed flag/local maps.
 *
 * A nullable flag given the literal `"null"` becomes JSON `null` (the sentinel);
 * a `csv` flag whose value isn't JSON (`[…]`, `null`, …) is a comma-separated list;
 * every other value goes through `parseOptionValue`, whose failures are
 * re-thrown as `UsageError` (exit 4) naming the flag. On a `caseInsensitive`
 * flag, an enum value in the wrong case is normalized to the enum's spelling.
 */
export function parseFlags(
  options: readonly OptionDef[],
  rawOptions: Record<string, unknown>
): ParsedFlags {
  const flags: Record<string, unknown> = {};
  const locals: Record<string, unknown> = {};
  for (const opt of options) {
    // Commander keeps dots in attribute names: "--transaction.uuid" is stored
    // under "transaction.uuid" (camelCased per dash-segment only).
    const raw = rawOptions[optionKeyFromFlag(opt.flag)];
    if (raw === undefined) continue;
    let parsed: unknown;
    if (opt.nullable && raw === "null") {
      parsed = null;
    } else {
      try {
        parsed =
          opt.csv && typeof raw === "string" && !looksLikeJson(raw)
            ? parseCsvList(raw, opt.csvItemKey)
            : parseOptionValue(raw, opt.type);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        throw new UsageError(`${opt.flag}: ${msg}`);
      }
      if (opt.caseInsensitive) parsed = canonicalEnumValue(parsed, opt.enumRef);
    }
    if (opt.local) locals[opt.key] = parsed;
    else flags[opt.key] = parsed;
  }
  return { flags, locals };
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
 * Whether a destructive command must refuse to run: it is marked destructive,
 * the user did not pass `--execute`, and the `CRYPTACT_CLI_NO_CONFIRM=1` bypass
 * is not set.
 */
export function shouldRefuseDestructive(
  cmdDef: { destructive?: boolean },
  rawOptions: Record<string, unknown>,
  env: NodeJS.ProcessEnv = process.env
): boolean {
  return (
    cmdDef.destructive === true &&
    rawOptions.execute !== true &&
    env.CRYPTACT_CLI_NO_CONFIRM !== "1"
  );
}
