// Given a background color like "#d9232d", returns black or white,
// whichever is easier to read on top of it.
// Used so new text never starts invisible (for example black text on a black mug).
export function contrastColor(hex: string): string {
  // Turn "#d9232d" into three numbers: red, green, blue (0 to 255)
  const n = parseInt(hex.replace('#', ''), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;

  // Perceived brightness. Green counts most because the human eye is most sensitive to it.
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;

  // Bright background gets dark text, dark background gets light text
  return brightness > 140 ? '#111111' : '#ffffff';
}
