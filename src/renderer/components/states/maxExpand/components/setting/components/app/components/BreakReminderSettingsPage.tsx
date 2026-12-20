

/**
 * @file BreakReminderSettingsPage.tsx
       
 */

import { useEffect, useState, useCallback } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SvgIcon, normalizeSvgIconPath } from '../../../../../../../../utils/SvgIcon';

const BREAK_REMINDER_STORE_KEY = 'break-reminder-items';

interface BreakReminderItem {
  id: string;
  name: string;
  intervalMinutes: number;
  enabled: boolean;
  icon?: string;
}

const BREAK_REMINDER_ICON_OPTIONS: { key: string; src: string }[] = [
  { key: 'PROLONGED_SITTING', src: SvgIcon.PROLONGED_SITTING },
  { key: 'DRINKING_WATER', src: SvgIcon.DRINKING_WATER },
];

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getDefaultReminders(t: (key: string, opts?: Record<string, string>) => string): BreakReminderItem[] {
  return [
    { id: generateId(), name: t('settings.breakReminder.defaultSedentary', { defaultValue: 'Get Up and Move' }), intervalMinutes: 30, enabled: true, icon: SvgIcon.PROLONGED_SITTING },
    { id: generateId(), name: t('settings.breakReminder.defaultHydration', { defaultValue: 'Drink Water' }), intervalMinutes: 60, enabled: true, icon: SvgIcon.DRINKING_WATER },
  ];
}

export function BreakReminderSettingsPage(): ReactElement {
  const { t } = useTranslation();
  const [items, setItems] = useState<BreakReminderItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [openPickerId, setOpenPickerId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(BREAK_REMINDER_STORE_KEY).then((value: unknown) => {
      if (cancelled) return;
      if (Array.isArray(value)) {
        const loaded = value as BreakReminderItem[];
        const needsMigration = loaded.some((item) => !item.icon || normalizeSvgIconPath(item.icon) !== item.icon);
        if (needsMigration) {
          const migrated = loaded.map((item) => ({ ...item, icon: normalizeSvgIconPath(item.icon || SvgIcon.PROLONGED_SITTING) }));
          setItems(migrated);
          window.api.storeWrite(BREAK_REMINDER_STORE_KEY, migrated).catch(() => { });
        } else {
          setItems(loaded);
        }
      } else if (value === null || value === undefined) {
        const defaults = getDefaultReminders(t);
        setItems(defaults);
        window.api.storeWrite(BREAK_REMINDER_STORE_KEY, defaults).catch(() => { });
      }
      setLoaded(true);
    }).catch(() => {
      if (!cancelled) {
        const defaults = getDefaultReminders(t);
        setItems(defaults);
        setLoaded(true);
      }
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = useCallback((next: BreakReminderItem[]) => {
    setItems(next);
    window.api.storeWrite(BREAK_REMINDER_STORE_KEY, next).catch(() => { });
  }, []);

  const handleAdd = (): void => {
    const next: BreakReminderItem[] = [...items, { id: generateId(), name: '', intervalMinutes: 30, enabled: true, icon: SvgIcon.PROLONGED_SITTING }];
    persist(next);
  };

  const handleDelete = (id: string): void => {
    persist(items.filter((item) => item.id !== id));
  };

  const handleChange = (id: string, field: keyof BreakReminderItem, value: string | number | boolean): void => {
    persist(items.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const handleResetDefaults = (): void => {
    persist(getDefaultReminders(t));
  };

  if (!loaded) return <div className="max-expand-settings-section" />;

  return (
    <div className="max-expand-settings-section">
      <div className="settings-cards">
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.breakReminder.listTitle', { defaultValue: 'Reminders' })}</div>
            <div className="settings-card-subtitle">{t('settings.breakReminder.listHint', { defaultValue: 'When enabled, a break reminder notification will appear at the set interval.' })}</div>
          </div>

          <div className="settings-card-inline-row">
            <button type="button" className="settings-lyrics-source-btn active" onClick={handleAdd}>
              {t('settings.breakReminder.addBtn', { defaultValue: 'Add Reminder' })}
            </button>
            <button type="button" className="settings-lyrics-source-btn" onClick={handleResetDefaults}>
              {t('settings.breakReminder.resetBtn', { defaultValue: 'Reset Defaults' })}
            </button>
          </div>

          {items.length === 0 ? (
            <div className="settings-card-subtitle" style={{ textAlign: 'center', padding: '12px 0' }}>
              {t('settings.breakReminder.emptyHint', { defaultValue: 'No reminders yet. Click the button above to add one.' })}
            </div>
          ) : (
            <div className="break-reminder-list">
              {items.map((item) => (
                <div key={item.id} className="break-reminder-item">
                  <div className="break-reminder-row">
                    <button
                      type="button"
                      className="break-reminder-icon-current"
                      onClick={() => setOpenPickerId(openPickerId === item.id ? null : item.id)}
                    >
                      <img src={item.icon || SvgIcon.BREAK} alt="" width={18} height={18} className="break-reminder-icon-img" />
                    </button>
                    <input
                      className="break-reminder-name"
                      type="text"
                      value={item.name}
                      placeholder={t('settings.breakReminder.nameLabel', { defaultValue: 'Name' })}
                      onChange={(e) => handleChange(item.id, 'name', e.target.value)}
                    />
                    <input
                      className="break-reminder-interval"
                      type="number"
                      min={1}
                      max={1440}
                      value={item.intervalMinutes}
                      title={t('settings.breakReminder.intervalLabel', { defaultValue: 'Interval (min)' })}
                      onChange={(e) => {
                        const v = Math.max(1, Math.min(1440, Math.round(Number(e.target.value) || 1)));
                        handleChange(item.id, 'intervalMinutes', v);
                      }}
                    />
                    <span className="break-reminder-unit">min</span>
                    <label className="break-reminder-capsule">
                      <input
                        type="checkbox"
                        checked={item.enabled}
                        onChange={(e) => handleChange(item.id, 'enabled', e.target.checked)}
                      />
                      <span className="break-reminder-capsule-track" />
                    </label>
                    <button
                      type="button"
                      className="break-reminder-delete"
                      title={t('settings.breakReminder.deleteBtn', { defaultValue: 'Delete' })}
                      onClick={() => handleDelete(item.id)}
                    >
                      <img src={SvgIcon.DELETE} alt="" width={14} height={14} className="break-reminder-icon-img" />
                    </button>
                  </div>
                  <div className={`break-reminder-icon-dropdown-wrap${openPickerId === item.id ? ' open' : ''}`}>
                    <div className="break-reminder-icon-dropdown">
                      {BREAK_REMINDER_ICON_OPTIONS.map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          className={`break-reminder-icon-btn${item.icon === opt.src ? ' active' : ''}`}
                          onClick={() => { handleChange(item.id, 'icon', opt.src); setOpenPickerId(null); }}
                        >
                          <img src={opt.src} alt="" width={20} height={20} className="break-reminder-icon-img" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
