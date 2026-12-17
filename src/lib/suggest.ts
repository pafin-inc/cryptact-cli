/**
 * "Did you mean" suggestions for enum flag values the CLI validates itself.
 * Commander's own `suggestSimilar` is not exported.
 */

/** Lower-cased, with `_` read as `-`: `Transaction_Action` → `transaction-action`. */
function normalizeName(name: string): string {
  return name.toLowerCase().replace(/_/g, "-");
}

/** Edit distance where swapping two adjacent characters (`BYU` → `BUY`) counts as one edit. */
function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

/**
 * Up to `max` candidates closest to `input`, compared case- and `_`/`-`-insensitively.
 * A candidate qualifies when it contains the input (or the input contains it), or
 * when its edit distance is within about a third of the input's length.
 */
export function closestMatches(input: string, candidates: readonly string[], max = 3): string[] {
  const needle = normalizeName(input);
  if (needle === "") return [];
  const limit = Math.max(1, Math.floor(needle.length / 3));
  return candidates
    .map(candidate => {
      const hay = normalizeName(candidate);
      // Substring hits only from 3 characters on: `b` would "contain" half of any list.
      const contains =
        Math.min(needle.length, hay.length) >= 3 && (hay.includes(needle) || needle.includes(hay));
      return { candidate, distance: contains ? 0 : editDistance(needle, hay) };
    })
    .filter(m => m.distance <= limit)
    .sort((a, b) => a.distance - b.distance || a.candidate.localeCompare(b.candidate))
    .slice(0, max)
    .map(m => m.candidate);
}
