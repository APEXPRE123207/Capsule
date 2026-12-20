



const chinaIcon = '../svg/countries/CHN.svg';
const usaIcon = '../svg/countries/USA.svg';
const japanIcon = '../svg/countries/JP.svg';
const koreaIcon = '../svg/countries/KR.svg';
const franceIcon = '../svg/countries/FR.svg';
const germanyIcon = '../svg/countries/DE.svg';
const spainIcon = '../svg/countries/ES.svg';
const russiaIcon = '../svg/countries/RU.svg';

export const COUNTRY_ALIASES: Record<string, string> = {
  cn: 'CHN',
  china: 'CHN',
  zh: 'CHN',
  'zh-cn': 'CHN',
  'zh-tw': 'CHN',
  us: 'USA',
  usa: 'USA',
  en: 'USA',
  'en-us': 'USA',
  jp: 'JP',
  japan: 'JP',
  ja: 'JP',
  'ja-jp': 'JP',
  kr: 'KR',
  korea: 'KR',
  ko: 'KR',
  fr: 'FR',
  france: 'FR',
  de: 'DE',
  germany: 'DE',
  es: 'ES',
  spain: 'ES',
  ru: 'RU',
  russia: 'RU',
};

export const CountryIcon = {
  CHN: chinaIcon,
  USA: usaIcon,
  JP: japanIcon,
  KR: koreaIcon,
  FR: franceIcon,
  DE: germanyIcon,
  ES: spainIcon,
  RU: russiaIcon,
} as const;

export type CountryIconKey = keyof typeof CountryIcon;


export function resolveCountryCode(rawCode: string): string {
  const raw = (rawCode ?? '').toLowerCase();
  if (!raw) return '';
  return COUNTRY_ALIASES[raw] ?? raw.toUpperCase();
}


export function resolveCountryIcon(rawCode: string): string | undefined {
  const code = resolveCountryCode(rawCode);
  return CountryIcon[code as CountryIconKey];
}
