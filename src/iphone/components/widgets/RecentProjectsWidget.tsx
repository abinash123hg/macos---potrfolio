import React from 'react';
import { WidgetSize } from '../../data/widgetsRegistry';
import { FolderGit2, ArrowUpRight } from 'lucide-react';
import { useOSStore } from '../../store/useOSStore';
import { PORTFOLIO_DATA } from '../../data/portfolio';

interface RecentProjectsWidgetProps {
  size: WidgetSize;
}

export const RecentProjectsWidget: React.FC<RecentProjectsWidgetProps> = ({ size }) => {
  const { setActiveApp, selectProject, theme } = useOSStore();
  const isDark = theme === 'dark';
  const primary = isDark ? 'text-white' : 'text-zinc-900';
  const muted = isDark ? 'text-zinc-400' : 'text-zinc-600';
  const rowSurface = isDark ? 'bg-white/5 hover:bg-white/10 border-white/5' : 'bg-black/[0.04] hover:bg-black/[0.08] border-black/[0.08]';
  const badgeSurface = isDark ? 'bg-white/10 text-zinc-300' : 'bg-black/[0.06] text-zinc-700';

  const projects = PORTFOLIO_DATA.projects.slice(0, 3).map((p) => ({
    id: p.id,
    name: p.title.replace(/\s*\(.*\)$/, ''),
    desc: p.tagline,
    badge: p.metrics[0]?.value ?? p.technologies[0]
  }));

  const handleOpen = (projId: string) => {
    selectProject(projId);
    setActiveApp('projects');
  };

  return (
    <div className="w-full h-full p-4 flex flex-col justify-between select-none">
      <div className="flex items-center justify-between">
        <div className={`flex items-center gap-1.5 text-xs font-bold ${primary}`}>
          <FolderGit2 className="w-4 h-4 text-sky-400" />
          <span>Recent Projects</span>
        </div>
        <button
          onClick={() => setActiveApp('projects')}
          className="text-[10px] text-sky-400 font-medium hover:underline"
        >
          All ({PORTFOLIO_DATA.projects.length}) →
        </button>
      </div>

      <div className="space-y-1.5 my-1">
        {projects.slice(0, size === 'large' ? 3 : 2).map((proj, i) => (
          <div
            key={proj.id}
            onClick={() => handleOpen(proj.id)}
            className={`${i === 1 ? 'ios-widget-trim-2 ' : ''}flex items-center justify-between p-2 rounded-xl transition-colors cursor-pointer border group ${rowSurface}`}
          >
            <div>
              <div className={`text-[11px] font-bold ${primary} flex items-center gap-1`}>
                <span>{proj.name}</span>
                <ArrowUpRight className="w-3 h-3 text-zinc-400 group-hover:text-sky-400 transition-colors" />
              </div>
              <div className={`text-[9px] ${muted} truncate max-w-[170px]`}>{proj.desc}</div>
            </div>
            <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-md ${badgeSurface}`}>
              {proj.badge}
            </span>
          </div>
        ))}
      </div>

      <div className={`ios-widget-trim text-[9px] ${muted} text-center`}>
        Tap to open live project benchmarks & source code
      </div>
    </div>
  );
};
