import React from 'react';
import { WidgetSize } from '../../data/widgetsRegistry';
import { useOSStore } from '../../store/useOSStore';
import { PORTFOLIO_DATA } from '../../data/portfolio';

interface RecruiterWidgetProps {
  size: WidgetSize;
}

/**
 * iOS widgets are typography, not chrome: a small app title, one large value,
 * then plain columns. The previous version stacked an uppercase tracked label,
 * bordered pills and a monospace figure, which read as a web card pasted onto
 * the wallpaper.
 */
export const RecruiterWidget: React.FC<RecruiterWidgetProps> = ({ size }) => {
  const { setActiveApp, theme } = useOSStore();
  const isDark = theme === 'dark';

  const open = () => setActiveApp('recruiter');

  const primary = isDark ? 'text-white' : 'text-zinc-900';
  const secondary = isDark ? 'text-white/60' : 'text-zinc-600';
  const cgpaShort = PORTFOLIO_DATA.personal.cgpa.split(' /')[0];

  const shellProps = {
    onClick: open,
    role: 'button' as const,
    tabIndex: 0,
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open();
      }
    },
    'aria-label': 'Open Recruiter, portfolio summary',
    className: 'w-full h-full flex flex-col justify-between select-none cursor-pointer overflow-hidden'
  };

  const title = (
    <div className="flex items-center justify-between gap-2">
      <span className={`text-[12px] font-semibold tracking-[-0.01em] ${secondary}`}>Recruiter</span>
      <span className={`flex items-center gap-1 text-[11px] font-medium ${secondary}`}>
        <span
          aria-hidden="true"
          style={{ width: 6, height: 6, borderRadius: 999, background: '#30D158', flex: '0 0 auto' }}
        />
        Open to roles
      </span>
    </div>
  );

  if (size === 'small') {
    return (
      <div {...shellProps} style={{ padding: '13px 14px' }}>
        {title}
        <div className="min-w-0">
          <div className={`truncate text-[16px] font-semibold leading-tight tracking-[-0.02em] ${primary}`}>
            Abinash Swain
          </div>
          <div className={`truncate text-[11px] ${secondary}`}>B.Tech CSE, AI and ML</div>
        </div>
        <div className="min-w-0">
          <span className={`text-[20px] font-semibold leading-none tracking-[-0.03em] ${primary}`}>
            {cgpaShort}
          </span>
          <span className={`ml-1 text-[11px] ${secondary}`}>CGPA</span>
        </div>
      </div>
    );
  }

  return (
    <div {...shellProps} style={{ padding: '14px 16px' }}>
      {title}

      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className={`truncate text-[17px] font-semibold leading-tight tracking-[-0.02em] ${primary}`}>
            Abinash Swain
          </h2>
          <p className={`truncate text-[11px] ${secondary}`}>B.Tech CSE, Artificial Intelligence and ML</p>
        </div>
        <div className="shrink-0 text-right">
          <span className={`text-[17px] font-semibold leading-none tracking-[-0.02em] ${primary}`}>
            {cgpaShort}
          </span>
          <span className={`block text-[10px] ${secondary}`}>CGPA</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'Focus', value: 'RAG and agents' },
          { label: 'Graduating', value: 'May 2027' },
          { label: 'Based', value: 'Odisha, IN' }
        ].map((metric) => (
          <div key={metric.label} className="min-w-0">
            <span className={`block text-[10px] ${secondary}`}>{metric.label}</span>
            <span className={`block truncate text-[11px] font-medium ${primary}`}>{metric.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
