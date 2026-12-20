

/**
 * @file index.ts
       
 */

export const PRESET_FONTS: Record<string, string> = {
  'default': "'Microsoft YaHei', 'PingFang SC', -apple-system, sans-serif",
  'microsoft-yahei': "'Microsoft YaHei', sans-serif",
  'simhei': "'SimHei', sans-serif",
  'simsun': "'SimSun', serif",
  'kaiti': "'KaiTi', serif",
  'fangsong': "'FangSong', serif",
  'cascadia-code': "'Cascadia Code', 'JetBrains Mono', Consolas, monospace",
  'jetbrains-mono': "'JetBrains Mono', 'Cascadia Code', Consolas, monospace",
  'consolas': "Consolas, 'Courier New', monospace",
};

const FONT_MIME_MAP: Record<string, string> = {
  ttf: 'font/ttf',
  otf: 'font/otf',
  woff: 'font/woff',
  woff2: 'font/woff2',
};

const AUTHORIZED_FONT_URL = /^(?:http:\/\/127\.0\.0\.1:\d+\/[\w-]+\.[\w-]+|capsule-media:\/\/asset\/[a-zA-Z0-9-]+)$/g;

interface CustomFont {
  name: string;
  path: string;
}

export function releaseCustomFonts(prefix: 'Capsule-UI' | 'Capsule-Lyrics'): void {
  document.querySelectorAll<HTMLStyleElement>('style[data-font-url]').forEach((style) => {
    if (!style.id.startsWith(`custom-font-${prefix}-`)) return;
    if (style.dataset.fontUrl?.startsWith('blob:')) URL.revokeObjectURL(style.dataset.fontUrl);
    style.remove();
  });
}

export function injectFontFace(familyName: string, base64Data: string, ext: string): string {
  let url: string;

  AUTHORIZED_FONT_URL.lastIndex = 0;
  if (AUTHORIZED_FONT_URL.test(base64Data)) {
    url = base64Data;
  } else {

    const mime = FONT_MIME_MAP[ext] || 'font/ttf';
    const binary = atob(base64Data);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    url = URL.createObjectURL(new Blob([bytes], { type: mime }));
  }
  if (familyName.startsWith('Capsule-UI-')) releaseCustomFonts('Capsule-UI');
  if (familyName.startsWith('Capsule-Lyrics-')) releaseCustomFonts('Capsule-Lyrics');

  const styleId = `custom-font-${familyName}`;
  let style = document.getElementById(styleId) as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement('style');
    style.id = styleId;
    document.head.appendChild(style);
  } else {
    const previousUrl = style.dataset.fontUrl;
    if (previousUrl?.startsWith('blob:')) URL.revokeObjectURL(previousUrl);
  }
  style.dataset.fontUrl = url;

  const format = ext === 'ttf' ? 'truetype' : ext === 'otf' ? 'opentype' : ext;
  style.textContent = `@font-face { font-family: '${familyName}'; src: url('${url}') format('${format}'); }`;

  return `'${familyName}', sans-serif`;
}

export async function initFonts(): Promise<void> {
  try {
    const [uiVal, lyricsVal, uiCustom, lyricsCustom] = await Promise.all([
      window.api.storeRead('ui-font-family'),
      window.api.storeRead('lyrics-font-family'),
      window.api.storeRead('ui-custom-fonts'),
      window.api.storeRead('lyrics-custom-fonts'),
    ]);

    const uiCustomArr = Array.isArray(uiCustom) ? uiCustom as CustomFont[] : [];
    const lyricsCustomArr = Array.isArray(lyricsCustom) ? lyricsCustom as CustomFont[] : [];

    async function loadSelected(fonts: CustomFont[], selected: unknown, prefix: string): Promise<string | null> {
      if (typeof selected !== 'string' || !selected.startsWith('custom:')) return null;
      const font = fonts.find((entry) => entry.path === selected.slice(7));
      if (!font) return null;
      try {
        const result = await window.api.readFontFile(font.path);
        return result ? injectFontFace(`${prefix}-${font.name}`, result.url ?? result.data, result.ext) : null;
      } catch {
        return null;
      }
    }

    const [uiCss, lyricsCss] = await Promise.all([
      loadSelected(uiCustomArr, uiVal, 'Capsule-UI'),
      loadSelected(lyricsCustomArr, lyricsVal, 'Capsule-Lyrics'),
    ]);

    if (typeof uiVal === 'string' && uiVal.startsWith('custom:')) {
      if (uiCss) document.documentElement.style.setProperty('--island-ui-font', uiCss);
    } else if (typeof uiVal === 'string') {
      const css = PRESET_FONTS[uiVal];
      if (css) document.documentElement.style.setProperty('--island-ui-font', css);
    }

    if (typeof lyricsVal === 'string' && lyricsVal.startsWith('custom:')) {
      if (lyricsCss) document.documentElement.style.setProperty('--island-lyrics-font', lyricsCss);
    } else if (typeof lyricsVal === 'string') {
      const css = PRESET_FONTS[lyricsVal];
      if (css) document.documentElement.style.setProperty('--island-lyrics-font', css);
    }
  } catch {

  }
}
