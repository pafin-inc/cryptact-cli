import type { Command } from "commander";
import type { CommandDef } from "../cli-spec";
import { dispatch } from "./dispatcher";
import { CliError, exitCodeForError } from "./errors";
import { formatResponse, nameResponseEnums } from "./format-response";
import { error, getOutputFormat, isJsonMode, printErrorJson } from "./output";
import { getHook, type HookContext } from "./runtime-hooks";

/**
 * Default handler pipeline: call → extract → print.
 * Each phase is overridable via the runtime hook registry in `runtime-hooks.ts`.
 */
export async function runCommand(ctx: HookContext): Promise<void> {
  const hook = getHook(ctx.cmdDef);

  try {
    if (hook?.handler) {
      await hook.handler(ctx);
      return;
    }

    const raw = hook?.call ? await hook.call(ctx, ctx.flags) : await dispatch(ctx);
    printResult(raw, ctx);
  } catch (err) {
    reportError(err, ctx.cmd);
  }
}

/** The extract → print phases, shared with the `--all` page walker. */
export function printResult(raw: unknown, ctx: HookContext): void {
  const hook = getHook(ctx.cmdDef);
  const extracted = hook?.extract ? hook.extract(raw, ctx) : raw;
  // Names read better in a table; JSON and CSV keep the codes the API sent.
  const enumNames = ctx.cmdDef.responseEnumNames;
  const shown =
    enumNames && getOutputFormat(ctx.cmd) === "table"
      ? nameResponseEnums(extracted, enumNames)
      : extracted;
  if (hook?.print) {
    hook.print(shown, ctx);
  } else {
    formatResponse(shown, ctx.cmd);
  }
}

/** Print a command failure (JSON-aware) and set the exit code it maps to. */
export function reportError(err: unknown, cmd: Command): void {
  if (err instanceof CliError && isJsonMode(cmd)) {
    printErrorJson(err);
  } else {
    error(err instanceof Error ? err.message : String(err));
    // Typed CLI errors carry a user-facing message; a stack only helps for bugs.
    if (!(err instanceof CliError) && err instanceof Error && err.stack) {
      process.stderr.write(`${err.stack}\n`);
    }
  }
  // Not process.exit: that truncates piped output past the 64KiB buffer.
  process.exitCode = exitCodeForError(err);
}

/** Walk up the Commander parent chain looking for an option value. */
export function lookupParentOption(cmd: Command, name: string): string | undefined {
  let current: Command | null = cmd;
  while (current) {
    const val = current.opts()[name];
    if (val !== undefined) return val as string;
    current = current.parent;
  }
  return undefined;
}

export type { CommandDef };
