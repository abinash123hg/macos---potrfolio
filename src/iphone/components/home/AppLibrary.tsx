import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Search, X } from 'lucide-react';
import { APPS_REGISTRY } from '../../data/appsRegistry';
import { AppDefinition } from '../../types';
import { HomeIconAppearance } from '../../store/useOSStore';
import { IconSurface } from './IconSurface';

const NAME_STYLE: React.CSSProperties = {
  color: '#ffffff',
  textShadow: '0 1px 2px rgba(0,0,0,0.8)'
};

interface AppLibraryProps {
  appearance: HomeIconAppearance;
  onOpenApp: (id: AppDefinition['id']) => void;
}

/** Last home-screen page: every app in one flat grid, no group boxes or drill-down. */
export const AppLibrary: React.FC<AppLibraryProps> = ({ appearance, onOpenApp }) => {
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return APPS_REGISTRY;
    return APPS_REGISTRY.filter(
      (app) =>
        app.name.toLowerCase().includes(q) ||
        (app.subtitle || '').toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div
      className="ios-app-library relative h-full min-w-0 flex-1 flex flex-col"
      data-testid="app-library"
      style={{
        background: 'rgba(8,8,12,0.26)',
        backdropFilter: 'blur(36px) saturate(160%)',
        WebkitBackdropFilter: 'blur(36px) saturate(160%)'
      }}
    >
      <div className="shrink-0 px-1 pt-1 pb-2">
        <div className="relative flex items-center">
          <Search className="absolute left-3 w-[15px] h-[15px] text-white/60 pointer-events-none" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="App Library"
            aria-label="Search App Library"
            data-testid="app-library-search"
            className="w-full h-[36px] pl-9 pr-8 rounded-[12px] bg-black/25 backdrop-blur-xl border border-white/15 text-[13px] text-white placeholder-white/55 focus:outline-none focus:border-white/35"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 w-5 h-5 rounded-full bg-white/20 flex items-center justify-center"
            >
              <X className="w-3 h-3 text-white" />
            </button>
          )}
        </div>
      </div>

      <div
        className="flex-1 min-h-0 overflow-y-auto px-1 pb-3"
        style={{ overscrollBehavior: 'contain', scrollbarWidth: 'none' }}
      >
        <h2 className="text-[26px] leading-none font-bold tracking-tight mb-3">App Library</h2>
        {visible.length === 0 ? (
          <p className="text-center text-[13px] text-white/60 pt-10">No apps found</p>
        ) : (
          <motion.div
            key={query.trim() ? 'filtered' : 'all'}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="grid grid-cols-4 gap-y-5 gap-x-2"
          >
            {visible.map((app) => (
              <button
                key={app.id}
                onClick={() => onOpenApp(app.id)}
                className="flex flex-col items-center gap-1.5 active:opacity-70"
              >
                <IconSurface app={app} appearance={appearance} size="52px" radius="12px" />
                <span className="text-[10px] leading-tight truncate max-w-[68px]" style={NAME_STYLE}>
                  {app.name}
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};
