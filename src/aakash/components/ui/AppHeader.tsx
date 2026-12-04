import React from 'react';
import { ChevronLeft } from 'lucide-react';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  rightAction?: React.ReactNode;
  transparent?: boolean;
}

/**
 * macOS window toolbar: a 40px row with the section title on the left and
 * actions on the right. The window's own title bar already carries the app
 * name and the traffic lights, so there is no "back to home" chrome here —
 * an explicit `onBack` only appears for in-app navigation.
 */
export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  subtitle,
  onBack,
  backLabel = 'Back',
  rightAction,
  transparent = false
}) => {
  return (
    <div className={`mac-toolbar w-full${transparent ? ' mac-toolbar--transparent' : ''}`}>
      {onBack && (
        <button type="button" onClick={onBack} className="mac-toolbar-back" aria-label={backLabel}>
          <ChevronLeft className="w-4 h-4" />
        </button>
      )}

      <div className="flex-1 min-w-0 flex items-baseline">
        <span className="mac-toolbar-title">{title}</span>
        {subtitle && <span className="mac-toolbar-subtitle">{subtitle}</span>}
      </div>

      {rightAction && <div className="flex items-center gap-1.5 shrink-0">{rightAction}</div>}
    </div>
  );
};
