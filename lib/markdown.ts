// CommonMark collapses runs of 2+ blank lines into a single paragraph break,
// and browsers collapse runs of 2+ spaces — both lose information the writer
// typed. Swap the "extra" whitespace for non-breaking spaces / near-empty
// paragraphs so it survives markdown parsing and HTML rendering.
const NBSP = " ";

export function preserveWhitespace(text: string): string {
  const withSpaces = text.replace(/(?<=\S) {2,}/g, (run) =>
    " " + NBSP.repeat(run.length - 1),
  );
  return withSpaces.replace(/\n{3,}/g, (run) =>
    "\n\n" + `${NBSP}\n\n`.repeat(run.length - 2),
  );
}
