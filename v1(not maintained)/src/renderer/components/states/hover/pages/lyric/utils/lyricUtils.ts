

export function truncateByVisualWidth(text: string, maxWidth: number): string {
  let finalWidth = 0;
  let finalEnd = 0;
  const characters = Array.from(text);
  characters.every((ch) => {
    const isEastAsianWide =
      /[一-鿿㐀-䶿　-〿＀-￯぀-ゟ゠-ヿ가-힯ᄀ-ᅟ㄰-㆏]/.test(ch);
    const charWidth = isEastAsianWide ? 2 : 1;
    if (finalWidth + charWidth > maxWidth - 1) return false;
    finalWidth += charWidth;
    finalEnd++;
    return true;
  });
  if (finalEnd === characters.length) return text;
  return characters.slice(0, finalEnd).join('') + '…';
}

export function formatProgressTime(ms: number): string {
  const totalSeconds = Number.isFinite(ms) ? Math.max(0, Math.floor(ms / 1000)) : 0;
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}
