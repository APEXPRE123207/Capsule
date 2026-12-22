

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { CalculatorIcon } from '../../../../../../utils/SvgIcon';
import { CALC_SIDEBAR_NAV_ITEMS } from '../config/calculatorConfig';
import type { CalcMode } from '../types/calculatorTypes';

interface CalculatorSidebarProps {

  activeMode: CalcMode;

  collapsed: boolean;

  onSwitchMode: (mode: CalcMode) => void;

  onToggleCollapse: () => void;
}

export function CalculatorSidebar({
  activeMode,
  collapsed,
  onSwitchMode,
  onToggleCollapse,
}: CalculatorSidebarProps): ReactElement {
  const { t } = useTranslation();

  return (
    <nav className={`calc-sidebar-nav${collapsed ? '' : ' calc-sidebar-nav-expanded'}`} aria-label={t('maxExpand.nav.calculator')}>
      {CALC_SIDEBAR_NAV_ITEMS.map((item) => (
        <button
          key={item.mode}
          type="button"
          className={`calc-sidebar-nav-btn${activeMode === item.mode ? ' calc-sidebar-nav-btn-active' : ''}`}
          onClick={() => onSwitchMode(item.mode)}
          onMouseDown={(event) => event.preventDefault()}
          title={t(item.labelKey, { defaultValue: item.defaultLabel })}
          aria-label={t(item.labelKey)}
          aria-pressed={activeMode === item.mode}
        >
          <img src={item.icon} alt="" className="calc-sidebar-nav-icon" />
          <span className="calc-sidebar-nav-label">
            {t(item.labelKey, { defaultValue: item.defaultLabel })}
          </span>
        </button>
      ))}

      <button
        type="button"
        className="calc-sidebar-nav-btn calc-sidebar-toggle-btn"
        aria-expanded={!collapsed}
        aria-label={t(collapsed ? 'calculator.sidebar.expand' : 'calculator.sidebar.collapse')}
        onClick={onToggleCollapse}
        onMouseDown={(event) => event.preventDefault()}
        title={collapsed
          ? t('calculator.sidebar.expand', { defaultValue: 'Expand' })
          : t('calculator.sidebar.collapse', { defaultValue: 'Collapse' })
        }
      >
        <img
          src={collapsed ? CalculatorIcon.EXPAND : CalculatorIcon.COLLAPSE}
          alt=""
          className="calc-sidebar-nav-icon"
        />
      </button>
    </nav>
  );
}
