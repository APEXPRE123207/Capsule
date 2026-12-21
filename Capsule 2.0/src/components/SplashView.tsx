// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface SplashViewProps {
  onDone: () => void;
}

export function SplashView({ onDone }: SplashViewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const doneRef = useRef(false);
  const [fading, setFading] = useState(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setFading(true);
    window.setTimeout(() => {
      const v = videoRef.current;
      if (v) {
        v.pause();
        v.removeAttribute('src');
        v.load();
      }
      onDone();
    }, 260);
  };

  useEffect(() => {
    const t = window.setTimeout(finish, 7000);
    videoRef.current?.play().catch(finish);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: fading ? 0 : 1, scale: fading ? 1.02 : 1 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      onClick={finish}
      className="relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at center, rgba(var(--accent-rgb), 0.14), transparent 72%)',
      }}
    >
      <video
        ref={videoRef}
        src="assets/intro.mp4"
        autoPlay
        muted
        playsInline
        onEnded={finish}
        onError={finish}
        className="h-full w-full object-contain"
        style={{ mixBlendMode: 'screen' }}
      />
      <span className="absolute right-3.5 bottom-2.5 text-[10px] text-[var(--fg-dim)]">
        Click to skip
      </span>
    </motion.div>
  );
}
