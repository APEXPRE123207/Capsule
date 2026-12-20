

export type ThemeMode = 'dark' | 'light' | 'system';

export interface ThemeTransitionOrigin {
  x: number;
  y: number;
}

const darkMq = window.matchMedia('(prefers-color-scheme: dark)');

let currentMode: ThemeMode = 'dark';

let initialized = false;

function getVisualTheme(mode: ThemeMode): 'dark' | 'light' {
  return mode === 'system' ? (darkMq.matches ? 'dark' : 'light') : mode;
}

function applyVisualTheme(mode: ThemeMode): void {
  document.documentElement.setAttribute('data-theme', getVisualTheme(mode));
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function applyVisualThemeWithTransition(
  mode: ThemeMode,
  origin: ThemeTransitionOrigin | undefined,
  previousVisualTheme: 'dark' | 'light',
): void {
  const nextVisualTheme = getVisualTheme(mode);
  const startViewTransition = document.startViewTransition;

  if (!origin || previousVisualTheme === nextVisualTheme || !startViewTransition || prefersReducedMotion()) {
    applyVisualTheme(mode);
    return;
  }

  const transition = startViewTransition.call(document, () => applyVisualTheme(mode));
  void transition.ready.then(() => {
    const x = Math.max(0, Math.min(origin.x, window.innerWidth));
    const y = Math.max(0, Math.min(origin.y, window.innerHeight));
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    const animationOptions: KeyframeAnimationOptions & { pseudoElement: string } = {
      duration: 520,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'both',
      pseudoElement: '::view-transition-new(root)',
    };

    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${radius}px at ${x}px ${y}px)`,
        ],
      },
      animationOptions,
    );
  }).catch(() => { });
}

function onSystemThemeChange(): void {
  if (currentMode === 'system') {
    applyVisualTheme('system');
  }
}

export async function initTheme(): Promise<void> {
  try {
    const mode = (await window.api.themeModeGet()) as ThemeMode;
    currentMode = mode === 'dark' || mode === 'light' || mode === 'system' ? mode : 'dark';
  } catch {
    currentMode = 'dark';
  }
  applyVisualTheme(currentMode);

  if (initialized) return;
  initialized = true;

  darkMq.addEventListener('change', onSystemThemeChange);

  window.api.onSettingsChanged((channel: string, value: unknown) => {
    if (channel === 'theme:mode') {
      const mode = value as string;
      const safe: ThemeMode = mode === 'dark' || mode === 'light' || mode === 'system' ? mode : 'dark';
      currentMode = safe;
      applyVisualTheme(safe);
    }
  });
}

export async function setThemeMode(mode: ThemeMode, origin?: ThemeTransitionOrigin): Promise<void> {
  const previousVisualTheme = getVisualTheme(currentMode);
  currentMode = mode;
  applyVisualThemeWithTransition(mode, origin, previousVisualTheme);
  await window.api.themeModeSet(mode);
}

export function getThemeMode(): ThemeMode {
  return currentMode;
}
