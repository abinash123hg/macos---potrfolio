import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Star } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioCard,
  StudioChip
} from '../components/studio';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { resolveMediaUrl } from '../utils/mediaResolver';
import { IOS_SPRING_FAST } from '../utils/motion';

export const FavoritesApp: React.FC = () => {
  const [selected, setSelected] = useState<number | null>(null);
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
            className="absolute inset-0"
            data-testid="favorites-list"
          >
            <StudioScreen>
              <StudioTopBar />
              <StudioHeadline title="Watchlist" caption="What gets watched between builds." />

              <div className="flex flex-col gap-3">
                {PORTFOLIO_DATA.favoriteShows.map((item, index) => (
                  <StudioCard
                    key={item.title}
                    padded={false}
                    onClick={() => setSelected(index)}
                    className="overflow-hidden"
                  >
                    <div className="relative w-full" style={{ aspectRatio: '16 / 9', background: 'var(--st-surface-2)' }}>
                      <img
                        src={resolveMediaUrl(item.posterSrc, 'favorites')}
                        alt={`${item.title} poster`}
                        className="h-full w-full object-cover object-center"
                        loading="lazy"
                      />
                      <div
                        className="absolute inset-0"
                        style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.62) 100%)' }}
                      />
                      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2" style={{ padding: 12 }}>
                        <div className="min-w-0">
                          <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: 'rgba(255,255,255,0.72)' }}>
                            RANK {String(index + 1).padStart(2, '0')}
                          </span>
                          <h3 style={{ fontSize: 16, fontWeight: 600, letterSpacing: '-0.01em', color: '#fff' }} className="truncate">
                            {item.title}
                          </h3>
                        </div>
                        <span
                          className="st-pill"
                          style={{ background: 'rgba(0,0,0,0.55)', color: '#fff', flex: '0 0 auto' }}
                        >
                          <Star size={11} strokeWidth={2} />
                          {item.rating}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5" style={{ padding: 15 }}>
                      <StudioChip>{item.genre}</StudioChip>
                      <p className="st-caption" style={{ fontStyle: 'italic' }}>
                        {item.quote}
                      </p>
                    </div>
                  </StudioCard>
                ))}
              </div>
            </StudioScreen>
          </motion.div>
        ) : (
          <motion.div
            key={`favorite-detail-${selected}`}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={IOS_SPRING_FAST}
            className="absolute inset-0 z-10"
            data-testid="favorite-detail"
          >
            <StudioScreen>
              <StudioTopBar onBack={() => setSelected(null)} backLabel="Watchlist" />
              <StudioHeadline title={show.title} caption={`${show.genre} · rated ${show.rating}`} />

              <div className="st-thumb" style={{ background: 'var(--st-surface-2)' }}>
                <img
                  src={resolveMediaUrl(show.posterSrc, 'favorites')}
                  alt={`${show.title} poster`}
                  className="h-auto w-full object-contain"
                  style={{ maxHeight: '46dvh' }}
                  data-testid="favorite-detail-poster"
                />
              </div>

              <StudioCard>
                <p className="st-body" style={{ fontStyle: 'italic' }}>
                  {show.quote}
                </p>
              </StudioCard>

              {show.synopsis ? (
                <StudioCard>
                  <p className="st-body">{show.synopsis}</p>
                </StudioCard>
              ) : null}

              <p className="st-caption">From Abinash&apos;s own watchlist.</p>
            </StudioScreen>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
