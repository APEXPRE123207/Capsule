

import type { ReactElement } from 'react';

interface SettingsFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  type?: string;
  onChange: (v: string) => void;
}

export function SettingsField({
  label,
  value,
  placeholder,
  type = 'text',
  onChange,
}: SettingsFieldProps): ReactElement {
  return (
    <label className="settings-field">
      <span className="settings-field-label">{label}</span>
      <input
        className="settings-field-input"
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
