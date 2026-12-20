



import { describe, expect, it } from 'vitest';
import { render, text, value } from '../../../../../maxExpand/test/componentHarness';
import { SettingsTab } from '../SettingsTab';

describe('SettingsTab', () => {
  it('渲染展开页样式和翻译标签', () => {
    const tree = render(SettingsTab);
    expect(value(tree, 'div', 'className')).toBe('expand-tab-panel');
    expect(text(tree)).toBe('expanded.settingsTab.label');
  });
});
