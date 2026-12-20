



import { useSplashFadeOut } from './useSplashFadeOut';
import { useSplashVideo } from './useSplashVideo';


export function useSplash() {
  const { fadeOut } = useSplashFadeOut();
  const { videoRef, handleVideoEnded } = useSplashVideo();

  return { fadeOut, videoRef, handleVideoEnded };
}
