import React from 'react';
import { motion } from 'motion/react';

export interface StudioTab {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface StudioTabBarProps {
  tabs: StudioTab[];
  active: string;
  onChange?: (id: string) => void;
}

/**
 * Floating frosted pill bar: 16pt off each edge, sitting 18pt above the home
 * indicator, 6pt of padding, 44pt tall targets. The selected tab is a soft grey
 * capsule, never a filled accent, which is the whole point of the Studio bar.
 */
export const StudioTabBar: React.FC<StudioTabBarProps> = ({ tabs, active, onChange }) => (
  <nav className="st-tabbar" aria-label="Sections">
    {tabs.map((tab) => {
      const selected = tab.id === active;
      return (
        <button
          key={tab.id}
          type="button"
          aria-current={selected ? 'page' : undefined}
          onClick={() => onChange?.(tab.id)}
          className="st-tab"
        >
          {selected && (
            <motion.span
              layoutId="studio-tab-pill"
              className="st-tab__pill"
              transition={{ type: 'spring', stiffness: 520, damping: 38, mass: 0.7 }}
            />
          )}
          <span className="st-tab__icon" aria-hidden="true">
            {tab.icon}
          </span>
          <span className="st-tab__label">{tab.label}</span>
        </button>
      );
    })}
  </nav>
);
