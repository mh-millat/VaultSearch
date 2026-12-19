const DEFAULT_MIN_SIZE = 400;
const DEFAULT_MAX_SIZE = 600;
const DEFAULT_OVERLAP = 80;

export interface TextChunk {
  content: string;
  chunkIndex: number;
}

export function chunkText(
  text: string,
  minSize = DEFAULT_MIN_SIZE,
  maxSize = DEFAULT_MAX_SIZE,
  overlap = DEFAULT_OVERLAP,
): TextChunk[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return [];

  const chunks: TextChunk[] = [];
  let start = 0;
  let chunkIndex = 0;

  while (start < normalized.length) {
    let end = Math.min(start + maxSize, normalized.length);
    if (end < normalized.length) {
      const windowEnd = Math.max(start + minSize, start);
      const sentenceBreak = normalized.lastIndexOf(". ", end);
      const spaceBreak = normalized.lastIndexOf(" ", end);
      const proposedBreak =
        sentenceBreak >= windowEnd ? sentenceBreak + 1 : spaceBreak;
      if (proposedBreak > start) end = proposedBreak;
    }

    const content = normalized.slice(start, end).trim();
    if (content) {
      chunks.push({ content, chunkIndex });
      chunkIndex += 1;
    }

    if (end >= normalized.length) break;
    start = Math.max(end - overlap, start + 1);
  }

  return chunks;
}
