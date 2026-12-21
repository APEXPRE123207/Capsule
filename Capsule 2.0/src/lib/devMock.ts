// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
// Dev-only browser preview mock. Only imported when `import.meta.env.DEV` and
// `window.__TAURI__` is absent; tree-shaken out of production Tauri builds.

const SAMPLE_COVER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0ea5e9"/>
          <stop offset="50%" stop-color="#6366f1"/>
          <stop offset="100%" stop-color="#ec4899"/>
        </linearGradient>
      </defs>
      <rect width="200" height="200" rx="32" fill="url(#g)"/>
      <circle cx="100" cy="100" r="52" fill="rgba(0,0,0,0.28)"/>
      <circle cx="100" cy="100" r="18" fill="rgba(255,255,255,0.88)"/>
    </svg>`
  );

const SAMPLE_LYRICS = [
  '[00:00.00] Drifting through the neon skyline tonight',
  '[00:06.00] Every bassline paints the edges in light',
  '[00:12.00] Soft glass glowing at the top of the screen',
  '[00:18.00] Keeping things crisp, effortless, and clean',
  '[00:24.00] No heavy bloat running deep in the dark',
  '[00:30.00] Just smooth spring motion and a reactive spark',
  '[00:36.00] Scroll right through your music, weather, and tools',
  '[00:42.00] Built from scratch by your very own rules',
].join('\n');

const mockSettings: Record<string, unknown> = {
  showIntro: false,
  firstLaunch: false,
  shapeMode: 'pill',
  accent: '#ffffff',
  opacity: 100,
  clickToExpand: true,
  autoCollapse: false,
  lightsEnabled: true,
  lightsColorMode: 'album',
  lightsOrbitRing: true,
  lightsBorderBars: false,
  lightsOuterGlow: true,
  lightsWave: true,
  lightsMiniEq: true,
  lightsSpinRing: true,
};

let mockPlaying = true;
let mockPosMs = 12000;
const mockDurationMs = 185000;
let mockLastTick = performance.now();
let mockVolume = 72;
let mockMuted = false;
let mockBrightness = 80;
let mockClip = [
  {
    id: 1,
    text: 'https://github.com/APEXPRE123207',
    timestamp: Date.now() - 120000,
    pinned: true,
    sensitive: false,
  },
  {
    id: 2,
    text: 'sk-demo-1234567890abcdef1234567890',
    timestamp: Date.now() - 60000,
    pinned: false,
    sensitive: true,
  },
  {
    id: 3,
    text: 'Capsule preview clipboard entry',
    timestamp: Date.now() - 15000,
    pinned: false,
    sensitive: false,
  },
];

export async function devMockInvoke<T = unknown>(
  cmd: string,
  args: Record<string, unknown> = {}
): Promise<T> {
  const now = performance.now();
  if (mockPlaying) {
    mockPosMs = (mockPosMs + (now - mockLastTick)) % mockDurationMs;
  }
  mockLastTick = now;

  switch (cmd) {
    case 'get_settings':
      return { ...mockSettings } as T;
    case 'set_setting':
      if (typeof args.key === 'string') mockSettings[args.key] = args.value;
      return true as T;
    case 'set_island_state':
    case 'move_window_delta':
    case 'reset_window_position':
    case 'set_mouse_passthrough':
    case 'hide_window':
    case 'show_window':
    case 'open_url':
    case 'open_file':
    case 'reveal_file':
    case 'open_data_dir':
    case 'set_wallpaper':
    case 'save_text_file':
    case 'copy_screenshot':
    case 'save_screenshot':
      return true as T;
    case 'get_cursor_in_window':
      return true as T;
    case 'get_cursor_pos':
      return { x: 0, y: 0 } as T;
    case 'media_current':
      return {
        active: true,
        appId: 'Spotify.exe',
        title: 'Midnight Telemetry',
        artist: 'Capsule Preview',
        album: 'Clean Room Sessions',
        isPlaying: mockPlaying,
        positionMs: Math.floor(mockPosMs),
        durationMs: mockDurationMs,
        cover: SAMPLE_COVER,
      } as T;
    case 'media_sessions':
      return [
        { appId: 'Spotify.exe', isPlaying: mockPlaying, title: 'Midnight Telemetry' },
        { appId: 'msedge.exe', isPlaying: false, title: 'YouTube Music' },
      ] as T;
    case 'media_control':
      if (args.action === 'toggle') mockPlaying = !mockPlaying;
      else if (args.action === 'seek' && typeof args.valueMs === 'number') mockPosMs = args.valueMs;
      else if (args.action === 'next' || args.action === 'prev') mockPosMs = 0;
      return true as T;
    case 'audio_peak': {
      if (!mockPlaying) return 0.04 as T;
      const t = now / 1000;
      const beat = Math.pow(0.5 + 0.5 * Math.sin(t * 6.2), 2.2);
      const shimmer = 0.16 * (0.5 + 0.5 * Math.sin(t * 17.3));
      return Math.min(1, 0.18 + beat * 0.65 + shimmer) as T;
    }
    case 'audio_get_volume':
      return { level: mockVolume, muted: mockMuted } as T;
    case 'audio_set_volume':
      mockVolume = Number(args.level ?? mockVolume);
      return true as T;
    case 'audio_set_mute':
      mockMuted = Boolean(args.muted);
      return true as T;
    case 'brightness_get':
      return mockBrightness as T;
    case 'brightness_set':
      mockBrightness = Number(args.level ?? mockBrightness);
      return true as T;
    case 'fetch_lyrics':
      return { synced: SAMPLE_LYRICS, plain: SAMPLE_LYRICS, source: 'preview' } as T;
    case 'net_get_json': {
      const url = String(args.url || '');
      if (url.includes('ipwho.is')) {
        return { city: 'Kolkata', latitude: 22.57, longitude: 88.36 } as T;
      }
      if (url.includes('geocoding-api.open-meteo.com')) {
        return {
          results: [
            { name: 'Kolkata', country: 'India', latitude: 22.57, longitude: 88.36 },
            { name: 'Bengaluru', country: 'India', latitude: 12.97, longitude: 77.59 },
          ],
        } as T;
      }
      const d = new Date();
      const days = [0, 1, 2, 3].map((i) => {
        const dt = new Date(d.getTime() + i * 86400000);
        return dt.toISOString().slice(0, 10);
      });
      return {
        current: { temperature_2m: 24, relative_humidity_2m: 58, wind_speed_10m: 11, weather_code: 2 },
        daily: {
          time: days,
          weather_code: [2, 1, 3, 61],
          temperature_2m_min: [18, 19, 17, 16],
          temperature_2m_max: [27, 28, 25, 24],
          precipitation_probability_max: [10, 5, 25, 65],
        },
      } as T;
    }
    case 'translate_text':
      return { text: `[Preview → ${String(args.target || 'en')}] ${String(args.text || '')}`, detectedSource: 'en' } as T;
    case 'system_snapshot': {
      const t = now / 1000;
      return {
        cpu: { usage: 18 + 12 * (0.5 + 0.5 * Math.sin(t * 0.9)), name: 'Preview CPU (12 Cores)', cores: 12, freqMhz: 3800 },
        memory: { used: 6.4 * 1024 ** 3, total: 16 * 1024 ** 3, percent: 40 },
        network: { rxBps: 420000 + 180000 * Math.abs(Math.sin(t)), txBps: 85000 },
        disks: [
          { mount: 'C:\\', total: 512 * 1024 ** 3, used: 260 * 1024 ** 3, free: 252 * 1024 ** 3 },
          { mount: 'W:\\', total: 1024 * 1024 ** 3, used: 410 * 1024 ** 3, free: 614 * 1024 ** 3 },
        ],
        battery: { present: true, percent: 84, charging: true },
        os: { name: 'Windows', version: '11', host: 'CAPSULE-DEV', uptimeSec: 18432 },
      } as T;
    }
    case 'clipboard_list':
      return [...mockClip] as T;
    case 'clipboard_poll':
      return null as T;
    case 'clipboard_write':
      return true as T;
    case 'clipboard_toggle_pin':
      mockClip = mockClip.map((c) => (c.id === args.id ? { ...c, pinned: !c.pinned } : c));
      return [...mockClip] as T;
    case 'clipboard_delete':
      mockClip = mockClip.filter((c) => c.id !== args.id);
      return [...mockClip] as T;
    case 'clipboard_clear':
      mockClip = mockClip.filter((c) => c.pinned);
      return true as T;
    case 'ocr_languages':
      return ['en-US', 'en-GB'] as T;
    case 'ocr_history':
      return [{ id: 1, text: 'Sample extracted text from Windows OCR preview.', timestamp: Date.now() - 50000 }] as T;
    case 'ocr_clear_history':
      return true as T;
    case 'ocr_file':
    case 'ocr_data_url':
      return { id: Date.now(), text: 'Sample OCR result (real Windows OCR runs in Tauri build).', timestamp: Date.now() } as T;
    case 'discover_apps':
      return [
        { name: 'Spotify', path: 'C:\\Apps\\Spotify.lnk', ext: 'lnk' },
        { name: 'Visual Studio Code', path: 'C:\\Apps\\VSCode.lnk', ext: 'lnk' },
        { name: 'Windows Terminal', path: 'C:\\Apps\\Terminal.lnk', ext: 'lnk' },
        { name: 'Microsoft Edge', path: 'C:\\Apps\\Edge.lnk', ext: 'lnk' },
        { name: 'File Explorer', path: 'C:\\Apps\\Explorer.lnk', ext: 'lnk' },
        { name: 'Calculator', path: 'C:\\Apps\\Calc.lnk', ext: 'lnk' },
      ] as T;
    case 'search_files':
      return [
        { name: 'README.md', path: 'W:\\CODE\\My-Apps\\The Capsule\\Capsule 2.0\\README.md', isDir: false, size: 3200, ext: 'md' },
        { name: 'App.tsx', path: 'W:\\CODE\\My-Apps\\The Capsule\\Capsule 2.0\\src\\App.tsx', isDir: false, size: 22400, ext: 'tsx' },
      ] as T;
    case 'pick_files':
      return [] as T;
    case 'pick_folder':
      return null as T;
    case 'file_hash':
      return 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855' as T;
    case 'album_thumbnail':
    case 'asset_url':
      return SAMPLE_COVER as T;
    default:
      return null as T;
  }
}
