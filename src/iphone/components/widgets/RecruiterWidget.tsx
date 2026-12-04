﻿﻿﻿import React from 'react';
import { WidgetSize } from '../../data/widgetsRegistry';
import { CheckCircle2 } from 'lucide-react';
import { useOSStore } from '../../store/useOSStore';
import { PORTFOLIO_DATA } from '../../data/portfolio';

interface RecruiterWidgetProps {
  size: WidgetSize;
}

export const RecruiterWidget: React.FC<RecruiterWidgetProps> = ({ size }) => {
  const { setActiveApp, theme } = useOSStore();
  const isDark = theme === 'dark';

  const handleOpenRecruiter = () => {
    setActiveApp('recruiter');
  };

  const primary = isDark ? 'text-white' : 'text-zinc-900';
  const muted = isDark ? 'text-zinc-400' : 'text-zinc-600';
  const chip = isDark ? 'bg-white/5 border-white/10' : 'bg-zinc-100/90 border-zinc-200';
  const cgpaShort = PORTFOLIO_DATA.personal.cgpa.split(' /')[0];

  const shellProps = {
    onClick: handleOpenRecruiter,
    role: 'button' as const,
    tabIndex: 0,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleOpenRecruiter();
      }
    },
    'aria-label': 'Open Recruiter Quick Glance — Abinash Swain portfolio summary',
    className:
      'w-full h-full px-3.5 py-3 flex flex-col justify-between select-none cursor-pointer hover:opacity-95 transition-opacity overflow-hidden',
  };

  const statusChip = (
    <span className="px-1.5 py-[1px] rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center gap-[3px] shrink-0">
      <CheckCircle2 className="w-[11px] h-[11px]" aria-hidden="true" />
      Open for 2027
    </span>
  );

  // iOS small widget (2 columns) — only room for the headline facts.
  if (size === 'small') {
    return (
      <div {...shellProps}>
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" aria-hidden="true" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 truncate">Recruiter</span>
        </div>

        <div className="min-w-0">
          <div className={`text-[15px] font-bold leading-tight truncate ${primary}`}>Abinash Swain</div>
          <div className={`text-[10px] mt-0.5 truncate ${muted}`}>B.Tech CSE (AI &amp; ML)</div>
          <div className={`text-[13px] font-extrabold font-mono mt-1.5 ${primary}`}>CGPA {cgpaShort}</div>
        </div>

        <span className="self-start px-1.5 py-[1px] rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 truncate max-w-full">
          Open for 2027 Roles
        </span>
      </div>
    );
  }

  // iOS medium widget (4 columns) — headline facts plus the quick metrics row.
  return (
    <div {...shellProps}>
      <div className="flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" aria-hidden="true" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 truncate">
            Recruiter Quick Glance
          </span>
        </div>
        {statusChip}
      </div>

      <div className="flex items-end justify-between gap-3 min-w-0">
        <div className="min-w-0">
          <h2 className={`text-[14px] font-bold leading-tight truncate ${primary}`}>Abinash Swain</h2>
          <p className={`text-[11px] truncate ${muted}`}>B.Tech CSE (AI &amp; Machine Learning)</p>
        </div>
        <div className="text-right shrink-0">
          <span className={`text-[13px] font-extrabold font-mono ${primary}`}>CGPA {cgpaShort}</span>
          <span className={`text-[10px] block ${muted}`}>Centurion Univ.</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 text-center">
        <div className={`px-1.5 py-[3px] rounded-lg border ${chip}`}>
          <span className={`text-[10px] block ${muted}`}>Focus</span>
          <span className={`text-[11px] font-bold ${primary}`}>RAG / Agents</span>
        </div>
        <div className={`px-1.5 py-[3px] rounded-lg border ${chip}`}>
          <span className={`text-[10px] block ${muted}`}>Graduation</span>
          <span className={`text-[11px] font-bold ${primary}`}>May 2027</span>
        </div>
        <div className={`px-1.5 py-[3px] rounded-lg border ${chip}`}>
          <span className={`text-[10px] block ${muted}`}>Location</span>
          <span className={`text-[11px] font-bold ${primary}`}>Odisha, IN</span>
        </div>
      </div>
    </div>
  );
};
