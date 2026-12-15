export interface FootnoteEntry {
  id: string;
  html: string;
}

/**
 * Footnote notes are collected while the post body renders, then read by
 * FootnoteNotes in the margin column. The registry is keyed by page pathname so
 * concurrent static renders cannot mix notes between posts.
 */
const registry = new Map<string, FootnoteEntry[]>();

export function resetFootnotes(key: string): void {
  registry.set(key, []);
}

export function addFootnote(key: string, id: string, html: string): void {
  const notes = registry.get(key) ?? [];
  notes.push({ id, html });
  registry.set(key, notes);
}

export function getFootnotes(key: string): FootnoteEntry[] {
  const notes = registry.get(key) ?? [];
  // Components can finish rendering out of order; the reader expects notes in
  // the same order as their references (ids are sequential, see AGENTS.md).
  return [...notes].sort((a, b) => Number(a.id) - Number(b.id));
}
