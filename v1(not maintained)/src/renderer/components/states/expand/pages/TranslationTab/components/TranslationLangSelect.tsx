

import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { useTranslationLangSelect } from '../hooks/useTranslationLangSelect';
import { resolveLanguageIcon } from '../utils/translationUtils';
import type { ReactElement } from 'react';
import type { TranslationLangSelectProps } from '../types/translationTypes';

export function TranslationLangSelect({
  options,
  value,
  onChange,
}: TranslationLangSelectProps): ReactElement {
  const { t } = useTranslation();
  const { open, setOpen, menuStyle, wrapperRef, menuRef } = useTranslationLangSelect(options.length);
  const selected = options.find((option) => option.code === value);
  const { flag: selectedFlag, icon: selectedIcon } = resolveLanguageIcon(value);

  return (
    <div className="translation-lang-dropdown" ref={wrapperRef}>
      <button
        className="translation-lang-dropdown-trigger"
        type="button"
        aria-label={t('expanded.translation.languageAria')}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        {selectedIcon ? (
          <img
            className={selectedFlag ? 'translation-lang-flag no-filter' : 'translation-lang-ai-icon'}
            src={selectedIcon}
            alt=""
            draggable={false}
          />
        ) : (
          <span className="translation-lang-flag-placeholder" />
        )}
        <span className="translation-lang-dropdown-label">
          {selected ? t(selected.labelKey) : value}
        </span>
        <span className="translation-lang-dropdown-arrow">▾</span>
      </button>
      {open && createPortal(
        <div className="translation-lang-dropdown-menu" ref={menuRef} style={menuStyle}>
          {options.map((lang) => {
            const { flag, icon } = resolveLanguageIcon(lang.code);
            return (
              <button
                key={lang.code}
                className={`translation-lang-dropdown-item ${lang.code === value ? 'active' : ''}`}
                type="button"
                onClick={() => {
                  onChange(lang.code);
                  setOpen(false);
                }}
              >
                {icon ? (
                  <img
                    className={flag ? 'translation-lang-flag no-filter' : 'translation-lang-ai-icon'}
                    src={icon}
                    alt=""
                    draggable={false}
                  />
                ) : (
                  <span className="translation-lang-flag-placeholder" />
                )}
                <span>{t(lang.labelKey)}</span>
              </button>
            );
          })}
        </div>,
        document.body
      )}
    </div>
  );
}
