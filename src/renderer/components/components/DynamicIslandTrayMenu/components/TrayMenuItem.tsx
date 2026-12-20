

import type { ReactElement } from 'react';

interface TrayMenuItemProps {

  label: string;

  checked?: boolean;

  disabled?: boolean;

  danger?: boolean;

  onSelect: () => void;
}

export function TrayMenuItem({ label, checked, disabled = false, danger = false, onSelect }: TrayMenuItemProps): ReactElement {
  const isCheckbox = checked !== undefined;
  return (
    <button
      type="button"
      className={`tray-menu-item${danger ? ' tray-menu-item-danger' : ''}`}
      role={isCheckbox ? 'menuitemcheckbox' : 'menuitem'}
      aria-checked={isCheckbox ? checked : undefined}
      disabled={disabled}
      onClick={onSelect}
    >
      <span className="tray-menu-item-label">{label}</span>
      {checked && <span className="tray-menu-item-check" aria-hidden="true" />}
    </button>
  );
}
