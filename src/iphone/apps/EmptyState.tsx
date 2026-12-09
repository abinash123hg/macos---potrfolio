import React from 'react';
import { ChevronLeft, Smartphone } from 'lucide-react';
import { StudioScreen, StudioTopBar, StudioButton } from '../components/studio';
import { useOSStore } from '../store/useOSStore';

interface EmptyStateProps {
  title?: string;
  message?: string;
  onAction?: () => void;
  actionLabel?: string;
}

/**
 * A screen for an app that has no content of its own. Kept quiet: an outlined
 * module mark, the title, one line of what it would hold, and the way back.
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'Not built yet',
  message = 'This module exists in the shell but has no content of its own.',
  onAction,
  actionLabel = 'Back to Home'
}) => {
  const { closeApp } = useOSStore();

  return (
    <StudioScreen>
      <StudioTopBar />
      <div className="flex flex-col items-center gap-4" style={{ paddingTop: 54 }}>
        <span
          className="st-dashed flex items-center justify-center"
          style={{ width: 84, height: 84, borderRadius: 24, color: 'var(--st-muted)' }}
          aria-hidden="true"
        >
          <Smartphone size={30} strokeWidth={1.5} />
        </span>

        <h1 className="st-title" style={{ fontSize: 22, textAlign: 'center' }}>
          {title}
        </h1>
        <p className="st-caption" style={{ maxWidth: 260, textAlign: 'center' }}>
          {message}
        </p>

        <div style={{ paddingTop: 8, width: '100%', maxWidth: 280 }}>
          <StudioButton full variant="solid" onClick={onAction ?? closeApp} icon={<ChevronLeft size={16} strokeWidth={2} />}>
            {actionLabel}
          </StudioButton>
        </div>
      </div>
    </StudioScreen>
  );
};

export default EmptyState;
