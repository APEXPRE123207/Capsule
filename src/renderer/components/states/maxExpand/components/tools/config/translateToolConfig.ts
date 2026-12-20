



export const TRANSLATE_LANGUAGES = [
  { code: 'auto', labelKey: 'maxExpand.toolbox.translate.lang.auto' },
  { code: 'zh', labelKey: 'maxExpand.toolbox.translate.lang.zh' },
  { code: 'en', labelKey: 'maxExpand.toolbox.translate.lang.en' },
  { code: 'ja', labelKey: 'maxExpand.toolbox.translate.lang.ja' },
  { code: 'ko', labelKey: 'maxExpand.toolbox.translate.lang.ko' },
  { code: 'fr', labelKey: 'maxExpand.toolbox.translate.lang.fr' },
  { code: 'de', labelKey: 'maxExpand.toolbox.translate.lang.de' },
  { code: 'es', labelKey: 'maxExpand.toolbox.translate.lang.es' },
  { code: 'ru', labelKey: 'maxExpand.toolbox.translate.lang.ru' },
] as const;

export const TRANSLATE_TARGET_LANGUAGES = TRANSLATE_LANGUAGES.filter((lang) => lang.code !== 'auto');
