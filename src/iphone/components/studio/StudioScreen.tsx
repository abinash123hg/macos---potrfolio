import React from 'react';
import { useOSStore } from '../../store/useOSStore';
import { StudioTabBar, StudioTab } from './StudioTabBar';

interface StudioScreenProps {
  children: React.ReactNode;
  /** Bottom tab bar. Three or four tabs is the Studio pattern. */
  tabs?: StudioTab[];
  activeTab?: string;
  onTabChange?: (id: string) => void;
  scrollRef?: React.Ref<HTMLDivElement>;
  className?: string;
  /** Raised when a floating bar (composer, cart) sits above the tab bar. */
  bottomInset?: number;
  /** Pinned above the tab bar: composers, action bars. */
  overlay?: React.ReactNode;
}

/**
 * Root surface for every app in the Studio style.
 *
 * Owns the cool greys (#f5f5f7), the scroll container and the floating pill tab
 * bar, so an app only has to describe its content. The tokens live in
 * `.st-screen` in index.css and flip together for the dark setting, which is
 * what keeps a themed app from turning into a half-lit hybrid.
 */
export const StudioScreen: React.FC<StudioScreenProps> = ({
  children,
  tabs,
  activeTab,
  onTabChange,
  scrollRef,
  className = '',
  bottomInset,
  overlay
}) => {
  /* useOSStore takes no selector: it is a useState/useEffect store, so the whole
     state comes back and the theme is read off it. Passing a selector returned
     the store object itself, which silently left every app in light mode. */
  const { theme } = useOSStore();
  const hasTabs = Boolean(tabs && tabs.length > 0 && activeTab);

  return (
    <div className={`st-screen ${className}`} data-theme={theme === 'dark' ? 'dark' : 'light'}>
      <div ref={scrollRef} className="st-scroll">
        <div
          className="st-page"
          style={{ paddingBottom: bottomInset ?? (hasTabs ? 112 : 28) }}
        >
          {children}
        </div>
      </div>

      {overlay}

      {hasTabs && (
        <StudioTabBar tabs={tabs as StudioTab[]} active={activeTab as string} onChange={onTabChange} />
      )}
    </div>
  );
};
