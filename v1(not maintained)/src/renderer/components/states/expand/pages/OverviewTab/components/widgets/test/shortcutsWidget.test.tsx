



import { describe, expect, it, vi } from 'vitest';

import { byClass, elements, invoke, text } from '../../../../../../test/tree';

import { ShortcutsWidget } from '../ShortcutsWidget';
import type { TreeElement } from '../../../../../../test/tree';
// 状态 hook 在此测试直接调用；浅比较由 Zustand 负责，保留选择器输入。
vi.mock('zustand/react/shallow', () => ({ useShallow: (selector: unknown) => selector }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }) }));

const model = vi.hoisted(() => ({ setExpandTab: vi.fn() }));
vi.mock('../../../../../../../../store/slices', () => ({ default: () => model }));
function fixture() { return { apps: [{ id: 1, name: 'Editor', path: 'editor.exe', iconBase64: 'base64' }, { id: 2, name: 'Browser', path: 'browser.exe', iconBase64: null }], dragIndex: 0, dragOverIndex: 1, onOpenApp: vi.fn(), onDragStart: vi.fn(), onDragOver: vi.fn(), onDrop: vi.fn(), onDragEnd: vi.fn() }; }
describe('ShortcutsWidget', () => {
  it('renders app icons, drag state and forwards each drag operation', () => { const props = fixture(); const root = ((ShortcutsWidget(props) as TreeElement)); const items = elements(root).filter((node) => String(node.props.className).startsWith('ov-dash-app-item')); expect(items[0].props.className).toContain('dragging'); expect(items[1].props.className).toContain('drag-over'); expect(byClass(root, 'ov-dash-app-icon').props.src).toBe('data:image/png;base64,base64'); expect(byClass(root, 'ov-dash-app-icon-placeholder')).toBeDefined(); invoke(items[0], 'onClick'); expect(props.onOpenApp).toHaveBeenCalledWith('editor.exe'); const event = {}; invoke(items[1], 'onDragStart', event); invoke(items[1], 'onDragOver', event); invoke(items[1], 'onDrop', event); invoke(items[1], 'onDragEnd'); expect(props.onDragStart).toHaveBeenCalledWith(event, 1); expect(props.onDragOver).toHaveBeenCalledWith(event, 1); expect(props.onDrop).toHaveBeenCalledWith(event, 1); expect(props.onDragEnd).toHaveBeenCalledOnce(); });
  it('renders empty shortcuts and opens edit page', () => { const props = fixture(); props.apps = []; const root = ((ShortcutsWidget(props) as TreeElement)); expect(text(root)).toContain('overview.shortcuts.emptyHint'); invoke(byClass(root, 'ov-dash-apps-title'), 'onClick'); expect(model.setExpandTab).toHaveBeenCalledWith('tools'); });
});
