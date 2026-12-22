



import { StrictMode, useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/guide.css';
import '../i18n';
import { GUIDE_STEP_INDEX, GUIDE_STEP_TOTAL } from '../types/DynamicIslandGuideTypes';
import { WaveEffect } from './components/DynamicIslandSharedWaveEffect';
import { WhitelistStep } from './components/DynamicIslandGuidePages/smtc-white-list';
import { SmtcStep } from './components/DynamicIslandGuidePages/smtc-test';
import { ThemeStep } from './components/DynamicIslandGuidePages/theme';
import { ShapeStep } from './components/DynamicIslandGuidePages/shape';
import { LyricModeStep } from './components/DynamicIslandGuidePages/lyric-mode';
import { WelcomeStep } from './components/DynamicIslandGuidePages/welcome';
import { ProcessIndicator } from './components/DynamicIslandProcessIndicator';
import { useSmtcAccentColor } from './components/DynamicIslandGuidePages/smtc-test/hooks/useSmtcAccentColor';
import type { ReactElement } from 'react';
import type { GuideStep } from '../types/DynamicIslandGuideTypes';


function GuideApp(): ReactElement {
  const [step, setStep] = useState<GuideStep>('whitelist');
  const accentColor = useSmtcAccentColor();


  const handleComplete = useCallback((): void => {
    window.desktop.send('guide:complete');
  }, []);


  const handleWhitelistNext = useCallback((): void => {
    setStep('smtc');
  }, []);


  const handleWhitelistPrev = useCallback((): void => {
    handleComplete();
  }, [handleComplete]);


  const handleSmtcNext = useCallback((): void => {
    setStep('theme');
  }, []);


  const handleSmtcPrev = useCallback((): void => {
    setStep('whitelist');
  }, []);


  const handleThemeNext = useCallback((): void => {
    setStep('shape');
  }, []);


  const handleThemePrev = useCallback((): void => {
    setStep('smtc');
  }, []);


  const handleShapeNext = useCallback((): void => {
    setStep('lyricMode');
  }, []);


  const handleShapePrev = useCallback((): void => {
    setStep('theme');
  }, []);


  const handleLyricModeNext = useCallback((): void => {
    setStep('welcome');
  }, []);


  const handleLyricModePrev = useCallback((): void => {
    setStep('shape');
  }, []);


  const handleWelcomePrev = useCallback((): void => {
    setStep('lyricMode');
  }, []);

  return (
    <div className="guide-container">
      <WaveEffect accentColor={accentColor} />
      <div className="guide-content">
        <div className="guide-process-indicator">
          <ProcessIndicator total={GUIDE_STEP_TOTAL} current={GUIDE_STEP_INDEX[step]} />
        </div>
        {step === 'whitelist' && (
          <WhitelistStep
            onNext={handleWhitelistNext}
            onPrev={handleWhitelistPrev}
          />
        )}
        {step === 'smtc' && (
          <SmtcStep
            onNext={handleSmtcNext}
            onPrev={handleSmtcPrev}
          />
        )}
        {step === 'theme' && (
          <ThemeStep
            onNext={handleThemeNext}
            onPrev={handleThemePrev}
          />
        )}
        {step === 'shape' && (
          <ShapeStep
            onNext={handleShapeNext}
            onPrev={handleShapePrev}
          />
        )}
        {step === 'lyricMode' && (
          <LyricModeStep
            onNext={handleLyricModeNext}
            onPrev={handleLyricModePrev}
          />
        )}
        {step === 'welcome' && (
          <WelcomeStep
            onComplete={handleComplete}
            onPrev={handleWelcomePrev}
          />
        )}
      </div>
    </div>
  );
}

const root = document.getElementById('root');
if (!root) {
  throw new Error('[GuideRenderer] #root mount node not found');
}

createRoot(root).render(
  <StrictMode>
    <GuideApp />
  </StrictMode>
);
