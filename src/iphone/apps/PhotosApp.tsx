import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  Heart,
  Images,
  Info,
  LayoutGrid,
  Search,
  Share2,
  X
} from 'lucide-react';
import { useOSStore } from '../store/useOSStore';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { resolveMediaAvif, resolveMediaUrl } from '../utils/mediaResolver';
import { PhotoItem } from '../types';
import { IOS_SPRING_SNAP } from '../utils/motion';
import { sound } from '../utils/audioHaptics';

type Segment = 'years' | 'months' | 'all';
type Tab = 'library' | 'albums' | 'search';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_INDEX: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11
};
const ACCENT = '#0a84ff';

interface PhotoGroup {
  key: string;
  label: string;
  sortKey: number;
  photos: PhotoItem[];
}

const parseDate = (value?: string) => {
  if (!value) return null;
  const text = value.trim();
  const withMonth = /^([A-Za-z]{3})[a-z]*\s+\d{1,2},\s+(\d{4})$/.exec(text);
  if (withMonth && MONTH_INDEX[withMonth[1]] !== undefined) {
    return { year: Number(withMonth[2]), month: MONTH_INDEX[withMonth[1]] as number | null };
  }
  const yearOnly = /^(\d{4})$/.exec(text);
  if (yearOnly) return { year: Number(yearOnly[1]), month: null };
  return null;
};

const groupPhotos = (photos: PhotoItem[]): PhotoGroup[] => {
  const groups = new Map<string, PhotoGroup>();
  photos.forEach((photo) => {
    const parsed = parseDate(photo.date);
    const label = parsed
      ? parsed.month !== null
        ? `${MONTHS[parsed.month]} ${parsed.year}`
        : String(parsed.year)
      : 'Recents';
    const sortKey = parsed ? parsed.year * 100 + (parsed.month ?? -1) : Number.MAX_SAFE_INTEGER;
    const existing = groups.get(label);
    if (existing) existing.photos.push(photo);
    else groups.set(label, { key: label, label, sortKey, photos: [photo] });
  });
  return [...groups.values()].sort((a, b) => b.sortKey - a.sortKey);
};

const PhotoImage: React.FC<{ photo: PhotoItem; className: string; alt?: string }> = ({ photo, className, alt }) => (
  <picture className="contents">
    <source srcSet={resolveMediaAvif(photo.url)} type="image/avif" />
    <img src={resolveMediaUrl(photo.url)} alt={alt ?? photo.title} className={className} loading="lazy" />
  </picture>
);

export const PhotosApp: React.FC = () => {
  const { theme, showToast, capturedPhotos } = useOSStore();
  const isDark = theme === 'dark';

  const photos = useMemo(() => [...capturedPhotos, ...PORTFOLIO_DATA.photos], [capturedPhotos]);
  const groups = useMemo(() => groupPhotos(photos), [photos]);
  const years = useMemo(() => {
    const map = new Map<string, PhotoItem[]>();
    photos.forEach((photo) => {
      const parsed = parseDate(photo.date);
      const year = parsed ? String(parsed.year) : '2026';
      map.set(year, [...(map.get(year) ?? []), photo]);
    });
    return [...map.entries()].sort((a, b) => Number(b[0]) - Number(a[0]));
  }, [photos]);

  const [tab, setTab] = useState<Tab>('library');
  const [segment, setSegment] = useState<Segment>('all');
  const [viewer, setViewer] = useState<{ list: PhotoItem[]; index: number } | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [showInfo, setShowInfo] = useState(false);
  const [albumFilter, setAlbumFilter] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const albums = useMemo(() => {
    const map = new Map<string, PhotoItem[]>();
    photos.forEach((photo) => map.set(photo.category, [...(map.get(photo.category) ?? []), photo]));
    return [...map.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [photos]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return photos.filter((photo) =>
      [photo.title, photo.category, photo.location, photo.description].some((value) => (value ?? '').toLowerCase().includes(q))
    );
  }, [photos, query]);

  const activePhoto = viewer ? viewer.list[viewer.index] : null;

  const openViewer = (list: PhotoItem[], index: number) => {
    sound.tap();
    setShowInfo(false);
    setViewer({ list, index });
  };

  React.useEffect(() => {
    const onEdgeBack = (event: Event) => {
      if (viewer) {
        event.preventDefault();
        setViewer(null);
        return;
      }
      if (albumFilter) {
        event.preventDefault();
        setAlbumFilter(null);
      }
    };
    window.addEventListener('ios:edge-back', onEdgeBack);
    return () => window.removeEventListener('ios:edge-back', onEdgeBack);
  }, [viewer, albumFilter]);

  const step = (delta: number) => {
    setViewer((current) => {
      if (!current) return current;
      const next = (current.index + delta + current.list.length) % current.list.length;
      return { ...current, index: next };
    });
    setShowInfo(false);
  };

  const minSwipe = 50;
  const onTouchStart = (event: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(event.targetTouches[0].clientX);
  };
  const onTouchMove = (event: React.TouchEvent) => setTouchEnd(event.targetTouches[0].clientX);
  const onTouchEnd = () => {
    if (touchStart === null || touchEnd === null) return;
    const distance = touchStart - touchEnd;
    if (Math.abs(distance) < minSwipe) return;
    step(distance > 0 ? 1 : -1);
  };

  const toggleFavorite = () => {
    if (!activePhoto) return;
    sound.tap();
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(activePhoto.id)) next.delete(activePhoto.id);
      else next.add(activePhoto.id);
      return next;
    });
  };

  const sharePhoto = () => {
    if (!activePhoto) return;
    showToast({ id: `photo-share-${activePhoto.id}`, title: 'Photo Shared', subtitle: activePhoto.title });
  };

  const grid = (list: PhotoItem[], options?: { columns?: 3 | 2 }) => {
    const cols = options?.columns === 2 ? 'grid-cols-2' : 'grid-cols-3';
    return (
      <div className={`grid ${cols} gap-[2px]`}>
        {list.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            data-testid={`photo-${photo.id}`}
            onClick={() => openViewer(list, index)}
            className="relative aspect-square overflow-hidden bg-zinc-800 active:opacity-80"
          >
            <PhotoImage photo={photo} className="w-full h-full object-cover" />
            {favorites.has(photo.id) && (
              <Heart className="absolute bottom-1.5 left-1.5 w-3.5 h-3.5 fill-white text-white drop-shadow" />
            )}
          </button>
        ))}
      </div>
    );
  };

  const tile = (list: PhotoItem[], label: string, count: number, onOpen: () => void, height = 'h-[150px]') => (
    <button
      type="button"
      onClick={onOpen}
      className={`relative w-full ${height} rounded-lg overflow-hidden bg-zinc-800 text-left active:opacity-85`}
    >
      <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-[2px]">
        {(list.length >= 4 ? list.slice(0, 4) : [...list, ...list, ...list, ...list].slice(0, 4)).map((photo, index) => (
          <PhotoImage key={`${photo.id}-${index}`} photo={photo} className="w-full h-full object-cover" />
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-0 px-2.5 pt-6 pb-1.5 bg-gradient-to-t from-black/70 to-transparent">
        <div className="text-[13px] font-semibold text-white truncate">{label}</div>
        <div className="text-[11px] text-white/70">{count} Photos</div>
      </div>
    </button>
  );

  const renderLibrary = () => {
    if (segment === 'years') {
      return (
        <div className="px-1 pt-2 space-y-2">
          {years.map(([year, list]) => (
            <React.Fragment key={year}>
              {tile(list, year, list.length, () => {
                sound.tap();
                setSegment('all');
              }, 'h-[220px]')}
            </React.Fragment>
          ))}
        </div>
      );
    }
    if (segment === 'months') {
      return (
        <div className="px-1 pt-2 grid grid-cols-2 gap-2">
          {groups.map((group) => (
            <React.Fragment key={group.key}>
              {tile(group.photos, group.label, group.photos.length, () => {
                sound.tap();
                setSegment('all');
              })}
            </React.Fragment>
          ))}
        </div>
      );
    }
    return (
      <div data-testid="photos-grid">
        {groups.map((group) => (
          <div key={group.key}>
            <div className={`px-3 pt-4 pb-1.5 text-[13px] font-semibold ${isDark ? 'text-white/85' : 'text-black/80'}`}>
              {group.label}
            </div>
            {grid(group.photos)}
          </div>
        ))}
      </div>
    );
  };

  const renderAlbums = () => {
    if (albumFilter) {
      const list = albums.find(([name]) => name === albumFilter)?.[1] ?? [];
      return (
        <div data-testid="photos-album-detail">
          <div className="flex items-center gap-1 px-2 py-2">
            <button
              type="button"
              onClick={() => {
                sound.tap();
                setAlbumFilter(null);
              }}
              aria-label="Back to albums"
              data-testid="photos-album-back"
              className="w-9 h-9 flex items-center justify-center"
              style={{ color: ACCENT }}
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="min-w-0">
              <div className="text-[15px] font-semibold truncate">{albumFilter}</div>
              <div className={`text-[11px] ${isDark ? 'text-white/45' : 'text-black/45'}`}>{list.length} Photos</div>
            </div>
          </div>
          {grid(list)}
        </div>
      );
    }
    return (
      <div data-testid="photos-albums" className="grid grid-cols-2 gap-3 px-3 pt-2">
        {albums.map(([name, list]) => (
          <button
            key={name}
            type="button"
            onClick={() => {
              sound.tap();
              setAlbumFilter(name);
            }}
            className="text-left active:opacity-80"
          >
            <div className="aspect-square rounded-lg overflow-hidden bg-zinc-800">
              <PhotoImage photo={list[0]} className="w-full h-full object-cover" />
            </div>
            <div className="mt-1.5 text-[13px] font-medium truncate">{name}</div>
            <div className={`text-[11px] ${isDark ? 'text-white/45' : 'text-black/45'}`}>{list.length}</div>
          </button>
        ))}
      </div>
    );
  };

  const renderSearch = () => (
    <div data-testid="photos-search">
      <div className={`mx-4 mt-2 flex items-center gap-2 px-3 py-2 rounded-xl ${isDark ? 'bg-white/10' : 'bg-black/5'}`}>
        <Search className={`w-4 h-4 ${isDark ? 'text-white/40' : 'text-black/40'}`} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Photos, People, Places"
          data-testid="photos-search-input"
          style={{ outline: 'none' }}
          className={`flex-1 bg-transparent text-[15px] ${isDark ? 'text-white placeholder:text-white/35' : 'text-black placeholder:text-black/35'}`}
        />
        {query && (
          <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
            <X className={`w-4 h-4 ${isDark ? 'text-white/40' : 'text-black/40'}`} />
          </button>
        )}
      </div>
      {query.trim() === '' ? (
        <div className="px-4 pt-5">
          <div className={`text-[13px] font-semibold mb-2 ${isDark ? 'text-white/60' : 'text-black/50'}`}>Browse by Category</div>
          <div className="flex flex-wrap gap-2">
            {albums.map(([name]) => (
              <button
                key={name}
                type="button"
                onClick={() => setQuery(name)}
                className={`px-3 py-1.5 rounded-full text-[13px] ${isDark ? 'bg-white/10 text-white/80' : 'bg-black/5 text-black/70'}`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      ) : searchResults.length === 0 ? (
        <div className={`px-4 pt-10 text-center text-[15px] ${isDark ? 'text-white/45' : 'text-black/45'}`}>No Results</div>
      ) : (
        <>
          <div className={`px-3 pt-4 pb-1.5 text-[13px] font-semibold ${isDark ? 'text-white/85' : 'text-black/80'}`}>
            {searchResults.length} {searchResults.length === 1 ? 'Result' : 'Results'}
          </div>
          {grid(searchResults)}
        </>
      )}
    </div>
  );

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'library', label: 'Library', icon: <Images className="w-[22px] h-[22px]" /> },
    { id: 'albums', label: 'Albums', icon: <LayoutGrid className="w-[22px] h-[22px]" /> },
    { id: 'search', label: 'Search', icon: <Search className="w-[22px] h-[22px]" /> }
  ];

  const segments: { id: Segment; label: string }[] = [
    { id: 'years', label: 'Years' },
    { id: 'months', label: 'Months' },
    { id: 'all', label: 'All' }
  ];

  return (
    <div
      data-testid="photos-app"
      className={`flex-1 min-h-0 w-full flex flex-col overflow-hidden ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}
    >
      <div className="flex-1 min-h-0 flex flex-col">
        <div className="shrink-0 px-4 pt-0.5">
          <h1 className="text-[32px] leading-tight font-bold tracking-tight">Photos</h1>
        </div>

        {tab === 'library' && (
          <div className="shrink-0 px-4 pt-2 pb-1">
            <div className={`flex p-0.5 rounded-lg ${isDark ? 'bg-white/10' : 'bg-black/5'}`}>
              {segments.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  data-testid={`photos-segment-${entry.id}`}
                  onClick={() => {
                    sound.tap();
                    setSegment(entry.id);
                  }}
                  className={`flex-1 py-1.5 rounded-md text-[13px] font-medium transition-colors ${
                    segment === entry.id ? (isDark ? 'bg-white/20 text-white' : 'bg-white text-black shadow-sm') : isDark ? 'text-white/60' : 'text-black/50'
                  }`}
                >
                  {entry.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar pb-2">
          {tab === 'library' && renderLibrary()}
          {tab === 'albums' && renderAlbums()}
          {tab === 'search' && renderSearch()}
        </div>

        <div className={`shrink-0 grid grid-cols-3 border-t ${isDark ? 'border-white/10 bg-[#121212]/95' : 'border-black/10 bg-white/95'} backdrop-blur-xl`}>
          {tabs.map((entry) => {
            const active = tab === entry.id;
            return (
              <button
                key={entry.id}
                type="button"
                data-testid={`photos-tab-${entry.id}`}
                onClick={() => {
                  sound.tap();
                  setTab(entry.id);
                  if (entry.id !== 'albums') setAlbumFilter(null);
                }}
                className="flex flex-col items-center gap-0.5 pt-2 pb-1.5"
                style={{ color: active ? ACCENT : isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.4)' }}
              >
                {entry.icon}
                <span className="text-[10px] font-medium">{entry.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-screen viewer */}
      <AnimatePresence>
        {activePhoto && viewer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={IOS_SPRING_SNAP}
            data-testid="photos-viewer"
            className="absolute inset-0 z-40 bg-black flex flex-col"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            <div className="shrink-0 flex items-center justify-between px-3 pt-2 pb-1 text-white">
              <button
                type="button"
                onClick={() => setViewer(null)}
                aria-label="Back to library"
                data-testid="photos-close"
                className="w-9 h-9 rounded-full flex items-center justify-center bg-black/40 active:bg-white/15"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div className="text-center">
                <div className="text-[13px] font-semibold truncate max-w-[200px]">{activePhoto.date || '2026'}</div>
                <div className="text-[10px] text-white/50">{viewer.index + 1} of {viewer.list.length}</div>
              </div>
              <div className="w-9 h-9" />
            </div>

            <div className="flex-1 min-h-0 relative flex items-center justify-center" onClick={() => setShowInfo(false)}>
              <motion.div
                key={activePhoto.id}
                initial={{ opacity: 0.4, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={IOS_SPRING_SNAP}
                className="w-full h-full flex items-center justify-center"
              >
                <picture className="contents">
                  <source srcSet={resolveMediaAvif(activePhoto.url)} type="image/avif" />
                  <img
                    src={resolveMediaUrl(activePhoto.url)}
                    alt={activePhoto.title}
                    className="max-w-full max-h-full object-contain"
                  />
                </picture>
              </motion.div>
            </div>

            <AnimatePresence>
              {showInfo && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  className="mx-3 mb-2 p-3 rounded-xl bg-[#1c1c1e]/95 border border-white/10 text-white"
                >
                  <div className="text-[14px] font-semibold">{activePhoto.title}</div>
                  <div className="text-[12px] text-white/60 mt-0.5">{activePhoto.category} · {activePhoto.location || 'Odisha, India'}</div>
                  {activePhoto.description && (
                    <p className="text-[12px] text-white/75 mt-1.5 leading-relaxed">{activePhoto.description}</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="shrink-0 pb-2 px-6">
              <div className="flex items-center justify-around text-white">
                <button
                  type="button"
                  onClick={sharePhoto}
                  aria-label="Share photo"
                  data-testid="photos-share"
                  className="w-12 h-12 flex items-center justify-center active:opacity-60"
                >
                  <Share2 className="w-[22px] h-[22px]" />
                </button>
                <button
                  type="button"
                  onClick={toggleFavorite}
                  aria-label={favorites.has(activePhoto.id) ? 'Remove favorite' : 'Favorite'}
                  data-testid="photos-favorite"
                  className="w-12 h-12 flex items-center justify-center active:opacity-60"
                >
                  <Heart
                    className="w-[22px] h-[22px]"
                    fill={favorites.has(activePhoto.id) ? '#fa2d48' : 'none'}
                    stroke={favorites.has(activePhoto.id) ? '#fa2d48' : 'currentColor'}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setShowInfo((value) => !value)}
                  aria-label="Photo info"
                  data-testid="photos-info"
                  className="w-12 h-12 flex items-center justify-center active:opacity-60"
                  style={{ color: showInfo ? ACCENT : undefined }}
                >
                  <Info className="w-[22px] h-[22px]" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PhotosApp;
