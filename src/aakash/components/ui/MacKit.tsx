import React from 'react';
import { Search } from 'lucide-react';

/**
 * Small set of macOS-shaped primitives shared by the portfolio apps.
 * Neutral surfaces, hairline dividers, one accent colour (#0A84FF),
 * 11–13px system type. No card shadows, gradients or pill badges.
 */
export const mac = {
  page: (d: boolean) => (d ? 'bg-[#1e1e20]' : 'bg-[#f4f4f6]'),
  panel: (d: boolean) => (d ? 'bg-[#242426]' : 'bg-white'),
  side: (d: boolean) => (d ? 'bg-black/25' : 'bg-[#e9e9ed]'),
  chrome: (d: boolean) => (d ? 'bg-black/20' : 'bg-[#ececef]'),
  hair: (d: boolean) => (d ? 'border-white/[0.10]' : 'border-black/[0.09]'),
  text: (d: boolean) => (d ? 'text-neutral-100' : 'text-neutral-900'),
  dim: (d: boolean) => (d ? 'text-neutral-400' : 'text-neutral-500'),
  hover: (d: boolean) => (d ? 'hover:bg-white/[0.05]' : 'hover:bg-black/[0.035]'),
  active: (d: boolean) => (d ? 'bg-[#0A84FF]/25' : 'bg-[#0A84FF]/12'),
  field: (d: boolean) =>
    d
      ? 'bg-black/25 border-white/[0.12] text-neutral-100 placeholder:text-neutral-500'
      : 'bg-white border-black/[0.14] text-neutral-900 placeholder:text-neutral-400'
};

interface SidebarLabelProps {
  children: React.ReactNode;
}

export const SidebarLabel: React.FC<SidebarLabelProps> = ({ children }) => (
  <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.06em] text-neutral-500 dark:text-neutral-400">
    {children}
  </p>
);

interface SidebarRowProps {
  isDark: boolean;
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  count?: number | string;
  children: React.ReactNode;
}

export const SidebarRow: React.FC<SidebarRowProps> = ({ isDark, active, onClick, icon, count, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`mx-1.5 mb-0.5 flex h-[26px] items-center gap-1.5 rounded-md pl-2 pr-1.5 text-[12px] transition-colors ${
      active
        ? isDark
          ? 'bg-white/[0.13] text-white'
          : 'bg-black/[0.09] text-black'
        : `${mac.hover(isDark)} ${mac.text(isDark)}`
    }`}
  >
    {icon && <span className={`shrink-0 ${active ? 'text-[#0A84FF]' : mac.dim(isDark)}`}>{icon}</span>}
    <span className="flex-1 truncate text-left">{children}</span>
    {count !== undefined && (
      <span className={`shrink-0 text-[10.5px] tabular-nums ${mac.dim(isDark)}`}>{count}</span>
    )}
  </button>
);

interface SearchFieldProps {
  isDark: boolean;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  width?: string;
}

export const SearchField: React.FC<SearchFieldProps> = ({
  isDark,
  value,
  onChange,
  placeholder = 'Search',
  width = 'w-32'
}) => (
  <div
    className={`flex h-6 items-center gap-1.5 rounded-md border px-2 ${width} ${
      isDark ? 'border-white/[0.10] bg-white/[0.06]' : 'border-black/[0.10] bg-white'
    }`}
  >
    <Search className={`h-3 w-3 shrink-0 ${mac.dim(isDark)}`} />
    <input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      spellCheck={false}
      className={`w-full bg-transparent text-[11px] outline-none ${mac.text(isDark)} placeholder:text-neutral-500`}
    />
  </div>
);

interface SegmentedProps {
  isDark: boolean;
  value: string;
  options: { id: string; label: string }[];
  onChange: (id: string) => void;
}

export const Segmented: React.FC<SegmentedProps> = ({ isDark, value, options, onChange }) => (
  <div
    className={`flex items-center gap-0.5 rounded-md p-0.5 ${
      isDark ? 'bg-white/[0.07]' : 'bg-black/[0.06]'
    }`}
  >
    {options.map((option) => (
      <button
        key={option.id}
        type="button"
        onClick={() => onChange(option.id)}
        className={`h-[22px] rounded-[5px] px-2.5 text-[11px] transition-colors ${
          value === option.id
            ? isDark
              ? 'bg-white/[0.16] font-medium text-white'
              : 'bg-white font-medium text-black shadow-sm'
            : mac.dim(isDark)
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

interface ListRowProps {
  isDark: boolean;
  active?: boolean;
  onClick?: () => void;
  thumb?: string;
  thumbClass?: string;
  title: string;
  subtitle?: string;
  meta?: string;
  trailing?: React.ReactNode;
}

export const ListRow: React.FC<ListRowProps> = ({
  isDark,
  active,
  onClick,
  thumb,
  thumbClass = 'h-8 w-8',
  title,
  subtitle,
  meta,
  trailing
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex w-full items-center gap-2.5 border-b px-3 py-2 text-left transition-colors ${mac.hair(isDark)} ${
      active ? mac.active(isDark) : mac.hover(isDark)
    }`}
  >
    {thumb !== undefined && (
      <span
        className={`${thumbClass} shrink-0 overflow-hidden rounded-[5px] border ${mac.hair(isDark)} ${
          isDark ? 'bg-black/50' : 'bg-neutral-200'
        }`}
      >
        {thumb && <img src={thumb} alt="" loading="lazy" className="h-full w-full object-cover object-top" />}
      </span>
    )}
    <span className="min-w-0 flex-1">
      <span className={`block truncate text-[12px] leading-tight ${mac.text(isDark)}`}>{title}</span>
      {subtitle && (
        <span className={`mt-0.5 block truncate text-[10.5px] leading-tight ${mac.dim(isDark)}`}>
          {subtitle}
        </span>
      )}
    </span>
    {meta && <span className={`shrink-0 text-[10.5px] tabular-nums ${mac.dim(isDark)}`}>{meta}</span>}
    {trailing}
  </button>
);

interface SectionProps {
  isDark: boolean;
  label: string;
  children: React.ReactNode;
  className?: string;
}

export const DocSection: React.FC<SectionProps> = ({ isDark, label, children, className = '' }) => (
  <section className={className}>
    <h3 className={`mb-1.5 text-[10px] font-semibold uppercase tracking-[0.07em] ${mac.dim(isDark)}`}>
      {label}
    </h3>
    {children}
  </section>
);

interface MetaRowProps {
  isDark: boolean;
  label: string;
  children: React.ReactNode;
}

export const MetaRow: React.FC<MetaRowProps> = ({ isDark, label, children }) => (
  <div className={`flex items-start gap-4 border-t px-4 py-[7px] text-[12px] ${mac.hair(isDark)}`}>
    <span className={`w-[110px] shrink-0 ${mac.dim(isDark)}`}>{label}</span>
    <span className={`min-w-0 flex-1 ${mac.text(isDark)}`}>{children}</span>
  </div>
);

/** The action row at the bottom of a Mac sheet/panel. */
export const ButtonBar: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex items-center justify-end gap-2">{children}</div>
);

interface MacButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isDark: boolean;
  variant?: 'default' | 'primary';
}

export const MacButton: React.FC<MacButtonProps> = ({ isDark, variant = 'default', className = '', ...rest }) => (
  <button
    type="button"
    {...rest}
    className={`flex h-7 items-center justify-center gap-1.5 rounded-md px-3 text-[11.5px] font-medium transition-colors ${
      variant === 'primary'
        ? 'bg-[#0A84FF] text-white hover:bg-[#0a7ae8]'
        : `border ${mac.hair(isDark)} ${mac.text(isDark)} ${
            isDark ? 'bg-white/[0.06] hover:bg-white/[0.12]' : 'bg-white hover:bg-neutral-100'
          }`
    } ${className}`}
  />
);
