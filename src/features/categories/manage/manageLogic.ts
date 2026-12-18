/** Longest category or design name accepted (keeps cards and PDFs readable). */
export const NAME_MAX = 60;

export type NameError = 'required' | 'tooLong';

export function validateName(name: string): NameError | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'required';
  }
  return trimmed.length > NAME_MAX ? 'tooLong' : null;
}

/** A copy of the list with the item at `index` moved one place up (-1) or down (+1). */
export function moveItem<T>(items: readonly T[], index: number, delta: -1 | 1) {
  const target = index + delta;
  if (
    index < 0 ||
    index >= items.length ||
    target < 0 ||
    target >= items.length
  ) {
    return [...items];
  }
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

/** Number the list 1..n in its current order (what is stored as display_order). */
export function withDisplayOrder<T extends { displayOrder: number }>(
  items: readonly T[],
): T[] {
  return items.map((item, i) => ({ ...item, displayOrder: i + 1 }));
}
