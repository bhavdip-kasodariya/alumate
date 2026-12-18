/**
 * Make user text safe to use inside a PostgREST `ilike` filter: drop the characters that have a
 * special meaning in the filter syntax (commas and parentheses split filters, % and _ are
 * wildcards) so a search can never change the query's structure.
 */
export function searchPattern(text: string): string | null {
  const cleaned = text
    .replace(/[%_,()*\\"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned ? `%${cleaned}%` : null;
}

/** Default page size for lists. */
export const PAGE_SIZE = 20;
