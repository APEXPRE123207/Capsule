



import type { CSSProperties, Dispatch, RefObject, SetStateAction } from 'react';


export interface TranslationLanguageOption {
  code: string;
  labelKey: string;
}


export interface TranslationLanguageIcon {
  flag: string | undefined;
  icon: string | undefined;
}


export interface TranslationLangSelectProps {
  options: readonly TranslationLanguageOption[];
  value: string;
  onChange: (code: string) => void;
}


export interface UseTranslationLangSelectReturn {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  menuStyle: CSSProperties;
  wrapperRef: RefObject<HTMLDivElement | null>;
  menuRef: RefObject<HTMLDivElement | null>;
}
