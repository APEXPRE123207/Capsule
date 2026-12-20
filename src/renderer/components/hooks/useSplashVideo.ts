



import { useCallback, useEffect, useRef } from 'react';


export function useSplashVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);


  const handleVideoEnded = useCallback(() => {
    window.desktop.send('splash:video-ended');
  }, []);


  useEffect(() => {
    const removeListener = window.desktop.on('splash:play-video', () => {
      videoRef.current?.play().catch(() => { });
    });
    window.desktop.send('splash:renderer-ready');
    return removeListener;
  }, []);

  return { videoRef, handleVideoEnded };
}
