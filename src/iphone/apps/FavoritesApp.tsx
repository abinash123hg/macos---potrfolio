import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Star, Quote, ChevronRight } from 'lucide-react';
import { AppHeader } from '../components/ui/AppHeader';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { useOSStore } from '../store/useOSStore';
import { resolveMediaUrl } from '../utils/mediaResolver';
import { IOS_SPRING_FAST } from '../utils/motion';

export const FavoritesApp: React.FC = () => {
  const { theme } = useOSStore();
  const [selected, setSelected] = useState<number | null>(null);
  const isDark = theme === 'dark';
  const show = selected === null ? null : PORTFOLIO_DATA.favoriteShows[selected];

  return (
    <div className="relative flex-1 min-h-0 w-full overflow-hidden select-none" data-testid="favorites-app">
      <AnimatePresence initial={false}>
        {show === null ? (
          <motion.div
            key="favorites-list"
            initial={false}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '-28%', opacity: 0.35 }}
            transition={IOS_SPRING_FAST}
            className="absolute inset-0 flex flex-col overflow-y-auto no-scrollbar pb-16"
            data-testid="favorites-list"
          >
            <AppHeader title="Favorites" subtitle="Shows, Cinema & Inspirations" />

            <div className="p-3.5 space-y-3.5">
              <p className={isDark ? 'text-xs text-zinc-400 px-1 leading-relaxed' : 'text-xs text-zinc-500 px-1 leading-relaxed'}>
                Top-tier series exploring complex systems, game theory, psychological depth, and calculated strategies.
              </p>

              {PORTFOLIO_DATA.favoriteShows.map((item, idx) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setSelected(idx)}
                  aria-label={`Open ${item.title} details`}
                  data-testid={`favorite-card-${idx}`}
                  className={`w-full text-left rounded-3xl border shadow-xl overflow-hidden cursor-pointer active:scale-[0.985] transition-transform ${
                    isDark ? 'bg-zinc-900/85 border-white/10 text-white' : 'bg-white border-zinc-200 text-zinc-900'
                  }`}
                >
                  <div className="w-full h-36 bg-zinc-950 relative overflow-hidden">
                    <img
                      src={resolveMediaUrl(item.posterSrc, 'favorites')}
                      alt={`${item.title} poster`}
                      className="w-full h-full object-cover object-center"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between">
                      <div>
                        <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block">
                          Rank #{idx + 1}
                        </span>
                        <h3 className="text-base font-bold text-white tracking-tight drop-shadow">{item.title}</h3>
                      </div>
                      <div className="flex items-center gap-1 text-xs font-bold text-amber-400 bg-black/60 px-2 py-0.5 rounded-xl border border-amber-500/30 backdrop-blur-md">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{item.rating}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 space-y-2">
                    <div className={`flex items-center justify-between text-xs font-semibold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                      <span>{item.genre}</span>
                      <span className={`flex items-center gap-0.5 font-normal ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                        Details <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div className={`text-xs italic flex items-start gap-1.5 leading-relaxed p-2 rounded-xl border ${
                      isDark ? 'text-zinc-300 bg-white/5 border-white/5' : 'text-zinc-700 bg-zinc-100 border-zinc-200'
                    }`}>
                      <Quote className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>"{item.quote}"</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`favorite-detail-${selected}`}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={IOS_SPRING_FAST}
            className="absolute inset-0 z-10 flex flex-col"
            style={{ background: isDark ? '#09090b' : '#f6f6f8' }}
            data-testid="favorite-detail"
          >
            <AppHeader title={show.title} onBack={() => setSelected(null)} backLabel="Favorites" />

            <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar pb-16" data-testid="favorite-detail-scroll">
              {/* Posters ship in mixed ratios (portrait and landscape), so the box
                  hugs the image's own ratio instead of forcing a 16:9 letterbox. */}
              <div className="w-full bg-black flex items-center justify-center">
                <img
                  src={resolveMediaUrl(show.posterSrc, 'favorites')}
                  alt={`${show.title} poster`}
                  className="w-auto h-auto max-w-full max-h-[56dvh] object-contain"
                  data-testid="favorite-detail-poster"
                />
              </div>

              <div className="p-4 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block">
                      Rank #{selected + 1}
                    </span>
                    <h2 className={`text-xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                      {show.title}
                    </h2>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-bold text-amber-400 bg-black/60 px-2.5 py-1 rounded-xl border border-amber-500/30 shrink-0">
                    <Star className="w-4 h-4 fill-amber-400" />
                    <span>{show.rating}</span>
                  </div>
                </div>

                <span className={`inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                  isDark ? 'text-blue-300 bg-blue-500/10 border-blue-500/25' : 'text-blue-700 bg-blue-50 border-blue-200'
                }`}>
                  {show.genre}
                </span>

                <section>
                  <h3 className={`text-[10px] font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                    Dialogue
                  </h3>
                  <blockquote className={`flex items-start gap-2.5 text-[15px] leading-7 italic p-3.5 rounded-2xl border ${
                    isDark ? 'text-zinc-100 bg-white/5 border-white/10' : 'text-zinc-800 bg-white border-zinc-200'
                  }`}>
                    <Quote className="w-4 h-4 text-amber-400 shrink-0 mt-1.5" />
                    <span>"{show.quote}"</span>
                  </blockquote>
                </section>

                {show.synopsis && (
                  <section>
                    <h3 className={`text-[10px] font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                      Synopsis
                    </h3>
                    <p className={`text-[13px] leading-6 ${isDark ? 'text-zinc-300' : 'text-zinc-600'}`}>{show.synopsis}</p>
                  </section>
                )}

                <p className={`flex items-center gap-1.5 text-[11px] pt-1 ${isDark ? 'text-zinc-600' : 'text-zinc-400'}`}>
                  <Heart className="w-3 h-3 fill-current" />
                  From Abinash's personal watchlist
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
