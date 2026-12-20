



import { useEffect } from 'react';
import '../../styles/runtimeVisibility.css';


export default function usePageActivity(): void {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const update = (): void => {
      document.documentElement?.classList?.toggle('capsule-page-hidden', document.hidden);
    };
    document.addEventListener?.('visibilitychange', update);
    update();
    return () => {
      document.removeEventListener?.('visibilitychange', update);
      document.documentElement?.classList?.remove('capsule-page-hidden');
    };
  }, []);
}
