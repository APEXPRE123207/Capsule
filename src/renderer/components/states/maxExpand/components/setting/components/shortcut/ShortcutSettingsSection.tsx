

/**
 * @file ShortcutSettingsSection.tsx
       
 */

import { useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, ReactElement, RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { SettingsPageNavigation, SettingsPageNavigationToggle } from '../SettingsPageNavigation';

interface ShortcutSettingsSectionProps {
  hotkeyInputRef: RefObject<HTMLInputElement | null>;
  hotkeyRecording: boolean;
  hotkeyError: string;
  hideHotkey: string;
  setHotkeyRecording: (value: boolean) => void;
  setHotkeyError: (value: string) => void;
  handleHotkeyKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => void;
  setHideHotkey: (value: string) => void;
  quitHotkeyInputRef: RefObject<HTMLInputElement | null>;
  quitHotkeyRecording: boolean;
  quitHotkeyError: string;
  quitHotkey: string;
  setQuitHotkeyRecording: (value: boolean) => void;
  setQuitHotkeyError: (value: string) => void;
  handleQuitHotkeyKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => void;
  setQuitHotkey: (value: string) => void;
  screenshotHotkeyInputRef: RefObject<HTMLInputElement | null>;
  screenshotHotkeyRecording: boolean;
  screenshotHotkeyError: string;
  screenshotHotkey: string;
  setScreenshotHotkeyRecording: (value: boolean) => void;
  setScreenshotHotkeyError: (value: string) => void;
  handleScreenshotHotkeyKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => void;
  setScreenshotHotkey: (value: string) => void;
  nextSongHotkeyInputRef: RefObject<HTMLInputElement | null>;
  nextSongHotkeyRecording: boolean;
  nextSongHotkeyError: string;
  nextSongHotkey: string;
  setNextSongHotkeyRecording: (value: boolean) => void;
  setNextSongHotkeyError: (value: string) => void;
  handleNextSongHotkeyKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => void;
  setNextSongHotkey: (value: string) => void;
  playPauseSongHotkeyInputRef: RefObject<HTMLInputElement | null>;
  playPauseSongHotkeyRecording: boolean;
  playPauseSongHotkeyError: string;
  playPauseSongHotkey: string;
  setPlayPauseSongHotkeyRecording: (value: boolean) => void;
  setPlayPauseSongHotkeyError: (value: string) => void;
  handlePlayPauseSongHotkeyKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => void;
  setPlayPauseSongHotkey: (value: string) => void;
  resetPositionHotkeyInputRef: RefObject<HTMLInputElement | null>;
  resetPositionHotkeyRecording: boolean;
  resetPositionHotkeyError: string;
  resetPositionHotkey: string;
  setResetPositionHotkeyRecording: (value: boolean) => void;
  setResetPositionHotkeyError: (value: string) => void;
  handleResetPositionHotkeyKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => void;
  setResetPositionHotkey: (value: string) => void;
  toggleTrayHotkeyInputRef: RefObject<HTMLInputElement | null>;
  toggleTrayHotkeyRecording: boolean;
  toggleTrayHotkeyError: string;
  toggleTrayHotkey: string;
  setToggleTrayHotkeyRecording: (value: boolean) => void;
  setToggleTrayHotkeyError: (value: string) => void;
  handleToggleTrayHotkeyKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => void;
  setToggleTrayHotkey: (value: string) => void;
  showSettingsWindowHotkeyInputRef: RefObject<HTMLInputElement | null>;
  showSettingsWindowHotkeyRecording: boolean;
  showSettingsWindowHotkeyError: string;
  showSettingsWindowHotkey: string;
  setShowSettingsWindowHotkeyRecording: (value: boolean) => void;
  setShowSettingsWindowHotkeyError: (value: string) => void;
  handleShowSettingsWindowHotkeyKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => void;
  setShowSettingsWindowHotkey: (value: string) => void;
  openClipboardHistoryHotkeyInputRef: RefObject<HTMLInputElement | null>;
  openClipboardHistoryHotkeyRecording: boolean;
  openClipboardHistoryHotkeyError: string;
  openClipboardHistoryHotkey: string;
  setOpenClipboardHistoryHotkeyRecording: (value: boolean) => void;
  setOpenClipboardHistoryHotkeyError: (value: string) => void;
  handleOpenClipboardHistoryHotkeyKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => void;
  setOpenClipboardHistoryHotkey: (value: string) => void;
  togglePassthroughHotkeyInputRef: RefObject<HTMLInputElement | null>;
  togglePassthroughHotkeyRecording: boolean;
  togglePassthroughHotkeyError: string;
  togglePassthroughHotkey: string;
  setTogglePassthroughHotkeyRecording: (value: boolean) => void;
  setTogglePassthroughHotkeyError: (value: string) => void;
  handleTogglePassthroughHotkeyKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => void;
  setTogglePassthroughHotkey: (value: string) => void;
  toggleUiLockHotkeyInputRef: RefObject<HTMLInputElement | null>;
  toggleUiLockHotkeyRecording: boolean;
  toggleUiLockHotkeyError: string;
  toggleUiLockHotkey: string;
  setToggleUiLockHotkeyRecording: (value: boolean) => void;
  setToggleUiLockHotkeyError: (value: string) => void;
  handleToggleUiLockHotkeyKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => void;
  setToggleUiLockHotkey: (value: string) => void;
  agentVoiceInputHotkeyInputRef: RefObject<HTMLInputElement | null>;
  agentVoiceInputHotkeyRecording: boolean;
  agentVoiceInputHotkeyError: string;
  agentVoiceInputHotkey: string;
  setAgentVoiceInputHotkeyRecording: (value: boolean) => void;
  setAgentVoiceInputHotkeyError: (value: string) => void;
  handleAgentVoiceInputHotkeyKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => void;
  setAgentVoiceInputHotkey: (value: string) => void;
  toggleShapeModeHotkeyInputRef: RefObject<HTMLInputElement | null>;
  toggleShapeModeHotkeyRecording: boolean;
  toggleShapeModeHotkeyError: string;
  toggleShapeModeHotkey: string;
  setToggleShapeModeHotkeyRecording: (value: boolean) => void;
  setToggleShapeModeHotkeyError: (value: string) => void;
  handleToggleShapeModeHotkeyKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => void;
  setToggleShapeModeHotkey: (value: string) => void;
}

export function ShortcutSettingsSection(props: ShortcutSettingsSectionProps): ReactElement {
  const { t } = useTranslation();
  const {
    hotkeyInputRef,
    hotkeyRecording,
    hotkeyError,
    hideHotkey,
    setHotkeyRecording,
    setHotkeyError,
    handleHotkeyKeyDown,
    setHideHotkey,

    quitHotkeyInputRef,
    quitHotkeyRecording,
    quitHotkeyError,
    quitHotkey,
    setQuitHotkeyRecording,
    setQuitHotkeyError,
    handleQuitHotkeyKeyDown,
    setQuitHotkey,

    screenshotHotkeyInputRef,
    screenshotHotkeyRecording,
    screenshotHotkeyError,
    screenshotHotkey,
    setScreenshotHotkeyRecording,
    setScreenshotHotkeyError,
    handleScreenshotHotkeyKeyDown,
    setScreenshotHotkey,

    nextSongHotkeyInputRef,
    nextSongHotkeyRecording,
    nextSongHotkeyError,
    nextSongHotkey,
    setNextSongHotkeyRecording,
    setNextSongHotkeyError,
    handleNextSongHotkeyKeyDown,
    setNextSongHotkey,

    playPauseSongHotkeyInputRef,
    playPauseSongHotkeyRecording,
    playPauseSongHotkeyError,
    playPauseSongHotkey,
    setPlayPauseSongHotkeyRecording,
    setPlayPauseSongHotkeyError,
    handlePlayPauseSongHotkeyKeyDown,
    setPlayPauseSongHotkey,

    resetPositionHotkeyInputRef,
    resetPositionHotkeyRecording,
    resetPositionHotkeyError,
    resetPositionHotkey,
    setResetPositionHotkeyRecording,
    setResetPositionHotkeyError,
    handleResetPositionHotkeyKeyDown,
    setResetPositionHotkey,

    toggleTrayHotkeyInputRef,
    toggleTrayHotkeyRecording,
    toggleTrayHotkeyError,
    toggleTrayHotkey,
    setToggleTrayHotkeyRecording,
    setToggleTrayHotkeyError,
    handleToggleTrayHotkeyKeyDown,
    setToggleTrayHotkey,

    showSettingsWindowHotkeyInputRef,
    showSettingsWindowHotkeyRecording,
    showSettingsWindowHotkeyError,
    showSettingsWindowHotkey,
    setShowSettingsWindowHotkeyRecording,
    setShowSettingsWindowHotkeyError,
    handleShowSettingsWindowHotkeyKeyDown,
    setShowSettingsWindowHotkey,

    openClipboardHistoryHotkeyInputRef,
    openClipboardHistoryHotkeyRecording,
    openClipboardHistoryHotkeyError,
    openClipboardHistoryHotkey,
    setOpenClipboardHistoryHotkeyRecording,
    setOpenClipboardHistoryHotkeyError,
    handleOpenClipboardHistoryHotkeyKeyDown,
    setOpenClipboardHistoryHotkey,

    togglePassthroughHotkeyInputRef,
    togglePassthroughHotkeyRecording,
    togglePassthroughHotkeyError,
    togglePassthroughHotkey,
    setTogglePassthroughHotkeyRecording,
    setTogglePassthroughHotkeyError,
    handleTogglePassthroughHotkeyKeyDown,
    setTogglePassthroughHotkey,

    toggleUiLockHotkeyInputRef,
    toggleUiLockHotkeyRecording,
    toggleUiLockHotkeyError,
    toggleUiLockHotkey,
    setToggleUiLockHotkeyRecording,
    setToggleUiLockHotkeyError,
    handleToggleUiLockHotkeyKeyDown,
    setToggleUiLockHotkey,

    agentVoiceInputHotkeyInputRef,
    agentVoiceInputHotkeyRecording,
    agentVoiceInputHotkeyError,
    agentVoiceInputHotkey,
    setAgentVoiceInputHotkeyRecording,
    setAgentVoiceInputHotkeyError,
    handleAgentVoiceInputHotkeyKeyDown,
    setAgentVoiceInputHotkey,
    toggleShapeModeHotkeyInputRef,
    toggleShapeModeHotkeyRecording,
    toggleShapeModeHotkeyError,
    toggleShapeModeHotkey,
    setToggleShapeModeHotkeyRecording,
    setToggleShapeModeHotkeyError,
    handleToggleShapeModeHotkeyKeyDown,
    setToggleShapeModeHotkey,
  } = props;

  type ShortcutSettingsPageKey = 'window' | 'display' | 'agent' | 'capture' | 'clipboard' | 'media';
  const pages: ShortcutSettingsPageKey[] = ['window', 'display', 'agent', 'capture', 'clipboard', 'media'];
  const pageLabels: Record<ShortcutSettingsPageKey, string> = {
    window: t('settings.shortcut.pages.window', { defaultValue: 'Window Control' }),
    display: t('settings.shortcut.pages.display', { defaultValue: 'Display Mode' }),
    agent: t('settings.shortcut.pages.agent', { defaultValue: 'AI' }),
    capture: t('settings.shortcut.pages.capture', { defaultValue: 'Capture' }),
    clipboard: t('settings.shortcut.pages.clipboard', { defaultValue: 'Clipboard' }),
    media: t('settings.shortcut.pages.media', { defaultValue: 'Media Control' }),
  };
  const recordingValue = t('settings.shortcut.common.recordingValue', { defaultValue: 'Press a shortcut combination...' });
  const notSetValue = t('settings.shortcut.common.notSetValue', { defaultValue: 'Not set' });
  const recordingBtn = t('settings.shortcut.common.recordingBtn', { defaultValue: 'Recording' });
  const editBtn = t('settings.shortcut.common.editBtn', { defaultValue: 'Edit' });
  const clearBtn = t('settings.shortcut.common.clearBtn', { defaultValue: 'Clear' });
  const [shortcutPage, setShortcutPage] = useState<ShortcutSettingsPageKey>('window');
  const [pageNavigationExpanded, setPageNavigationExpanded] = useState(false);

  return (
    <div className="max-expand-settings-section">
      <div className="max-expand-settings-title settings-app-title-line">
        <span>{t('settings.labels.shortcut', { defaultValue: 'Shortcuts' })}</span>
        <span className="settings-app-title-sub">- {pageLabels[shortcutPage]}</span>
        <SettingsPageNavigationToggle
          expanded={pageNavigationExpanded}
          label={t(pageNavigationExpanded ? 'settings.navigation.collapse' : 'settings.navigation.expand')}
          onToggle={() => setPageNavigationExpanded((current) => !current)}
        />
      </div>
      <div className="settings-app-pages-layout settings-shortcut-pages-layout">
        <div className="settings-app-page-main">
          {shortcutPage === 'window' && (
            <div className="settings-cards">
              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.shortcut.window.toggleIsland.title', { defaultValue: 'Show/Hide Island Shortcut' })}</div>
                  <div className="settings-card-subtitle">{t('settings.shortcut.window.toggleIsland.hint', { defaultValue: 'Click Edit and press a key combination (e.g., Alt+X, Ctrl+Shift+H)' })}</div>
                </div>
                <div className="settings-hotkey-row">
                  <input
                    ref={hotkeyInputRef}
                    className={`settings-hotkey-input ${hotkeyRecording ? 'recording' : ''}${hotkeyError ? ' error' : ''}`}
                    type="text"
                    readOnly
                    value={hotkeyRecording ? recordingValue : (hideHotkey || notSetValue)}
                    onFocus={() => { setHotkeyRecording(true); setHotkeyError(''); window.api.hotkeySuspend().catch(() => { }); }}
                    onBlur={() => { setHotkeyRecording(false); window.api.hotkeyResume().catch(() => { }); }}
                    onKeyDown={handleHotkeyKeyDown}
                  />
                  <button className="settings-hotkey-btn" type="button" onClick={() => { setHotkeyRecording(true); hotkeyInputRef.current?.focus(); }}>{hotkeyRecording ? recordingBtn : editBtn}</button>
                  {hideHotkey && (
                    <button className="settings-hotkey-btn" type="button" onClick={() => {
                      window.api.hotkeySet('').then((ok) => {
                        if (ok) {
                          setHideHotkey('');
                          setHotkeyError('');
                          setHotkeyRecording(false);
                          hotkeyInputRef.current?.blur();
                        }
                      }).catch(() => { });
                    }}>{clearBtn}</button>
                  )}
                </div>
                {hotkeyError && <div className="settings-hotkey-error">{hotkeyError}</div>}
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.shortcut.window.quitApp.title', { defaultValue: 'Quit Capsule Shortcut' })}</div>
                  <div className="settings-card-subtitle">{t('settings.shortcut.window.quitApp.hint', { defaultValue: 'Press to quit Capsule immediately' })}</div>
                </div>
                <div className="settings-hotkey-row">
                  <input
                    ref={quitHotkeyInputRef}
                    className={`settings-hotkey-input ${quitHotkeyRecording ? 'recording' : ''}${quitHotkeyError ? ' error' : ''}`}
                    type="text"
                    readOnly
                    value={quitHotkeyRecording ? recordingValue : (quitHotkey || notSetValue)}
                    onFocus={() => { setQuitHotkeyRecording(true); setQuitHotkeyError(''); window.api.hotkeySuspend().catch(() => { }); }}
                    onBlur={() => { setQuitHotkeyRecording(false); window.api.hotkeyResume().catch(() => { }); }}
                    onKeyDown={handleQuitHotkeyKeyDown}
                  />
                  <button className="settings-hotkey-btn" type="button" onClick={() => { setQuitHotkeyRecording(true); quitHotkeyInputRef.current?.focus(); }}>{quitHotkeyRecording ? recordingBtn : editBtn}</button>
                  {quitHotkey && (
                    <button className="settings-hotkey-btn" type="button" onClick={() => {
                      window.api.quitHotkeySet('').then((ok) => {
                        if (ok) {
                          setQuitHotkey('');
                          setQuitHotkeyError('');
                          setQuitHotkeyRecording(false);
                          quitHotkeyInputRef.current?.blur();
                        }
                      }).catch(() => { });
                    }}>{clearBtn}</button>
                  )}
                </div>
                {quitHotkeyError && <div className="settings-hotkey-error">{quitHotkeyError}</div>}
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.shortcut.window.resetPosition.title', { defaultValue: 'Reset Position Shortcut' })}</div>
                  <div className="settings-card-subtitle">{t('settings.shortcut.window.resetPosition.hint', { defaultValue: 'Press to reset island to top-center default position' })}</div>
                </div>
                <div className="settings-hotkey-row">
                  <input
                    ref={resetPositionHotkeyInputRef}
                    className={`settings-hotkey-input ${resetPositionHotkeyRecording ? 'recording' : ''}${resetPositionHotkeyError ? ' error' : ''}`}
                    type="text"
                    readOnly
                    value={resetPositionHotkeyRecording ? recordingValue : (resetPositionHotkey || notSetValue)}
                    onFocus={() => { setResetPositionHotkeyRecording(true); setResetPositionHotkeyError(''); window.api.hotkeySuspend().catch(() => { }); }}
                    onBlur={() => { setResetPositionHotkeyRecording(false); window.api.hotkeyResume().catch(() => { }); }}
                    onKeyDown={handleResetPositionHotkeyKeyDown}
                  />
                  <button className="settings-hotkey-btn" type="button" onClick={() => { setResetPositionHotkeyRecording(true); resetPositionHotkeyInputRef.current?.focus(); }}>{resetPositionHotkeyRecording ? recordingBtn : editBtn}</button>
                  {resetPositionHotkey && (
                    <button className="settings-hotkey-btn" type="button" onClick={() => {
                      window.api.resetPositionHotkeySet('').then((ok) => {
                        if (ok) {
                          setResetPositionHotkey('');
                          setResetPositionHotkeyError('');
                          setResetPositionHotkeyRecording(false);
                          resetPositionHotkeyInputRef.current?.blur();
                        }
                      }).catch(() => { });
                    }}>{clearBtn}</button>
                  )}
                </div>
                {resetPositionHotkeyError && <div className="settings-hotkey-error">{resetPositionHotkeyError}</div>}
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.shortcut.window.showConfig.title', { defaultValue: 'Show Settings Window Shortcut' })}</div>
                  <div className="settings-card-subtitle">{t('settings.shortcut.window.showConfig.hint', { defaultValue: 'Only works in standalone mode: press to open the standalone settings window and switch to the Settings page' })}</div>
                </div>
                <div className="settings-hotkey-row">
                  <input
                    ref={showSettingsWindowHotkeyInputRef}
                    className={`settings-hotkey-input ${showSettingsWindowHotkeyRecording ? 'recording' : ''}${showSettingsWindowHotkeyError ? ' error' : ''}`}
                    type="text"
                    readOnly
                    value={showSettingsWindowHotkeyRecording ? recordingValue : (showSettingsWindowHotkey || notSetValue)}
                    onFocus={() => { setShowSettingsWindowHotkeyRecording(true); setShowSettingsWindowHotkeyError(''); window.api.hotkeySuspend().catch(() => { }); }}
                    onBlur={() => { setShowSettingsWindowHotkeyRecording(false); window.api.hotkeyResume().catch(() => { }); }}
                    onKeyDown={handleShowSettingsWindowHotkeyKeyDown}
                  />
                  <button className="settings-hotkey-btn" type="button" onClick={() => { setShowSettingsWindowHotkeyRecording(true); showSettingsWindowHotkeyInputRef.current?.focus(); }}>{showSettingsWindowHotkeyRecording ? recordingBtn : editBtn}</button>
                  {showSettingsWindowHotkey && (
                    <button className="settings-hotkey-btn" type="button" onClick={() => {
                      window.api.showSettingsWindowHotkeySet('').then((ok) => {
                        if (ok) {
                          setShowSettingsWindowHotkey('');
                          setShowSettingsWindowHotkeyError('');
                          setShowSettingsWindowHotkeyRecording(false);
                          showSettingsWindowHotkeyInputRef.current?.blur();
                        }
                      }).catch(() => { });
                    }}>{clearBtn}</button>
                  )}
                </div>
                {showSettingsWindowHotkeyError && <div className="settings-hotkey-error">{showSettingsWindowHotkeyError}</div>}
              </div>

            </div>
          )}

          {shortcutPage === 'display' && (
            <div className="settings-cards">
              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.shortcut.window.toggleTray.title', { defaultValue: 'Show/Hide Tray Icon Shortcut' })}</div>
                  <div className="settings-card-subtitle">{t('settings.shortcut.window.toggleTray.hint', { defaultValue: 'Press to toggle the tray icon visibility' })}</div>
                </div>
                <div className="settings-hotkey-row">
                  <input
                    ref={toggleTrayHotkeyInputRef}
                    className={`settings-hotkey-input ${toggleTrayHotkeyRecording ? 'recording' : ''}${toggleTrayHotkeyError ? ' error' : ''}`}
                    type="text"
                    readOnly
                    value={toggleTrayHotkeyRecording ? recordingValue : (toggleTrayHotkey || notSetValue)}
                    onFocus={() => { setToggleTrayHotkeyRecording(true); setToggleTrayHotkeyError(''); window.api.hotkeySuspend().catch(() => { }); }}
                    onBlur={() => { setToggleTrayHotkeyRecording(false); window.api.hotkeyResume().catch(() => { }); }}
                    onKeyDown={handleToggleTrayHotkeyKeyDown}
                  />
                  <button className="settings-hotkey-btn" type="button" onClick={() => { setToggleTrayHotkeyRecording(true); toggleTrayHotkeyInputRef.current?.focus(); }}>{toggleTrayHotkeyRecording ? recordingBtn : editBtn}</button>
                  {toggleTrayHotkey && (
                    <button className="settings-hotkey-btn" type="button" onClick={() => {
                      window.api.toggleTrayHotkeySet('').then((ok) => {
                        if (ok) {
                          setToggleTrayHotkey('');
                          setToggleTrayHotkeyError('');
                          setToggleTrayHotkeyRecording(false);
                          toggleTrayHotkeyInputRef.current?.blur();
                        }
                      }).catch(() => { });
                    }}>{clearBtn}</button>
                  )}
                </div>
                {toggleTrayHotkeyError && <div className="settings-hotkey-error">{toggleTrayHotkeyError}</div>}
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.shortcut.window.togglePassthrough.title', { defaultValue: 'Toggle Mouse Passthrough Shortcut' })}</div>
                  <div className="settings-card-subtitle">{t('settings.shortcut.window.togglePassthrough.hint', { defaultValue: 'Press to lock or unlock mouse passthrough; when locked, Dynamic Island will not intercept mouse events' })}</div>
                </div>
                <div className="settings-hotkey-row">
                  <input
                    ref={togglePassthroughHotkeyInputRef}
                    className={`settings-hotkey-input ${togglePassthroughHotkeyRecording ? 'recording' : ''}${togglePassthroughHotkeyError ? ' error' : ''}`}
                    type="text"
                    readOnly
                    value={togglePassthroughHotkeyRecording ? recordingValue : (togglePassthroughHotkey || notSetValue)}
                    onFocus={() => { setTogglePassthroughHotkeyRecording(true); setTogglePassthroughHotkeyError(''); window.api.hotkeySuspend().catch(() => { }); }}
                    onBlur={() => { setTogglePassthroughHotkeyRecording(false); window.api.hotkeyResume().catch(() => { }); }}
                    onKeyDown={handleTogglePassthroughHotkeyKeyDown}
                  />
                  <button className="settings-hotkey-btn" type="button" onClick={() => { setTogglePassthroughHotkeyRecording(true); togglePassthroughHotkeyInputRef.current?.focus(); }}>{togglePassthroughHotkeyRecording ? recordingBtn : editBtn}</button>
                  {togglePassthroughHotkey && (
                    <button className="settings-hotkey-btn" type="button" onClick={() => {
                      window.api.togglePassthroughHotkeySet('').then((ok) => {
                        if (ok) {
                          setTogglePassthroughHotkey('');
                          setTogglePassthroughHotkeyError('');
                          setTogglePassthroughHotkeyRecording(false);
                          togglePassthroughHotkeyInputRef.current?.blur();
                        }
                      }).catch(() => { });
                    }}>{clearBtn}</button>
                  )}
                </div>
                {togglePassthroughHotkeyError && <div className="settings-hotkey-error">{togglePassthroughHotkeyError}</div>}
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.shortcut.window.toggleUiLock.title', { defaultValue: 'Toggle UI State Lock Shortcut' })}</div>
                  <div className="settings-card-subtitle">{t('settings.shortcut.window.toggleUiLock.hint', { defaultValue: 'Press to lock the current UI state. While locked, mouse enter/leave or auto logic will not change state. Press again to unlock' })}</div>
                </div>
                <div className="settings-hotkey-row">
                  <input
                    ref={toggleUiLockHotkeyInputRef}
                    className={`settings-hotkey-input ${toggleUiLockHotkeyRecording ? 'recording' : ''}${toggleUiLockHotkeyError ? ' error' : ''}`}
                    type="text"
                    readOnly
                    value={toggleUiLockHotkeyRecording ? recordingValue : (toggleUiLockHotkey || notSetValue)}
                    onFocus={() => { setToggleUiLockHotkeyRecording(true); setToggleUiLockHotkeyError(''); window.api.hotkeySuspend().catch(() => { }); }}
                    onBlur={() => { setToggleUiLockHotkeyRecording(false); window.api.hotkeyResume().catch(() => { }); }}
                    onKeyDown={handleToggleUiLockHotkeyKeyDown}
                  />
                  <button className="settings-hotkey-btn" type="button" onClick={() => { setToggleUiLockHotkeyRecording(true); toggleUiLockHotkeyInputRef.current?.focus(); }}>{toggleUiLockHotkeyRecording ? recordingBtn : editBtn}</button>
                  {toggleUiLockHotkey && (
                    <button className="settings-hotkey-btn" type="button" onClick={() => {
                      window.api.toggleUiLockHotkeySet('').then((ok) => {
                        if (ok) {
                          setToggleUiLockHotkey('');
                          setToggleUiLockHotkeyError('');
                          setToggleUiLockHotkeyRecording(false);
                          toggleUiLockHotkeyInputRef.current?.blur();
                        }
                      }).catch(() => { });
                    }}>{clearBtn}</button>
                  )}
                </div>
                {toggleUiLockHotkeyError && <div className="settings-hotkey-error">{toggleUiLockHotkeyError}</div>}
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.shortcut.window.toggleShapeMode.title', { defaultValue: 'Toggle Shape Mode Shortcut' })}</div>
                  <div className="settings-card-subtitle">{t('settings.shortcut.window.toggleShapeMode.hint', { defaultValue: 'Press to quickly switch between Notch and Pill shape modes' })}</div>
                </div>
                <div className="settings-hotkey-row">
                  <input
                    ref={toggleShapeModeHotkeyInputRef}
                    className={`settings-hotkey-input ${toggleShapeModeHotkeyRecording ? 'recording' : ''}${toggleShapeModeHotkeyError ? ' error' : ''}`}
                    type="text"
                    readOnly
                    value={toggleShapeModeHotkeyRecording ? recordingValue : (toggleShapeModeHotkey || notSetValue)}
                    onFocus={() => { setToggleShapeModeHotkeyRecording(true); setToggleShapeModeHotkeyError(''); window.api.hotkeySuspend().catch(() => { }); }}
                    onBlur={() => { setToggleShapeModeHotkeyRecording(false); window.api.hotkeyResume().catch(() => { }); }}
                    onKeyDown={handleToggleShapeModeHotkeyKeyDown}
                  />
                  <button className="settings-hotkey-btn" type="button" onClick={() => { setToggleShapeModeHotkeyRecording(true); toggleShapeModeHotkeyInputRef.current?.focus(); }}>{toggleShapeModeHotkeyRecording ? recordingBtn : editBtn}</button>
                  {toggleShapeModeHotkey && (
                    <button className="settings-hotkey-btn" type="button" onClick={() => {
                      window.api.toggleShapeModeHotkeySet('').then((ok) => {
                        if (ok) {
                          setToggleShapeModeHotkey('');
                          setToggleShapeModeHotkeyError('');
                          setToggleShapeModeHotkeyRecording(false);
                          toggleShapeModeHotkeyInputRef.current?.blur();
                        }
                      }).catch(() => { });
                    }}>{clearBtn}</button>
                  )}
                </div>
                {toggleShapeModeHotkeyError && <div className="settings-hotkey-error">{toggleShapeModeHotkeyError}</div>}
              </div>

            </div>
          )}

          {shortcutPage === 'agent' && (
            <div className="settings-cards">
              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.shortcut.window.agentVoiceInput.title', { defaultValue: 'Agent Voice Input Shortcut' })}</div>
                  <div className="settings-card-subtitle">{t('settings.shortcut.window.agentVoiceInput.hint', { defaultValue: 'Hold this shortcut to trigger Agent voice input; it closes automatically on release' })}</div>
                </div>
                <div className="settings-hotkey-row">
                  <input
                    ref={agentVoiceInputHotkeyInputRef}
                    className={`settings-hotkey-input ${agentVoiceInputHotkeyRecording ? 'recording' : ''}${agentVoiceInputHotkeyError ? ' error' : ''}`}
                    type="text"
                    readOnly
                    value={agentVoiceInputHotkeyRecording ? recordingValue : (agentVoiceInputHotkey || notSetValue)}
                    onFocus={() => { setAgentVoiceInputHotkeyRecording(true); setAgentVoiceInputHotkeyError(''); window.api.hotkeySuspend().catch(() => { }); }}
                    onBlur={() => { setAgentVoiceInputHotkeyRecording(false); window.api.hotkeyResume().catch(() => { }); }}
                    onKeyDown={handleAgentVoiceInputHotkeyKeyDown}
                  />
                  <button className="settings-hotkey-btn" type="button" onClick={() => { setAgentVoiceInputHotkeyRecording(true); agentVoiceInputHotkeyInputRef.current?.focus(); }}>{agentVoiceInputHotkeyRecording ? recordingBtn : editBtn}</button>
                  {agentVoiceInputHotkey && (
                    <button className="settings-hotkey-btn" type="button" onClick={() => {
                      window.api.agentVoiceInputHotkeySet('').then((ok) => {
                        if (ok) {
                          setAgentVoiceInputHotkey('');
                          setAgentVoiceInputHotkeyError('');
                          setAgentVoiceInputHotkeyRecording(false);
                          agentVoiceInputHotkeyInputRef.current?.blur();
                        }
                      }).catch(() => { });
                    }}>{clearBtn}</button>
                  )}
                </div>
                {agentVoiceInputHotkeyError && <div className="settings-hotkey-error">{agentVoiceInputHotkeyError}</div>}
              </div>
            </div>
          )}

          {shortcutPage === 'capture' && (
            <div className="settings-cards">
              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.shortcut.capture.screenshot.title', { defaultValue: 'Area Screenshot Shortcut' })}</div>
                  <div className="settings-card-subtitle">{t('settings.shortcut.capture.screenshot.hint', { defaultValue: 'Press to start area screenshot flow' })}</div>
                </div>
                <div className="settings-hotkey-row">
                  <input
                    ref={screenshotHotkeyInputRef}
                    className={`settings-hotkey-input ${screenshotHotkeyRecording ? 'recording' : ''}${screenshotHotkeyError ? ' error' : ''}`}
                    type="text"
                    readOnly
                    value={screenshotHotkeyRecording ? recordingValue : (screenshotHotkey || notSetValue)}
                    onFocus={() => { setScreenshotHotkeyRecording(true); setScreenshotHotkeyError(''); window.api.hotkeySuspend().catch(() => { }); }}
                    onBlur={() => { setScreenshotHotkeyRecording(false); window.api.hotkeyResume().catch(() => { }); }}
                    onKeyDown={handleScreenshotHotkeyKeyDown}
                  />
                  <button className="settings-hotkey-btn" type="button" onClick={() => { setScreenshotHotkeyRecording(true); screenshotHotkeyInputRef.current?.focus(); }}>{screenshotHotkeyRecording ? recordingBtn : editBtn}</button>
                  {screenshotHotkey && (
                    <button className="settings-hotkey-btn" type="button" onClick={() => {
                      window.api.screenshotHotkeySet('').then((ok) => {
                        if (ok) {
                          setScreenshotHotkey('');
                          setScreenshotHotkeyError('');
                          setScreenshotHotkeyRecording(false);
                          screenshotHotkeyInputRef.current?.blur();
                        }
                      }).catch(() => { });
                    }}>{clearBtn}</button>
                  )}
                </div>
                {screenshotHotkeyError && <div className="settings-hotkey-error">{screenshotHotkeyError}</div>}
              </div>
            </div>
          )}

          {shortcutPage === 'clipboard' && (
            <div className="settings-cards">
              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.shortcut.window.openClipboardHistory.title', { defaultValue: 'Open Clipboard History Shortcut' })}</div>
                  <div className="settings-card-subtitle">{t('settings.shortcut.window.openClipboardHistory.hint', { defaultValue: 'Press to open Dynamic Island and jump directly to Clipboard History' })}</div>
                </div>
                <div className="settings-hotkey-row">
                  <input
                    ref={openClipboardHistoryHotkeyInputRef}
                    className={`settings-hotkey-input ${openClipboardHistoryHotkeyRecording ? 'recording' : ''}${openClipboardHistoryHotkeyError ? ' error' : ''}`}
                    type="text"
                    readOnly
                    value={openClipboardHistoryHotkeyRecording ? recordingValue : (openClipboardHistoryHotkey || notSetValue)}
                    onFocus={() => { setOpenClipboardHistoryHotkeyRecording(true); setOpenClipboardHistoryHotkeyError(''); window.api.hotkeySuspend().catch(() => { }); }}
                    onBlur={() => { setOpenClipboardHistoryHotkeyRecording(false); window.api.hotkeyResume().catch(() => { }); }}
                    onKeyDown={handleOpenClipboardHistoryHotkeyKeyDown}
                  />
                  <button className="settings-hotkey-btn" type="button" onClick={() => { setOpenClipboardHistoryHotkeyRecording(true); openClipboardHistoryHotkeyInputRef.current?.focus(); }}>{openClipboardHistoryHotkeyRecording ? recordingBtn : editBtn}</button>
                  {openClipboardHistoryHotkey && (
                    <button className="settings-hotkey-btn" type="button" onClick={() => {
                      window.api.openClipboardHistoryHotkeySet('').then((ok) => {
                        if (ok) {
                          setOpenClipboardHistoryHotkey('');
                          setOpenClipboardHistoryHotkeyError('');
                          setOpenClipboardHistoryHotkeyRecording(false);
                          openClipboardHistoryHotkeyInputRef.current?.blur();
                        }
                      }).catch(() => { });
                    }}>{clearBtn}</button>
                  )}
                </div>
                {openClipboardHistoryHotkeyError && <div className="settings-hotkey-error">{openClipboardHistoryHotkeyError}</div>}
              </div>
            </div>
          )}

          {shortcutPage === 'media' && (
            <div className="settings-cards">
              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.shortcut.media.nextSong.title', { defaultValue: 'Next Song Shortcut' })}</div>
                  <div className="settings-card-subtitle">{t('settings.shortcut.media.nextSong.hint', { defaultValue: 'Trigger system next-track media key' })}</div>
                </div>
                <div className="settings-hotkey-row">
                  <input
                    ref={nextSongHotkeyInputRef}
                    className={`settings-hotkey-input ${nextSongHotkeyRecording ? 'recording' : ''}${nextSongHotkeyError ? ' error' : ''}`}
                    type="text"
                    readOnly
                    value={nextSongHotkeyRecording ? recordingValue : (nextSongHotkey || notSetValue)}
                    onFocus={() => { setNextSongHotkeyRecording(true); setNextSongHotkeyError(''); window.api.hotkeySuspend().catch(() => { }); }}
                    onBlur={() => { setNextSongHotkeyRecording(false); window.api.hotkeyResume().catch(() => { }); }}
                    onKeyDown={handleNextSongHotkeyKeyDown}
                  />
                  <button className="settings-hotkey-btn" type="button" onClick={() => { setNextSongHotkeyRecording(true); nextSongHotkeyInputRef.current?.focus(); }}>{nextSongHotkeyRecording ? recordingBtn : editBtn}</button>
                  {nextSongHotkey && (
                    <button className="settings-hotkey-btn" type="button" onClick={() => {
                      window.api.nextSongHotkeySet('').then((ok) => {
                        if (ok) {
                          setNextSongHotkey('');
                          setNextSongHotkeyError('');
                          setNextSongHotkeyRecording(false);
                          nextSongHotkeyInputRef.current?.blur();
                        }
                      }).catch(() => { });
                    }}>{clearBtn}</button>
                  )}
                </div>
                {nextSongHotkeyError && <div className="settings-hotkey-error">{nextSongHotkeyError}</div>}
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title">{t('settings.shortcut.media.playPause.title', { defaultValue: 'Play/Pause Shortcut' })}</div>
                  <div className="settings-card-subtitle">{t('settings.shortcut.media.playPause.hint', { defaultValue: 'Trigger system play/pause media key' })}</div>
                </div>
                <div className="settings-hotkey-row">
                  <input
                    ref={playPauseSongHotkeyInputRef}
                    className={`settings-hotkey-input ${playPauseSongHotkeyRecording ? 'recording' : ''}${playPauseSongHotkeyError ? ' error' : ''}`}
                    type="text"
                    readOnly
                    value={playPauseSongHotkeyRecording ? recordingValue : (playPauseSongHotkey || notSetValue)}
                    onFocus={() => { setPlayPauseSongHotkeyRecording(true); setPlayPauseSongHotkeyError(''); window.api.hotkeySuspend().catch(() => { }); }}
                    onBlur={() => { setPlayPauseSongHotkeyRecording(false); window.api.hotkeyResume().catch(() => { }); }}
                    onKeyDown={handlePlayPauseSongHotkeyKeyDown}
                  />
                  <button className="settings-hotkey-btn" type="button" onClick={() => { setPlayPauseSongHotkeyRecording(true); playPauseSongHotkeyInputRef.current?.focus(); }}>{playPauseSongHotkeyRecording ? recordingBtn : editBtn}</button>
                  {playPauseSongHotkey && (
                    <button className="settings-hotkey-btn" type="button" onClick={() => {
                      window.api.playPauseSongHotkeySet('').then((ok) => {
                        if (ok) {
                          setPlayPauseSongHotkey('');
                          setPlayPauseSongHotkeyError('');
                          setPlayPauseSongHotkeyRecording(false);
                          playPauseSongHotkeyInputRef.current?.blur();
                        }
                      }).catch(() => { });
                    }}>{clearBtn}</button>
                  )}
                </div>
                {playPauseSongHotkeyError && <div className="settings-hotkey-error">{playPauseSongHotkeyError}</div>}
              </div>
            </div>
          )}
        </div>

        <SettingsPageNavigation
          activePage={shortcutPage}
          expanded={pageNavigationExpanded}
          pages={pages}
          pageLabels={pageLabels}
          navigationLabel={t('settings.shortcut.pagination')}
          onSelectPage={setShortcutPage}
        />
      </div>
    </div>
  );
}
