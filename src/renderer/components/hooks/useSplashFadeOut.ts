



import { useEffect, useState } from 'react';


export function useSplashFadeOut() {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const removeListener = window.desktop.on('splash:fade-out', () => {
      setFadeOut(true);
    });
    return removeListener;
  }, []);

  return { fadeOut };
}
