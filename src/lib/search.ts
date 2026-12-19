export interface RankedChunk {
  id: string;
  documentId: string;
  content: string;
  chunkIndex: number;
  score: number;
}

export function rankChunks<
  T extends { id: string; documentId: string; content: string; chunkIndex: number },
>(chunks: T[], query: string): (T & { score: number })[] {
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .map((term) => term.trim())
    .filter(Boolean);

  return chunks
    .map((chunk) => {
      const lower = chunk.content.toLowerCase();
      const score = terms.reduce((total, term) => {
        let count = 0;
        let position = lower.indexOf(term);
        while (position !== -1) {
          count += 1;
          position = lower.indexOf(term, position + term.length);
        }
        return total + count;
      }, 0);
      return { ...chunk, score };
    })
    .filter((chunk) => chunk.score > 0)
    .sort((a, b) =>
      b.score - a.score ||
      a.documentId.localeCompare(b.documentId) ||
      a.chunkIndex - b.chunkIndex,
    );
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function safeSnippet(content: string, query: string, radius = 110) {
  const lowerContent = content.toLowerCase();
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .map((term) => term.trim())
    .filter(Boolean);
  const matchIndex = terms.reduce((first, term) => {
    const found = lowerContent.indexOf(term);
    return first === -1 ? found : found >= 0 && found < first ? found : first;
  }, -1);
  const firstTerm = terms.find((term) => lowerContent.includes(term));
  const start = Math.max(0, matchIndex >= 0 ? matchIndex - radius : 0);
  const end = Math.min(
    content.length,
    matchIndex >= 0 && firstTerm
      ? matchIndex + firstTerm.length + radius
      : start + radius * 2,
  );
  const prefix = start > 0 ? "..." : "";
  const suffix = end < content.length ? "..." : "";
  let snippet = escapeHtml(`${prefix}${content.slice(start, end)}${suffix}`);

  for (const term of terms) {
    if (!term) continue;
    const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const escapedTermPattern = new RegExp(`(${escapedTerm})`, "gi");
    snippet = snippet.replace(escapedTermPattern, "<mark>$1</mark>");
  }

  return snippet;
}
