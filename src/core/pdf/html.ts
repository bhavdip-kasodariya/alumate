/** Escape text before putting it into HTML. Every user-entered value goes through this. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Line breaks in multi-line text (address, terms) become <br>. */
export function multiline(value: string): string {
  return escapeHtml(value.trim()).replace(/\r?\n/g, '<br/>');
}
