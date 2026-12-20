/*
 * eIsland - A sleek, Apple Dynamic Island inspired floating widget for Windows, built with Electron.
  
 *
      
 * Copyright (C) 2026 pyisland.com
 *
   [](https://github.com/  APEX)
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 */

/**
 * @file GuideContent.tsx
       
 */

import { useShallow } from 'zustand/react/shallow';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import useIslandStore from '../../../store/slices';
import '../../../styles/guide/guide.css';
import { GuideInteractivePage } from './components/GuideInteractivePage';
import { GuideStaticPage } from './components/GuideStaticPage';
import { GuideFooter } from './components/GuideFooter';
import { MiniSettingIsland } from './components/MiniSettingIsland';
import { MiniToolIsland } from './components/MiniToolIsland';
import { MiniMusicIsland } from './components/MiniMusicIsland';
import { MiniIsland } from './components/MiniIsland';
import {
  getGuidePages,
  getInteractionCards,
  getMusicCards,
  getSettingCards,
  getToolCards,
} from './config/guideContentConfig';
import { useGuideNavigation } from './hooks/useGuideNavigation';

export function GuideContent(): React.ReactElement {
  const { t } = useTranslation();
  const interactionCards = getInteractionCards(t);
  const musicCards = getMusicCards(t);
  const toolCards = getToolCards(t);
  const settingCards = getSettingCards(t);
  const guidePages = getGuidePages(t, false);
  const { setIdle } = useIslandStore(useShallow((store) => ({
    setIdle: store.setIdle,
  })));
  const {
    page,
    setPage,
    cardIndex,
    animDirRef,
    isLast,
    handleCardWheel,
    handlePrev,
    handleNext,
    resetGuideState,
  } = useGuideNavigation({
    guidePages,
    interactionCardsLength: interactionCards.length,
    musicCardsLength: musicCards.length,
    toolCardsLength: toolCards.length,
    settingCardsLength: settingCards.length,
  });

  const handleFinish = useCallback(() => {
    resetGuideState();
    window.api?.updaterVersion?.().then((v) => {
      if (v) window.api?.storeWrite?.('guide-shown-version', v);
    }).catch(() => { });
    setIdle(true);
  }, [resetGuideState, setIdle]);

  const current = guidePages[page];
  const isBasic = current.interactive === 'basic';
  const isMusic = current.interactive === 'music';
  const isTools = current.interactive === 'tools';
  const cards: Array<{ iconSrc: string; title: string; desc: string }> =
    isBasic ? interactionCards : isMusic ? musicCards : isTools ? toolCards : settingCards;
  const hint = isBasic
    ? t('guide.hints.basicWheel', { defaultValue: 'Scroll in this area to switch Dynamic Island states' })
    : isMusic
      ? t('guide.hints.musicWheel', { defaultValue: 'Scroll to view more music features' })
      : isTools
        ? t('guide.hints.toolsWheel', { defaultValue: 'Scroll to view more practical tools' })
        : t('guide.hints.settingsWheel', { defaultValue: 'Scroll to view personalization settings' });

  return (
    <div className="guide-content" onClick={(e) => e.stopPropagation()}>
      {current.interactive ? (
        <GuideInteractivePage
          page={page}
          cards={cards}
          cardIndex={cardIndex}
          hint={hint}
          animDir={animDirRef.current}
          onWheel={handleCardWheel}
          renderMini={(safeIdx) => {
            if (isBasic) return <MiniIsland demo={interactionCards[safeIdx].demo} />;
            if (isMusic) return <MiniMusicIsland demo={musicCards[safeIdx].demo} />;
            if (isTools) return <MiniToolIsland demo={toolCards[safeIdx].demo} />;
            return <MiniSettingIsland demo={settingCards[safeIdx].demo} />;
          }}
        />
      ) : (
        <GuideStaticPage
          page={page}
          current={current}
          t={t}
        />
      )}

      <GuideFooter
        t={t}
        page={page}
        isLast={isLast}
        pageCount={guidePages.length}
        onSelectPage={setPage}
        onFinish={handleFinish}
        onPrev={handlePrev}
        onNext={() => handleNext(handleFinish)}
      />
    </div>
  );
}
