import React from 'react';

interface IOSSwitchProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  disabled?: boolean;
}

/**
 * The UIKit switch: 51x31 body, a 27pt knob inset 2pt, #34C759 when on and
 * rgba(120,120,128,0.32) when off.
 *
 * The app previously hand-rolled switches as 44x24 pills in Tailwind's
 * emerald-500. Because Settings, Control Center and the wallpaper picker all
 * use switches, that mismatch was the fastest way for a viewer to tell the UI
 * was not iOS.
 */
export const IOSSwitch: React.FC<IOSSwitchProps> = ({ checked, onChange, label, disabled }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={onChange}
    className="relative shrink-0 transition-colors duration-200"
    style={{
      width: 51,
      height: 31,
      borderRadius: 15.5,
      background: checked ? '#34c759' : 'rgba(120, 120, 128, 0.32)',
      opacity: disabled ? 0.5 : 1
    }}
  >
    <span
      className="absolute left-[2px] top-[2px] block rounded-full bg-white transition-transform duration-200"
      style={{
        width: 27,
        height: 27,
        transform: `translateX(${checked ? 20 : 0}px)`,
        boxShadow: '0 3px 8px rgba(0,0,0,0.15), 0 1px 1px rgba(0,0,0,0.16)'
      }}
    />
  </button>
);

export default IOSSwitch;
