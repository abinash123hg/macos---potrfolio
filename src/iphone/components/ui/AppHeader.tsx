import React from 'react';
import { useOSStore } from '../../store/useOSStore';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  rightAction?: React.ReactNode;
  transparent?: boolean;
}

/** UIKit's back chevron: 12x21, weight 2.7, rounded joins. Lucide's 20px
 *  ChevronLeft at stroke 2.5 is visibly heavier and wider than Apple's. */
const BackChevron: React.FC = () => (
  <svg viewBox="0 0 12 21" width="9" height="16" fill="none" aria-hidden="true">
    <path
      d="M10.4 1.4 1.7 10.5l8.7 9.1"
      stroke="currentColor"
      strokeWidth="2.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * A compact UINavigationBar: 44pt tall, 16pt horizontal inset, 17pt semibold
 * centred title, tinted back label. The previous version ran a 14px title, a
 * heavy Lucide chevron, an always-on bottom border, a title that refreshed the
 * app on tap, and a circular hover-highlighted button in the right slot, all
 * web conventions rather than UIKit ones.
 */
export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  subtitle,
  onBack,
  backLabel = 'Home',
  rightAction,
  transparent = false
}) => {
  const { closeApp, theme } = useOSStore();
  const isDark = theme === 'dark';
  const rootRef = React.useRef<HTMLDivElement>(null);

  /**
   * iOS back goes to the previous screen, never straight past it. An app's inner
   * screens announce themselves on `ios:edge-back` (the same event the left-edge
   * swipe sends); if one of them claims the press, we stay inside the app, and
   * only fall back to Home when there is nothing left to pop.
   */
  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    // Dispatch from this header, so the event only bubbles through the app that
    // owns it, a hidden app kept in the background cannot swallow the press.
    const back = new CustomEvent('ios:edge-back', { bubbles: true, cancelable: true });
    (rootRef.current || window).dispatchEvent(back);
    if (!back.defaultPrevented) closeApp();
  };

  return (
    <div
      ref={rootRef}
      className={`ios-navbar relative shrink-0 select-none ${transparent ? '' : 'ios-navbar--raised'}`}
      style={{ color: isDark ? '#ffffff' : '#1c1c1e' }}
    >
      <button
        type="button"
        onClick={handleBack}
        className="ios-tint relative z-10 -ml-1 flex h-11 items-center gap-1 pl-1 pr-2 text-[17px] tracking-[-0.2px] active:opacity-45"
        aria-label={`Back to ${backLabel}`}
      >
        <BackChevron />
        <span className="max-w-[92px] truncate">{backLabel}</span>
      </button>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex h-11 flex-col items-center justify-center px-[86px]">
        <span className="max-w-full truncate text-[17px] font-semibold leading-tight tracking-[-0.4px]">
          {title}
        </span>
        {subtitle && (
          <span className="mt-[1px] max-w-full truncate text-[11px] leading-none text-white/50">
            {subtitle}
          </span>
        )}
      </div>

      <div className="relative z-10 ml-auto flex h-11 items-center justify-end gap-2">
        {rightAction}
      </div>
    </div>
  );
};
