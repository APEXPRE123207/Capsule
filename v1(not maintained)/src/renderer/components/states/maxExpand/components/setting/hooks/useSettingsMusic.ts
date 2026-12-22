

/**
 * @file useSettingsMusic.ts
       
 */

import { useState } from 'react';
import { canonicalizeMusicWhitelistEntry, normalizeMusicWhitelist } from '../../../../../../utils/musicWhitelist';

import type { useTranslation } from 'react-i18next';

interface SettingsMusicOptions {
  t: ReturnType<typeof useTranslation>['t'];
}

export function useSettingsMusic(options: SettingsMusicOptions) {
  const { t } = options;

  const [whitelist, setWhitelist] = useState<string[]>([]);
  const [whitelistDraft, setWhitelistDraft] = useState<string>('');
  const [whitelistInputError, setWhitelistInputError] = useState<string>('');
  const [lyricsSource, setLyricsSource] = useState<string>('auto');
  const [lyricsEnabled, setLyricsEnabled] = useState<boolean>(true);
  const [lyricsTranslationEnabled, setLyricsTranslationEnabled] = useState<boolean>(true);
  const [lyricsKaraoke, setLyricsKaraoke] = useState<boolean>(false);
  const [lyricsClock, setLyricsClock] = useState<boolean>(true);
  const [lyricsCalibrateEnabled, setLyricsCalibrateEnabled] = useState<boolean>(true);
  const [lyricsCalibrateDelay, setLyricsCalibrateDelay] = useState<number>(20);
  const [detectingSourceAppId, setDetectingSourceAppId] = useState(false);
  const [detectedSources, setDetectedSources] = useState<Array<{ sourceAppId: string; isPlaying: boolean; hasTitle: boolean; thumbnail: string | null; }>>([]);
  const [musicSmtcUnsubscribeInput, setMusicSmtcUnsubscribeInput] = useState<string>('5000');
  const [musicSmtcNeverUnsubscribe, setMusicSmtcNeverUnsubscribe] = useState(true);
  const [musicSmtcConfigMessage, setMusicSmtcConfigMessage] = useState<{ type: 'success' | 'error'; text: string; } | null>(null);

  const handleDetectSourceAppId = async (): Promise<void> => {
    if (detectingSourceAppId) return;
    setDetectingSourceAppId(true);
    setDetectedSources([]);
    try {
      const result = await window.api.musicDetectSourceAppId();
      if (result.ok && result.sources.length > 0) {
        setDetectedSources(result.sources);
      }
    } catch { /* ignore */ }
    setDetectingSourceAppId(false);
  };

  const handleAddWhitelist = (): void => {
    const nextItem = canonicalizeMusicWhitelistEntry(whitelistDraft.trim());
    if (!nextItem) return;

    const exists = whitelist.some((item) => canonicalizeMusicWhitelistEntry(item).toLowerCase() === nextItem.toLowerCase());
    if (exists) {
      setWhitelistDraft('');
      setWhitelistInputError(t('settings.music.whitelist.alreadyExists', { defaultValue: 'Already in whitelist' }));
      return;
    }

    const next = normalizeMusicWhitelist([...whitelist, nextItem]);
    setWhitelist(next);
    setWhitelistDraft('');
    setWhitelistInputError('');
    window.api.musicWhitelistSet(next).catch(() => { });
  };

  const saveMusicSmtcUnsubscribeConfig = async (): Promise<void> => {
    const valueMs = musicSmtcNeverUnsubscribe ? 0 : Number(musicSmtcUnsubscribeInput.trim());

    if (!musicSmtcNeverUnsubscribe) {
      if (!Number.isFinite(valueMs) || valueMs < 1000) {
        setMusicSmtcConfigMessage({ type: 'error', text: t('settings.music.smtc.invalidMsValue', { defaultValue: 'Please enter a valid ms value (>= 1000) or enable "Never unsubscribe"' }) });
        return;
      }
    }

    const ok = await window.api.musicSmtcUnsubscribeMsSet(valueMs);
    if (!ok) {
      setMusicSmtcConfigMessage({ type: 'error', text: t('settings.music.smtc.saveFailed', { defaultValue: 'Save failed, please try again later' }) });
      return;
    }

    if (musicSmtcNeverUnsubscribe) {
      setMusicSmtcConfigMessage({ type: 'success', text: t('settings.music.smtc.savedNeverUnsubscribe', { defaultValue: 'Saved: Never auto-unsubscribe' }) });
      return;
    }

    setMusicSmtcConfigMessage({ type: 'success', text: t('settings.music.smtc.savedAutoUnsubscribe', { defaultValue: 'Saved: Auto-unsubscribe after {{ms}} ms', ms: Math.round(valueMs) }) });
  };

  return {
    whitelist,
    setWhitelist,
    whitelistDraft,
    setWhitelistDraft,
    whitelistInputError,
    setWhitelistInputError,
    lyricsSource,
    setLyricsSource,
    lyricsEnabled,
    setLyricsEnabled,
    lyricsTranslationEnabled,
    setLyricsTranslationEnabled,
    lyricsKaraoke,
    setLyricsKaraoke,
    lyricsClock,
    setLyricsClock,
    lyricsCalibrateEnabled,
    setLyricsCalibrateEnabled,
    lyricsCalibrateDelay,
    setLyricsCalibrateDelay,
    detectingSourceAppId,
    setDetectingSourceAppId,
    detectedSources,
    setDetectedSources,
    musicSmtcUnsubscribeInput,
    setMusicSmtcUnsubscribeInput,
    musicSmtcNeverUnsubscribe,
    setMusicSmtcNeverUnsubscribe,
    musicSmtcConfigMessage,
    setMusicSmtcConfigMessage,
    handleDetectSourceAppId,
    handleAddWhitelist,
    saveMusicSmtcUnsubscribeConfig,
  };
}
