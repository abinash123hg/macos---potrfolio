import React from 'react';
import { ChevronRight } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/* Headings                                                                   */
/* -------------------------------------------------------------------------- */

interface StudioHeadlineProps {
  title: string;
  caption?: string;
  /** Round action that sits top-right, aligned with the caption. */
  action?: React.ReactNode;
}

export const StudioHeadline: React.FC<StudioHeadlineProps> = ({ title, caption, action }) => (
  <header className="st-headline">
    <div className="st-headline__text">
      <h1 className="st-title">{title}</h1>
      {caption ? <p className="st-caption st-headline__caption">{caption}</p> : null}
    </div>
    {action}
  </header>
);

interface StudioSectionProps {
  title: string;
  action?: { label: string; onClick?: () => void };
  children: React.ReactNode;
  className?: string;
}

export const StudioSection: React.FC<StudioSectionProps> = ({ title, action, children, className = '' }) => (
  <section className={`st-section ${className}`}>
    <div className="st-section__head">
      <h2 className="st-heading">{title}</h2>
      {action ? (
        <button type="button" onClick={action.onClick} className="st-link">
          {action.label}
          <ChevronRight size={13} strokeWidth={2.2} aria-hidden="true" />
        </button>
      ) : null}
    </div>
    {children}
  </section>
);

/* -------------------------------------------------------------------------- */
/* Surfaces                                                                   */
/* -------------------------------------------------------------------------- */

interface StudioCardProps {
  children: React.ReactNode;
  className?: string;
  /** Panel is the smaller radius used for rows and inner blocks. */
  variant?: 'card' | 'panel';
  onClick?: () => void;
  padded?: boolean;
  style?: React.CSSProperties;
}

export const StudioCard: React.FC<StudioCardProps> = ({
  children,
  className = '',
  variant = 'card',
  onClick,
  padded = true,
  style
}) => {
  const base = `${variant === 'card' ? 'st-card' : 'st-panel'} ${padded ? 'st-card__pad' : ''} ${className}`;
  if (!onClick) {
    return (
      <div className={base} style={style}>
        {children}
      </div>
    );
  }
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick();
        }
      }}
      className={`${base} st-card--tap`}
      style={style}
    >
      {children}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Segmented control: white track, pure black selected pill                   */
/* -------------------------------------------------------------------------- */

interface StudioSegmentedProps {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
}

export const StudioSegmented: React.FC<StudioSegmentedProps> = ({
  options,
  value,
  onChange,
  ariaLabel,
  className = ''
}) => (
  <div role="tablist" aria-label={ariaLabel} className={`st-segmented ${className}`}>
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        role="tab"
        aria-selected={option.value === value}
        onClick={() => onChange(option.value)}
        className="st-segment"
      >
        {option.label}
      </button>
    ))}
  </div>
);

/* -------------------------------------------------------------------------- */
/* Chips                                                                      */
/* -------------------------------------------------------------------------- */

interface StudioChipProps {
  children: React.ReactNode;
  active?: boolean;
  icon?: React.ReactNode;
  onClick?: () => void;
}

export const StudioChip: React.FC<StudioChipProps> = ({ children, active, icon, onClick }) => {
  const className = 'st-chip';
  if (!onClick) {
    return (
      <span className={className} data-active={active ? 'true' : undefined}>
        {icon}
        {children}
      </span>
    );
  }
  return (
    <button type="button" onClick={onClick} className={className} data-active={active ? 'true' : undefined}>
      {icon}
      {children}
    </button>
  );
};

/* -------------------------------------------------------------------------- */
/* Switch                                                                     */
/* -------------------------------------------------------------------------- */

interface StudioSwitchProps {
  checked: boolean;
  onChange?: () => void;
  label: string;
}

export const StudioSwitch: React.FC<StudioSwitchProps> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className="st-switch"
  >
    <span className="st-switch__knob" />
  </button>
);

/* -------------------------------------------------------------------------- */
/* Metric strip                                                               */
/* -------------------------------------------------------------------------- */

export interface StudioStat {
  value: string;
  label: string;
}

export const StudioStatStrip: React.FC<{ stats: StudioStat[]; columns?: number }> = ({
  stats,
  columns = 3
}) => (
  <div className="st-statgrid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
    {stats.map((stat) => (
      <div key={stat.label} className="st-stat">
        <span className="st-stat__value">{stat.value}</span>
        <span className="st-stat__label">{stat.label}</span>
      </div>
    ))}
  </div>
);

/* -------------------------------------------------------------------------- */
/* Dashed add tile                                                            */
/* -------------------------------------------------------------------------- */

interface StudioAddButtonProps {
  label: string;
  onClick?: () => void;
  icon?: React.ReactNode;
  height?: number;
}

export const StudioAddButton: React.FC<StudioAddButtonProps> = ({ label, onClick, icon, height = 44 }) => (
  <button type="button" onClick={onClick} className="st-dashed st-add" style={{ height }}>
    {icon ?? <span className="st-add__plus" aria-hidden="true">+</span>}
    <span>{label}</span>
  </button>
);

/* -------------------------------------------------------------------------- */
/* List row                                                                   */
/* -------------------------------------------------------------------------- */

interface StudioRowProps {
  title: React.ReactNode;
  caption?: React.ReactNode;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  onClick?: () => void;
  chevron?: boolean;
}

export const StudioRow: React.FC<StudioRowProps> = ({
  title,
  caption,
  leading,
  trailing,
  onClick,
  chevron = false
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
      className={`st-row ${interactive ? 'st-row--tap' : ''}`}
    >
      {leading ? <span className="st-row__lead">{leading}</span> : null}
      <span className="st-row__body">
        <span className="st-row__title">{title}</span>
        {caption ? <span className="st-row__caption">{caption}</span> : null}
      </span>
      {trailing}
      {chevron && interactive ? (
        <ChevronRight size={15} strokeWidth={2} className="st-row__chevron" aria-hidden="true" />
      ) : null}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Buttons                                                                    */
/* -------------------------------------------------------------------------- */

interface StudioButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'outline' | 'solid' | 'ghost';
  icon?: React.ReactNode;
  className?: string;
  full?: boolean;
}

export const StudioButton: React.FC<StudioButtonProps> = ({
  children,
  onClick,
  variant = 'outline',
  icon,
  className = '',
  full
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`st-btn ${variant === 'solid' ? 'st-btn--solid' : ''} ${
      variant === 'ghost' ? 'st-btn--ghost' : ''
    } ${full ? 'w-full' : ''} ${className}`}
  >
    {icon}
    <span>{children}</span>
  </button>
);

/* -------------------------------------------------------------------------- */
/* Round icon action                                                          */
/* -------------------------------------------------------------------------- */

export const StudioIconButton: React.FC<{
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
}> = ({ children, label, onClick }) => (
  <button type="button" onClick={onClick} className="st-iconbtn" aria-label={label}>
    {children}
  </button>
);

/* -------------------------------------------------------------------------- */
/* Empty state                                                                */
/* -------------------------------------------------------------------------- */

export const StudioEmpty: React.FC<{ title: string; caption?: string }> = ({ title, caption }) => (
  <div className="st-empty">
    <span className="st-empty__title">{title}</span>
    {caption ? <span className="st-empty__caption">{caption}</span> : null}
  </div>
);
