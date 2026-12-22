



import { expect, it } from 'vitest';
import { text } from '../../../test/tree';
import { IdleForm } from '../IdleForm';

it('缺少天气描述时显示破折号并保留有效温度', () => {
  const props: Parameters<typeof IdleForm>[0] = {
    timeStr: '12:34', dayStr: 'Tue', weather: { temperature: 21 },
    timerState: 'idle', remainingSeconds: 0, pomodoroRunning: false, pomodoroRemaining: 0,
    isMusicPlaying: false, coverImage: null, isPlaying: false, musicOuterGlowEffectEnabled: true,
    isTimerActive: false, isPomodoroActive: false, p0Count: 0,
    h: 0, m: 0, s: 0, pomodoroM: 0, pomodoroS: 0, r: 0, g: 0, b: 0,
    padZero: (value: number) => String(value).padStart(2, '0'),
    t: ((key: string) => key) as Parameters<typeof IdleForm>[0]['t'],
  };
  expect(text(IdleForm(props))).toContain('—21°');
});
