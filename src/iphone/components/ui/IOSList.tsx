import React from 'react';

/**
 * Grouped inset list, the single most recognisable structure in iOS.
 *
 * Every app in this project was built from the same bordered-card recipe
 * (`bg-zinc-900/80 border border-white/10 rounded-3xl shadow-sm`). iOS has no
 * such thing: it uses #1C1C1E rows inside one 10px-radius group, with 0.33pt
 * separators that start at the text inset and no shadows anywhere.
 */

interface IOSListProps {
  header?: string;
  footer?: string;
  children: React.ReactNode;
  className?: string;
}

export const IOSList: React.FC<IOSListProps> = ({ header, footer, children, className = '' }) => (
  <section className={`w-full ${className}`}>
    {header && (
      <h2 className="px-4 pb-1.5 text-[13px] font-normal uppercase tracking-[0.02em] text-white/50">
        {header}
      </h2>
    )}
    <div className="ios-group">{children}</div>
    {footer && <p className="px-4 pt-1.5 text-[13px] leading-snug text-white/40">{footer}</p>}
  </section>
);

export const ChevronRightGlyph: React.FC = () => (
  <svg viewBox="0 0 7 12" width="7" height="12" fill="none" aria-hidden="true" className="shrink-0">
    <path
      d="M1 1.2 5.9 6 1 10.8"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.32"
    />
  </svg>
);

interface IOSListRowProps {
  title: string;
  icon?: React.ReactNode;
  iconBackground?: string;
  value?: React.ReactNode;
  trailing?: React.ReactNode;
  onClick?: () => void;
  /** Drops the chevron for rows that are not navigable. */
  chevron?: boolean;
  /** Shifts the separator to the text inset when the row leads with an icon. */
  insetSeparator?: boolean;
}

export const IOSListRow: React.FC<IOSListRowProps> = ({
  title,
  icon,
  iconBackground,
  value,
  trailing,
  onClick,
  chevron = true,
  insetSeparator
}) => {
  const interactive = typeof onClick === 'function';
  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        interactive
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      className={`ios-row ios-row--inset ${interactive ? 'active:bg-white/5 cursor-pointer' : ''}`}
      style={insetSeparator === false ? { paddingLeft: 16 } : { paddingLeft: icon ? 16 : 16 }}
    >
      {icon && (
        <span
          className="flex h-[29px] w-[29px] shrink-0 items-center justify-center rounded-[7px] text-white"
          style={{ background: iconBackground || 'rgba(120,120,128,0.32)' }}
        >
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{title}</span>
      {value != null && <span className="ios-row__value shrink-0">{value}</span>}
      {trailing}
      {chevron && interactive && <ChevronRightGlyph />}
    </div>
  );
};

export default IOSList;
