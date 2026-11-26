/**
 * String normalization, tokenization, and fuzzy distance calculations
 */

/**
 * Normalizes input string by:
 * - Lowercasing
 * - Stripping diacritics / accents (e.g. é -> e)
 * - Removing punctuation (hyphens, slashes, apostrophes, parentheses, commas, periods)
 * - Collapsing multiple spaces
 */
export function normalizeText(input: string | null | undefined): string {
  if (!input) return '';
  return String(input)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[—–_/\-\.,;:!?'"`()\[\]{}*+&#@|\\<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strict alphanumeric normalization without any spaces (for acronym & code matching)
 */
export function normalizeCompact(input: string | null | undefined): string {
  if (!input) return '';
  return String(input)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Splits text into normalized, unique word tokens of meaningful length (>= 2 chars)
 */
export function tokenize(input: string | null | undefined): string[] {
  const norm = normalizeText(input);
  if (!norm) return [];
  return norm
    .split(/\s+/)
    .filter((word) => word.length >= 2);
}

/**
 * Damerau-Levenshtein distance with transposition support.
 * Optimized for short strings (< 64 chars).
 */
export function damerauLevenshteinDistance(a: string, b: string): number {
  const aLen = a.length;
  const bLen = b.length;
  if (aLen === 0) return bLen;
  if (bLen === 0) return aLen;

  // Quick shortcut
  if (a === b) return 0;

  // Allocate 2D matrix
  const matrix: number[][] = Array.from({ length: aLen + 1 }, () =>
    new Array(bLen + 1).fill(0)
  );

  for (let i = 0; i <= aLen; i++) matrix[i][0] = i;
  for (let j = 0; j <= bLen; j++) matrix[0][j] = j;

  for (let i = 1; i <= aLen; i++) {
    for (let j = 1; j <= bLen; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;

      let min = Math.min(
        matrix[i - 1][j] + 1, // deletion
        matrix[i][j - 1] + 1, // insertion
        matrix[i - 1][j - 1] + cost // substitution
      );

      // Transposition
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        min = Math.min(min, matrix[i - 2][j - 2] + 1);
      }

      matrix[i][j] = min;
    }
  }

  return matrix[aLen][bLen];
}

/**
 * Returns similarity ratio between 0.0 and 1.0 based on Damerau-Levenshtein distance.
 */
export function fuzzySimilarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1.0;
  const distance = damerauLevenshteinDistance(a, b);
  return Math.max(0, 1 - distance / maxLen);
}

/**
 * Checks if query is a fuzzy match for target word.
 * Tolerates:
 * - 0 errors for length <= 3
 * - 1 error for length 4-7
 * - 2 errors for length >= 8
 */
export function isFuzzyMatch(
  query: string,
  target: string,
  maxDistanceOverride?: number
): { matched: boolean; distance: number; similarity: number } {
  const q = normalizeText(query);
  const t = normalizeText(target);
  if (!q || !t) return { matched: false, distance: 999, similarity: 0 };

  if (q === t) return { matched: true, distance: 0, similarity: 1.0 };

  const allowedDistance =
    typeof maxDistanceOverride === 'number'
      ? maxDistanceOverride
      : q.length <= 3
      ? 0
      : q.length <= 7
      ? 1
      : 2;

  // Length difference early exit
  if (Math.abs(q.length - t.length) > allowedDistance) {
    return { matched: false, distance: 999, similarity: 0 };
  }

  const distance = damerauLevenshteinDistance(q, t);
  const matched = distance <= allowedDistance;
  const maxLen = Math.max(q.length, t.length);
  const similarity = maxLen > 0 ? Math.max(0, 1 - distance / maxLen) : 0;

  return { matched, distance, similarity };
}
