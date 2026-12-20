

import { readEffectiveAudioVolume } from './volume';

export const NOTIFICATION_SOUND_ENABLED_STORE_KEY = 'notification-sound-enabled';

const NOTIFICATION_SOUND_SRC = '../audio/NOTIFICATION.wav';
const NOTIFICATION_SOUND_FALLBACK_SRC = '../audio/NOTIFICATION.wav';

let notificationAudio: HTMLAudioElement | null = null;

function ensureNotificationAudio(): HTMLAudioElement {
  if (!notificationAudio) {
    notificationAudio = new Audio(NOTIFICATION_SOUND_SRC);
    notificationAudio.preload = 'auto';
    notificationAudio.loop = false;
  }
  return notificationAudio;
}

export function playNotificationSoundOnce(): void {
  void (async () => {
    const enabled = await window.api?.storeRead(NOTIFICATION_SOUND_ENABLED_STORE_KEY).catch(() => true);
    if (enabled === false) return;

    const targetVolume = await readEffectiveAudioVolume('effect').catch(() => 1);
    if (targetVolume <= 0) return;

    const audio = ensureNotificationAudio();
    audio.volume = targetVolume;
    audio.loop = false;

    try {
      audio.currentTime = 0;
    } catch {
      // noop
    }

    audio.play().catch(() => {
      audio.src = NOTIFICATION_SOUND_FALLBACK_SRC;
      audio.volume = targetVolume;
      try {
        audio.currentTime = 0;
      } catch {
        // noop
      }
      void audio.play().catch(() => { });
    });
  })();
}
