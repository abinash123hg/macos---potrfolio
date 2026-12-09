import React from 'react';
import { useOSStore } from '../../store/useOSStore';

interface StudioTopBarProps {
  onBack?: () => void;
  backLabel?: string;
  actions?: React.ReactNode;
}

const BackChevron: React.FC = () => (
  <svg viewBox="0 0 12 21" width="8" height="14" fill="none" aria-hidden="true">
    <path
      d="M10.4 1.4 1.7 10.5l8.7 9.1"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Studio apps have no navigation bar: the page carries its own headline and the
 * only chrome is a quiet back affordance plus up to two round actions. Leaving
 * Home is still one press, and the edge-swipe contract is unchanged, so an inner
 * screen that has somewhere to pop claims the press first.
 */
export const StudioTopBar: React.FC<StudioTopBarProps> = ({ onBack, backLabel = 'Home', actions }) => {
  const { closeApp } = useOSStore();
  const rootRef = React.useRef<HTMLDivElement>(null);

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    const back = new CustomEvent('ios:edge-back', { bubbles: true, cancelable: true });
    (rootRef.current || window).dispatchEvent(back);
    if (!back.defaultPrevented) closeApp();
  };

  return (
    <div ref={rootRef} className="st-topbar">
      <button type="button" onClick={handleBack} className="st-back" aria-label={`Back to ${backLabel}`}>
        <BackChevron />
        <span>{backLabel}</span>
      </button>
      {actions ? <div className="st-topbar__actions">{actions}</div> : null}
    </div>
  );
};
