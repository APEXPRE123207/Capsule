



import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { useSplash } from './hooks/useSplash';
import { SPLASH_VIDEO_SRC } from './config/splashWindowConfig';
import { WaveEffect } from './components/DynamicIslandSharedWaveEffect';


const DEFAULT_BG_COLOR = '#000000';


export function SplashScreen(): ReactElement {
  const { fadeOut, videoRef, handleVideoEnded } = useSplash();
  const [bgColor, setBgColor] = useState(DEFAULT_BG_COLOR);

  useEffect(() => {
    window.api.storeRead('splash-bg-color').then((v) => {
      if (typeof v === 'string') setBgColor(v);
    }).catch(() => { });
  }, []);

  return (
    <div
      className={`splash-container${fadeOut ? ' fade-out' : ''}`}
      style={{ background: bgColor }}
    >
      <WaveEffect />
      <video
        ref={videoRef}
        className="splash-video"
        src={SPLASH_VIDEO_SRC}
        muted
        onEnded={handleVideoEnded}
      />
    </div>
  );
}
