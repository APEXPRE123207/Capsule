



import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchTranslate } from '../../../../../../api/tools/toolboxTranslateApi';
import { readLocalToken } from '../../../../../../utils/userAccount';

export interface UseTranslateToolResult {
  sourceLang: string;
  targetLang: string;
  sourceText: string;
  resultText: string;
  translating: boolean;
  setSourceLang: (lang: string) => void;
  setTargetLang: (lang: string) => void;
  setSourceText: (text: string) => void;
  handleSwapLanguages: () => void;
  handleTranslate: () => void;
  handleCopyResult: () => void;
  handleClearAll: () => void;
}


export function useTranslateTool(): UseTranslateToolResult {
  const { t } = useTranslation();
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('en');
  const [sourceText, setSourceText] = useState('');
  const [resultText, setResultText] = useState('');
  const [translating, setTranslating] = useState(false);

  const handleSwapLanguages = useCallback((): void => {
    if (sourceLang === 'auto') return;
    const prevSource = sourceLang;
    const prevTarget = targetLang;
    setSourceLang(prevTarget);
    setTargetLang(prevSource);
    setSourceText(resultText);
    setResultText(sourceText);
  }, [sourceLang, targetLang, sourceText, resultText]);

  const handleTranslate = useCallback((): void => {
    if (!sourceText.trim() || translating) return;
    const token = readLocalToken();
    if (!token) {
      setResultText(t('maxExpand.toolbox.translate.loginRequired', { defaultValue: 'Please sign in before using translation' }));
      return;
    }
    setTranslating(true);
    fetchTranslate(token, sourceText, sourceLang, targetLang)
      .then((result) => {
        if (result.success && result.data) {
          setResultText(result.data.targetText);
        } else {
          setResultText(result.message ?? t('maxExpand.toolbox.translate.error'));
        }
      })
      .finally(() => setTranslating(false));
  }, [sourceText, sourceLang, targetLang, translating, t]);

  const handleCopyResult = useCallback((): void => {
    if (!resultText) return;
    navigator.clipboard.writeText(resultText).catch(() => { });
  }, [resultText]);

  const handleClearAll = useCallback((): void => {
    setSourceText('');
    setResultText('');
  }, []);

  return {
    sourceLang,
    targetLang,
    sourceText,
    resultText,
    translating,
    setSourceLang,
    setTargetLang,
    setSourceText,
    handleSwapLanguages,
    handleTranslate,
    handleCopyResult,
    handleClearAll,
  };
}