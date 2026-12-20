

import i18n from 'i18next';

export function instrumentalLyricText(): string {
  return i18n.t('songTab.lyrics.instrumental', { defaultValue: 'Instrumental. Enjoy the music' });
}

export function isInstrumentalLyrics(lines: ReadonlyArray<{ instrumental?: boolean }> | null | undefined): boolean {
  return lines?.length === 1 && lines[0].instrumental === true;
}
