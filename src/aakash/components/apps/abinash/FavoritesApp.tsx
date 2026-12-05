import React, { useState } from 'react';
import { Star, Film } from 'lucide-react';
import { AppHeader } from '../../ui/AppHeader';
import { PORTFOLIO_DATA } from '../../../data/portfolio';
import { useOSStore } from '../../../store/useOSStore';
import { resolveMediaUrl } from '../../../utils/mediaResolver';
import { mac, ListRow } from '../../ui/MacKit';

/** Favorites — poster list on the left, the whole poster plus notes on the right. */
export const FavoritesApp: React.FC = () => {
  const { theme } = useOSStore();
  const isDark = theme === 'dark';
  const shows = PORTFOLIO_DATA.favoriteShows;
  const [selected, setSelected] = useState<number>(0);
  const active = shows[selected] ?? shows[0];

  return (
    <div className={`mac-app flex min-h-0 w-full flex-1 flex-col overflow-hidden ${mac.page(isDark)}`}>
      <AppHeader title="Favorites" subtitle={`${shows.length} shows`} />

      <div className="flex min-h-0 flex-1">
        <div className={`flex w-[268px] shrink-0 flex-col border-r ${mac.hair(isDark)} ${mac.panel(isDark)}`}>
          <div className={`flex h-7 shrink-0 items-center border-b px-3 text-[10.5px] font-medium ${mac.hair(isDark)} ${mac.dim(isDark)}`}>
            Shows
            <span className="ml-auto tabular-nums">{shows.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto no-scrollbar">
            {shows.map((show, index) => (
              <ListRow
                key={show.title}
                isDark={isDark}
                active={index === selected}
                onClick={() => setSelected(index)}
                thumb={show.posterSrc ? resolveMediaUrl(show.posterSrc, 'favorites') : undefined}
                thumbClass="h-9 w-6"
                title={show.title}
                subtitle={show.genre}
                meta={`${show.rating}`}
              />
            ))}
          </div>
        </div>

        {active ? (
          <section className="flex min-w-0 flex-1 flex-col overflow-y-auto no-scrollbar">
            {/* The full poster, never cropped */}
            {active.posterSrc && (
              <div className="flex w-full items-center justify-center bg-black px-4 py-4">
                <img
                  src={resolveMediaUrl(active.posterSrc, 'favorites')}
                  alt={active.title}
                  className="max-h-[46vh] w-full object-contain"
                  loading="lazy"
                />
              </div>
            )}

            <div className={`border-b px-5 py-3 ${mac.hair(isDark)}`}>
              <p className={`text-[10px] font-medium uppercase tracking-[0.08em] ${mac.dim(isDark)}`}>
                Rank #{selected + 1} · {active.genre}
              </p>
              <h2 className={`mt-0.5 text-[16px] font-semibold leading-tight ${mac.text(isDark)}`}>{active.title}</h2>
              <div className={`mt-1 flex items-center gap-1.5 text-[11.5px] ${mac.dim(isDark)}`}>
                <Star className="h-3.5 w-3.5 text-[#FFB020]" fill="currentColor" />
                <span className={`font-medium ${mac.text(isDark)}`}>{active.rating}</span>
                <span>·</span>
                <span>{active.genre}</span>
              </div>
            </div>

            <div className="px-5 py-4">
              <blockquote className={`border-l-2 border-[#0A84FF] pl-3 text-[12px] italic leading-relaxed ${mac.text(isDark)}`}>
                “{active.quote}”
              </blockquote>

              {active.synopsis && (
                <p className={`mt-3 text-[11.5px] leading-relaxed ${mac.dim(isDark)}`}>{active.synopsis}</p>
              )}
            </div>
          </section>
        ) : (
          <div className={`flex flex-1 flex-col items-center justify-center gap-2 ${mac.dim(isDark)}`}>
            <Film className="h-7 w-7 opacity-50" />
            <p className="text-[11.5px]">Select a show</p>
          </div>
        )}
      </div>

      <div className={`flex h-[22px] shrink-0 items-center border-t px-3 text-[10.5px] ${mac.hair(isDark)} ${mac.chrome(isDark)} ${mac.dim(isDark)}`}>
        {shows.length} shows
        {active && <span className="ml-auto max-w-[45%] truncate">{active.title}</span>}
      </div>
    </div>
  );
};
