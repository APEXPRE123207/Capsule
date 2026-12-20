




export type HotkeyAction = 'hide' | 'quit' | 'screenshot' | 'next-song' | 'play-pause-song' | 'reset-position' | 'toggle-tray' | 'show-settings-window' | 'open-clipboard-history' | 'toggle-passthrough' | 'toggle-ui-lock' | 'agent-voice-input' | 'toggle-shape-mode';


export interface HotkeyBinding {
  key: HotkeyAction;
  value: string;
}

export const IGNORED_HOTKEY_KEYS = ['Control', 'Alt', 'Shift', 'Meta'];

export const HOTKEY_KEY_MAP: Record<string, string> = {
  ' ': 'Space', ArrowUp: 'Up', ArrowDown: 'Down',
  ArrowLeft: 'Left', ArrowRight: 'Right',
  Escape: 'Escape', Enter: 'Return', Backspace: 'Backspace',
  Delete: 'Delete', Tab: 'Tab', Home: 'Home', End: 'End',
  PageUp: 'PageUp', PageDown: 'PageDown', Insert: 'Insert',
};
