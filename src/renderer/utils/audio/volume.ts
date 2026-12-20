

export const GLOBAL_SOUND_VOLUME_STORE_KEY = 'sound-volume-global';
export const ALARM_SOUND_VOLUME_STORE_KEY = 'sound-volume-alarm';
export const EFFECT_SOUND_VOLUME_STORE_KEY = 'sound-volume-effect';

export const SOUND_VOLUME_STORE_KEYS = new Set<string>([
  GLOBAL_SOUND_VOLUME_STORE_KEY,
  ALARM_SOUND_VOLUME_STORE_KEY,
  EFFECT_SOUND_VOLUME_STORE_KEY,
]);

const DEFAULT_VOLUME = 1;

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_VOLUME;
  return Math.max(0, Math.min(1, value));
}

async function readVolumeByKey(key: string, fallback = DEFAULT_VOLUME): Promise<number> {
  const value = await window.api?.storeRead(key).catch(() => fallback);
  return typeof value === 'number' ? clampVolume(value) : fallback;
}

export async function readEffectiveAudioVolume(category: 'alarm' | 'effect'): Promise<number> {
  const [globalVolume, categoryVolume] = await Promise.all([
    readVolumeByKey(GLOBAL_SOUND_VOLUME_STORE_KEY),
    readVolumeByKey(category === 'alarm' ? ALARM_SOUND_VOLUME_STORE_KEY : EFFECT_SOUND_VOLUME_STORE_KEY),
  ]);
  return clampVolume(globalVolume * categoryVolume);
}
