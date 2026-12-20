

/**
 * @file guideContentConfig.ts
       
 */

import type { TFunction } from 'i18next';
import { SvgIcon } from '../../../../utils/SvgIcon';

export interface GuidePage {
  icon?: string;
  imageSrc?: string;
  interactive?: 'basic' | 'music' | 'tools' | 'settings';
  actionPrompt?: 'auth';
  title: string;
  desc: string;
  tips?: { text: string }[];
}

export type MiniIslandDemo = 'scroll' | 'hover' | 'click' | 'retract';

export interface InteractionCard {
  iconSrc: string;
  title: string;
  desc: string;
  demo: MiniIslandDemo;
}

export type MiniMusicDemo = 'smtc' | 'lyrics' | 'karaoke';

export interface MusicCard {
  iconSrc: string;
  title: string;
  desc: string;
  demo: MiniMusicDemo;
}

export type MiniToolDemo = 'todo' | 'ai' | 'timer' | 'pomodoro';

export interface ToolCard {
  iconSrc: string;
  title: string;
  desc: string;
  demo: MiniToolDemo;
}

export type MiniSettingDemo = 'theme' | 'opacity' | 'position' | 'autostart' | 'shortcut';

export interface SettingCard {
  iconSrc: string;
  title: string;
  desc: string;
  demo: MiniSettingDemo;
}

export function getSampleLyrics(t: TFunction): string[] {
  return [
    t('guide.mini.music.sampleLyrics.0', { defaultValue: 'This is a sample lyric line' }),
    t('guide.mini.music.sampleLyrics.1', { defaultValue: 'Music is floating in the air' }),
    t('guide.mini.music.sampleLyrics.2', { defaultValue: 'The melody gently echoes' }),
  ];
}

export function getSettingCards(t: TFunction): SettingCard[] {
  return [
    {
      iconSrc: SvgIcon.THEME,
      title: t('guide.settingCards.theme.title', { defaultValue: 'Theme Switch' }),
      desc: t('guide.settingCards.theme.desc', { defaultValue: 'Freely switch between dark, light, and system theme.' }),
      demo: 'theme',
    },
    {
      iconSrc: SvgIcon.LAYOUT,
      title: t('guide.settingCards.opacity.title', { defaultValue: 'Opacity Adjustment' }),
      desc: t('guide.settingCards.opacity.desc', { defaultValue: 'Customize the background opacity of Dynamic Island.' }),
      demo: 'opacity',
    },
    {
      iconSrc: SvgIcon.MOVE,
      title: t('guide.settingCards.position.title', { defaultValue: 'Position Fine-tune' }),
      desc: t('guide.settingCards.position.desc', { defaultValue: 'Adjust horizontal and vertical offset at screen top.' }),
      demo: 'position',
    },
    {
      iconSrc: SvgIcon.SHORTCUT_KEY,
      title: t('guide.settingCards.autostart.title', { defaultValue: 'Auto Start' }),
      desc: t('guide.settingCards.autostart.desc', { defaultValue: 'Set whether Dynamic Island starts automatically with system.' }),
      demo: 'autostart',
    },
    {
      iconSrc: SvgIcon.SHORTCUT_KEY,
      title: t('guide.settingCards.shortcut.title', { defaultValue: 'Shortcuts' }),
      desc: t('guide.settingCards.shortcut.desc', { defaultValue: 'Control Dynamic Island quickly with global shortcuts.' }),
      demo: 'shortcut',
    },
  ];
}

export function getToolCards(t: TFunction): ToolCard[] {
  return [
    {
      iconSrc: SvgIcon.TASK_MANAGER,
      title: t('guide.toolCards.todo.title', { defaultValue: 'Todo' }),
      desc: t('guide.toolCards.todo.desc', { defaultValue: 'Manage your todo list in the expanded panel.' }),
      demo: 'todo',
    },
    {
      iconSrc: SvgIcon.TRANSLATION,
      title: t('guide.toolCards.ai.title', { defaultValue: 'OCR & Translation' }),
      desc: t('guide.toolCards.ai.desc', { defaultValue: 'Extract text from screenshots and translate instantly.' }),
      demo: 'ai',
    },
    {
      iconSrc: SvgIcon.TIMER,
      title: t('guide.toolCards.timer.title', { defaultValue: 'Countdown & Timer' }),
      desc: t('guide.toolCards.timer.desc', { defaultValue: 'Set countdowns or events and track important moments precisely.' }),
      demo: 'timer',
    },
    {
      iconSrc: SvgIcon.POMODORO,
      title: t('guide.toolCards.pomodoro.title', { defaultValue: 'Pomodoro Focus' }),
      desc: t('guide.toolCards.pomodoro.desc', { defaultValue: 'Stay productive with Pomodoro focus sessions.' }),
      demo: 'pomodoro',
    },
  ];
}

export function getMusicCards(t: TFunction): MusicCard[] {
  return [
    {
      iconSrc: SvgIcon.SMTC,
      title: t('guide.musicCards.smtc.title', { defaultValue: 'SMTC Auto Detection' }),
      desc: t('guide.musicCards.smtc.desc', { defaultValue: 'Automatically identifies active music source and syncs playback info.' }),
      demo: 'smtc',
    },
    {
      iconSrc: SvgIcon.LRC,
      title: t('guide.musicCards.lyrics.title', { defaultValue: 'Lyrics Matching & Sync' }),
      desc: t('guide.musicCards.lyrics.desc', { defaultValue: 'Auto-matches multi-source lyrics and scrolls current lines in real time.' }),
      demo: 'lyrics',
    },
    {
      iconSrc: SvgIcon.MUSIC,
      title: t('guide.musicCards.karaoke.title', { defaultValue: 'Karaoke Sweep Mode' }),
      desc: t('guide.musicCards.karaoke.desc', { defaultValue: 'Supports word-by-word highlight karaoke lyric display.' }),
      demo: 'karaoke',
    },
  ];
}

export function getInteractionCards(t: TFunction): InteractionCard[] {
  return [
    {
      iconSrc: SvgIcon.INTERACTION,
      title: t('guide.interactionCards.scroll.title', { defaultValue: 'Basic Interaction' }),
      desc: t('guide.interactionCards.scroll.desc', { defaultValue: 'Scroll the mouse wheel over Dynamic Island to switch states.' }),
      demo: 'scroll',
    },
    {
      iconSrc: SvgIcon.LAYOUT,
      title: t('guide.interactionCards.hover.title', { defaultValue: 'Hover to Expand' }),
      desc: t('guide.interactionCards.hover.desc', { defaultValue: 'Hover over Dynamic Island to expand the preview panel.' }),
      demo: 'hover',
    },
    {
      iconSrc: SvgIcon.SCREENSHOT,
      title: t('guide.interactionCards.click.title', { defaultValue: 'Click Action' }),
      desc: t('guide.interactionCards.click.desc', { defaultValue: 'Click Dynamic Island to open the full control panel.' }),
      demo: 'click',
    },
    {
      iconSrc: SvgIcon.HIDE,
      title: t('guide.interactionCards.retract.title', { defaultValue: 'Auto Retract' }),
      desc: t('guide.interactionCards.retract.desc', { defaultValue: 'Move cursor away from Dynamic Island to retract to idle state.' }),
      demo: 'retract',
    },
  ];
}

export function getGuidePages(t: TFunction, showAuthPrompt: boolean): GuidePage[] {
  const pages: GuidePage[] = [
    {
      imageSrc: '../capsule_logo.png',
      title: t('guide.welcome.title', { defaultValue: 'Welcome to Capsule' }),
      desc: t('guide.welcome.desc', {
        defaultValue: 'A Windows desktop floating widget inspired by Apple Dynamic Island,\nmaking your desktop more vivid and productive.',
      }),
    },
    {
      interactive: 'basic',
      title: t('guide.sections.basic.title', { defaultValue: 'Basic Interaction' }),
      desc: t('guide.sections.basic.desc', { defaultValue: 'Use your mouse to interact with Dynamic Island and unlock different states.' }),
    },
    {
      interactive: 'music',
      title: t('guide.sections.music.title', { defaultValue: 'Music & Lyrics' }),
      desc: t('guide.sections.music.desc', { defaultValue: 'Automatically detects playing music and shows synced lyrics in real time.' }),
    },
    {
      interactive: 'tools',
      title: t('guide.sections.tools.title', { defaultValue: 'Useful Tools' }),
      desc: t('guide.sections.tools.desc', { defaultValue: 'A variety of practical features are integrated in the expanded panel.' }),
    },
    {
      interactive: 'settings',
      title: t('guide.sections.settings.title', { defaultValue: 'Personalization' }),
      desc: t('guide.sections.settings.desc', { defaultValue: 'Customize your Dynamic Island experience in settings.' }),
    },
    {
      actionPrompt: 'auth',
      icon: SvgIcon.USER,
      title: t('guide.sections.auth.title', { defaultValue: 'Account Service' }),
      desc: t('guide.sections.auth.desc', { defaultValue: 'Log in or register now to enable cross-device sync and account management.' }),
      tips: [
        { text: t('guide.sections.auth.tipSync', { defaultValue: 'After login, your profile can be synced.' }) },
        { text: t('guide.sections.auth.tipMode', { defaultValue: 'You can use the General Market feature.' }) },
      ],
    },
  ];
  if (!showAuthPrompt) {
    return pages.filter((page) => page.actionPrompt !== 'auth');
  }
  return pages;
}
