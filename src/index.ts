#!/usr/bin/env node
/**
 * Route-driven CLI entry point.
 *
 * Reads the auto-derived spec from `./cli-spec.ts`, wires every command into
 * Commander, and delegates execution to the default handler pipeline
 * (dispatch → format), with per-command overrides baked into the spec.
 *
 * A small set of non-route commands (auth login/logout/status, exchange
 * file-upload) are registered as "extras" below — they either are not backed
 * by a single route or need logic the generic dispatcher can't provide.
 */
import { Command } from "commander";
import { type CommandDef, spec } from "./cli-spec";
import { extraCommands } from "./extras";
import { errors } from "./i18n/cli-errors";
import { help } from "./i18n/cli-help";
import { type CompletionShell, generateCompletion } from "./lib/completions";
import { version } from "./lib/config";
import {
  commandPath,
  lookupParentOption,
  printResult,
  reportError,
  runCommand
} from "./lib/default-handler";
import { dispatch } from "./lib/dispatcher";
import { CliError, ExitCode, UsageError } from "./lib/errors";
import type { ExtraCommand } from "./lib/extras-types";
import { extraGroupDescription, GLOBAL_OPTIONS } from "./lib/help-text";
import { t } from "./lib/i18n";
import {
  cursorFlagBlockingAll,
  missingRequiredFlags,
  parseFlags,
  shouldRefuseDestructive
} from "./lib/option-parsing";
import {
  error,
  flushHeldWarnings,
  getOutputFormat,
  isJsonMode,
  printErrorJson,
  reportWarnings
} from "./lib/output";
import { assertOnboarded } from "./lib/resolve-enterprise";
import { resolveLedgerId } from "./lib/resolve-ledger";
import { startUpdateCheck, waitForUpdateNotice } from "./lib/update-checker";

// A downstream consumer closing the pipe early (`cryptact … | head`) raises EPIPE
// on the next write: a normal end of output. Exit with the code the run already
// decided, so a failed command piped into `head` doesn't report success.
for (const stream of [process.stdout, process.stderr]) {
  stream.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EPIPE")
      process.exit(process.exitCode === undefined ? 0 : Number(process.exitCode));
    throw err;
  });
}

// ---------------------------------------------------------------------------
// Route-backed commands
// ---------------------------------------------------------------------------

/**
 * Walk every page of a paged route (`pagedRequestSchema` on the request, which
 * puts user filters under `filter` and the cursor under `offset` at the top level).
 * Aggregates `results`, keeps the final `total`, and hands the combined payload
 * to the override pipeline just like a single call.
 */
async function dispatchAllPages(ctx: {
  cmdDef: CommandDef;
  args: Record<string, string>;
  flags: Record<string, unknown>;
  ledgerId?: string;
  cmd: Command;
  maxPages?: number;
}): Promise<void> {
  interface PagedResponse {
    results: unknown[];
    total: number;
  }
  const combined: unknown[] = [];
  const startOffset = typeof ctx.flags.offset === "number" ? ctx.flags.offset : 0;
  let offset = startOffset;
  let total = 0;
  let pages = 0;
  let pageLen = 0;
  let lastPage: Record<string, unknown> = {};

  do {
    const flagsWithOffset = { ...ctx.flags, offset };
    const page = (await dispatch({ ...ctx, flags: flagsWithOffset })) as PagedResponse;
    lastPage = page as unknown as Record<string, unknown>;
    const results = page.results ?? [];
    pageLen = results.length;
    combined.push(...results);
    total = page.total ?? startOffset + combined.length;
    offset = startOffset + combined.length;
    pages += 1;
    if (ctx.maxPages !== undefined && pages >= ctx.maxPages) break;
  } while (startOffset + combined.length < total && pageLen > 0);

  // Keep the response envelope (`success`, echoed `filter`, …) so `--all --json`
  // has the same shape as a single page; only the paged fields are replaced.
  const aggregated = { ...lastPage, results: combined, total, offset: startOffset };

  printResult(aggregated, ctx);
}

/**
 * Declare flags on `c`. Required flags are marked in help but checked by
 * `assertRequiredFlags`, not Commander's `requiredOption`, so one run names
 * every missing flag instead of the first.
 */
function addFlags(
  c: Command,
  options: readonly { flag: string; description: string; required?: boolean }[]
): void {
  for (const opt of options) {
    c.option(
      opt.flag,
      opt.required ? `${t(help, "requiredMarker")} ${opt.description}` : opt.description
    );
  }
}

function assertRequiredFlags(
  options: readonly { flag: string; required?: boolean }[],
  rawOptions: Record<string, unknown>,
  cmd: Command
): void {
  const missing = missingRequiredFlags(options, rawOptions);
  if (missing.length === 0) return;
  throw new UsageError(
    t(errors, "missingRequiredOptions", {
      flags: missing.join(", "),
      command: `${commandPath(cmd)} --help`
    }),
    "missing-required-flags",
    { flags: missing }
  );
}

/**
 * Called once a command's input passed local validation, so a rejected flag never
 * waits on npm. Skipped in JSON mode: the notice is prose and would follow a JSON
 * error envelope on stderr.
 */
function startUpdateCheckFor(cmd: Command): void {
  if (!isJsonMode(cmd)) startUpdateCheck();
}

function registerRouteCommand(parent: Command, cmdDef: CommandDef): void {
  const c = new Command(cmdDef.name).description(cmdDef.description);
  for (const alias of cmdDef.aliases ?? []) c.alias(alias);

  for (const arg of cmdDef.arguments ?? []) {
    const expr = arg.required !== false ? `<${arg.name}>` : `[${arg.name}]`;
    c.argument(expr, arg.description);
  }

  addFlags(c, cmdDef.options ?? []);

  // Paged routes get `--all` to auto-walk the offset-based pagination
  if (cmdDef.paged) {
    c.option("--all", "Fetch every page and return the combined result set");
    c.option("--max-pages <n>", "Cap the number of pages fetched with --all");
  }

  // Destructive commands refuse to run without an explicit go-ahead
  if (cmdDef.destructive || cmdDef.destructiveWhenNull) {
    c.option("--execute", "Actually perform this destructive operation (default: refuse)");
  }

  // Body/path keys use the original `:param` name even when the CLI-facing
  // argument was renamed via override (e.g. `action` for `:excludeOrUnexclude`).
  const argNames = (cmdDef.arguments ?? []).map(a => a.paramName ?? a.name);
  const options = cmdDef.options ?? [];
  const needsLedger = cmdDef.needsLedger === true;
  const paged = cmdDef.paged === true;

  c.action(async (...actionArgs: unknown[]) => {
    const args: Record<string, string> = {};
    for (let i = 0; i < argNames.length; i++) {
      args[argNames[i]] = actionArgs[i] as string;
    }
    const rawOptions = (actionArgs[argNames.length] as Record<string, unknown>) ?? {};
    const cmdRef = actionArgs[argNames.length + 1] as Command;

    // Local rejections go through reportError too, so `--json` gets a JSON error.
    try {
      assertRequiredFlags(options, rawOptions, cmdRef);
      const { flags, locals, warnings } = parseFlags(options, rawOptions);
      reportWarnings(warnings, cmdRef);

      if (shouldRefuseDestructive(cmdDef, rawOptions, flags)) {
        throw new UsageError(
          `Refusing to run destructive command '${cmdDef.name}' without --execute.\n` +
            `Re-run with --execute to proceed, or set CRYPTACT_CLI_NO_CONFIRM=1 to disable this guard.`,
          "execution-confirmation-required",
          { flag: "--execute", command: commandPath(cmdRef) }
        );
      }

      const allPages = paged && rawOptions.all === true;
      const cursorFlag = allPages ? cursorFlagBlockingAll(flags) : undefined;
      if (cursorFlag) {
        throw new UsageError(t(errors, "allWithCursor", { flag: cursorFlag }), "all-with-cursor", {
          flag: cursorFlag
        });
      }
      let maxPages: number | undefined;
      if (allPages && rawOptions.maxPages !== undefined) {
        maxPages = Number(rawOptions.maxPages);
        if (!Number.isInteger(maxPages) || maxPages < 1) {
          throw new UsageError(
            t(errors, "maxPagesInvalid", { value: String(rawOptions.maxPages) }),
            "invalid-max-pages",
            { flag: "--max-pages", value: rawOptions.maxPages, expected: "positive-integer" }
          );
        }
      }

      startUpdateCheckFor(cmdRef);
      await assertOnboarded();

      const ledgerId = needsLedger
        ? await resolveLedgerId(lookupParentOption(cmdRef, "customer"))
        : undefined;

      if (allPages) {
        await dispatchAllPages({ cmdDef, args, flags, ledgerId, cmd: cmdRef, maxPages });
        return;
      }

      await runCommand({ cmdDef, args, flags, locals, ledgerId, cmd: cmdRef });
    } catch (err) {
      reportError(err, cmdRef);
    }
  });

  parent.addCommand(c);
}

// ---------------------------------------------------------------------------
// Extra (non-route-backed) commands — the array lives in `./extras`.
// ---------------------------------------------------------------------------

function registerExtraCommand(parent: Command, cmdDef: ExtraCommand): void {
  const c = new Command(cmdDef.name).description(cmdDef.description);
  for (const arg of cmdDef.arguments ?? []) {
    const expr = arg.required !== false ? `<${arg.name}>` : `[${arg.name}]`;
    c.argument(expr, arg.description);
  }
  addFlags(c, cmdDef.options ?? []);

  const argNames = (cmdDef.arguments ?? []).map(a => a.name);
  const hasOptions = (cmdDef.options?.length ?? 0) > 0;

  c.action(async (...actionArgs: unknown[]) => {
    const cmdRef = actionArgs[argNames.length + 1] as Command;
    try {
      const args: Record<string, unknown> = {};
      for (let i = 0; i < argNames.length; i++) args[argNames[i]] = actionArgs[i];
      const options = hasOptions ? (actionArgs[argNames.length] as Record<string, unknown>) : {};
      assertRequiredFlags(cmdDef.options ?? [], options, cmdRef);
      startUpdateCheckFor(cmdRef);
      if (cmdDef.requiresOnboarding) await assertOnboarded();
      const ledgerId = cmdDef.needsLedger
        ? await resolveLedgerId(lookupParentOption(cmdRef, "customer"))
        : undefined;
      await cmdDef.handler({ options, args, cmd: cmdRef, ledgerId });
    } catch (err) {
      reportError(err, cmdRef);
    }
  });

  parent.addCommand(c);
}

// ---------------------------------------------------------------------------
// Wire it all up
// ---------------------------------------------------------------------------

const program = new Command();

program
  .name("cryptact")
  .description("cryptact CLI — manage your crypto tax data from the terminal")
  .version(version)
  .addHelpText(
    "after",
    `
Environment Variables:
  NO_COLOR=1                       Disable all colors (standard)
  CRYPTACT_NO_COLOR=1              Disable CLI colors
  CRYPTACT_LANG=en|ja              Message language
  CRYPTACT_CLI_NO_CONFIRM=1        Run destructive commands without --execute
  CRYPTACT_CLI_SKIP_ENUM_CHECK=1   Warn instead of failing on a value outside a flag's list
  CRYPTACT_UPDATE_CHECK_DISABLE=1  Skip the new-version check`
  )
  .exitOverride();
for (const opt of GLOBAL_OPTIONS) program.option(opt.flag, opt.description);

// Build a group→Command map so extras and route commands share groups
const groups = new Map<string, Command>();
function getGroup(name: string, description?: string): Command {
  let g = groups.get(name);
  if (!g) {
    g = program.command(name).description(description ?? `${name} commands`);
    groups.set(name, g);
  }
  return g;
}

for (const group of spec) {
  const g = getGroup(group.name, group.description ?? `${group.name} commands`);
  for (const alias of group.aliases ?? []) g.alias(alias);
  for (const cmd of group.commands) registerRouteCommand(g, cmd);
}

for (const extra of extraCommands) {
  registerExtraCommand(getGroup(extra.group, extraGroupDescription(extra.group)), extra);
}

// Shell completions — a top-level command so `cryptact completions <shell>`
// prints a script derived from the same spec the CLI is built from.
program
  .command("completions <shell>")
  .description("Print a shell completion script (bash, zsh, or fish)")
  .addHelpText(
    "after",
    `
Install:
  fish  cryptact completions fish > ~/.config/fish/completions/cryptact.fish
  bash  cryptact completions bash > ~/.local/share/bash-completion/completions/cryptact
  zsh   cryptact completions zsh  > "\${fpath[1]}/_cryptact"   # any dir on your $fpath

Re-run after upgrading the CLI to pick up newly added commands.`
  )
  .action((shell: string, _options, cmd: Command) => {
    const shells: CompletionShell[] = ["bash", "zsh", "fish"];
    if (!shells.includes(shell as CompletionShell)) {
      reportError(
        new UsageError(
          `Unknown shell '${shell}'. Supported: ${shells.join(", ")}`,
          "unknown-shell",
          {
            value: shell,
            expected: shells
          }
        ),
        cmd
      );
      return;
    }
    startUpdateCheckFor(cmd);
    process.stdout.write(generateCompletion(shell as CompletionShell));
  });

// Commander can reject input before the pre-action output format validation.
function wantsJson(cmd: Command): boolean {
  const { json, format } = cmd.optsWithGlobals();
  return json === true || format?.toLowerCase() === "json";
}

// exitOverride must be set on every command in the tree: subcommands added via
// addCommand(new Command()) don't inherit it from the root program, and without
// it Commander calls process.exit(1) itself, bypassing the typed-exit-code map.
// Same for the help setting that lists --json/--format/--customer under every
// subcommand's "Global Options".
function configureTree(cmd: Command): void {
  cmd.exitOverride();
  cmd.configureHelp({ showGlobalOptions: true });
  const commanderError = cmd.error.bind(cmd);
  cmd.error = (message, options) => {
    const commanderCode = options?.code?.startsWith("commander.")
      ? options.code.slice("commander.".length)
      : undefined;
    if (commanderCode && wantsJson(cmd)) {
      // `commander.missingArgument` -> `missing-argument`.
      const code = commanderCode.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`);
      if (code === "unknown-command" || code === "unknown-option") {
        // Commander includes its suggestions in the diagnostic, with no separate accessor.
        const match = message.match(
          /^error: unknown (?:command|option) '([\s\S]*)'(?:\n\(Did you mean (?:one of )?([^\n]+)\?\))?$/
        );
        throw new UsageError(message, code, {
          value: match?.[1],
          suggestions: match?.[2]?.split(", ") ?? []
        });
      }
      throw new UsageError(message, code);
    }
    return commanderError(message, options);
  };
  for (const sub of cmd.commands) configureTree(sub);
}
configureTree(program);

// Validate --format before any API call so a typo fails fast with BAD_PARAMS.
program.hook("preAction", (_thisCommand, actionCommand) => {
  getOutputFormat(actionCommand);
});

(async () => {
  let exitCode = 0;
  try {
    await program.parseAsync(process.argv);
    // Handlers can flag a non-zero outcome (e.g. `reprocess --wait` ending in
    // ERROR) via process.exitCode without aborting the update-notice flush.
    if (typeof process.exitCode === "number" && process.exitCode !== 0) {
      exitCode = process.exitCode;
    }
  } catch (err) {
    const e = err as Error & { exitCode?: number; code?: string };
    if (err instanceof CliError) {
      if (wantsJson(program)) {
        printErrorJson(err);
      } else {
        error(err.message);
      }
      exitCode = err.exitCode;
    } else if (typeof e.code === "string" && e.code.startsWith("commander.")) {
      // Commander already printed its own message; bad input maps to BAD_PARAMS,
      // help/version display keeps exit 0.
      exitCode = e.exitCode === 0 ? ExitCode.OK : ExitCode.BAD_PARAMS;
    } else {
      if (e instanceof Error && e.message) error(e.message);
      exitCode = e.exitCode ?? ExitCode.GENERAL;
    }
  }
  flushHeldWarnings();
  await waitForUpdateNotice();
  // stdout/stderr are async when piped; process.exit() would discard anything
  // still buffered past the 64KiB pipe buffer.
  await Promise.all([drain(process.stdout), drain(process.stderr)]);
  process.exit(exitCode);
})();

function drain(stream: NodeJS.WriteStream): Promise<void> {
  return new Promise(resolve => {
    if (stream.writableLength === 0) {
      resolve();
      return;
    }
    stream.write("", () => resolve());
  });
}
