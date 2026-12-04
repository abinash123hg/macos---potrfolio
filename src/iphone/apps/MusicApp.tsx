import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Airplay,
  ChevronDown,
  Disc3,
  House,
  Library as LibraryIcon,
  ListMusic,
  Music2,
  Pause,
  Play,
  Radio as RadioIcon,
  Search,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2
} from 'lucide-react';
import { useOSStore } from '../store/useOSStore';
import { audioPlayer, AudioPlaybackState, REAL_AUDIO_TRACKS } from '../utils/audioPlayer';
import { IOS_SPRING_SNAP } from '../utils/motion';
import { sound } from '../utils/audioHaptics';

type Tab = 'home' | 'radio' | 'library' | 'search';
type LibraryFilter = 'Playlists' | 'Artists' | 'Albums' | 'Songs';

const ACCENT = '#fa2d48';
const NEXT_TRACK = (index: number) => REAL_AUDIO_TRACKS[(index + 1) % REAL_AUDIO_TRACKS.length];

const formatSeconds = (sec: number): string => {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

const LIBRARY_CELLS: { label: LibraryFilter; color: string }[] = [
  { label: 'Playlists', color: '#fa2d48' },
  { label: 'Artists', color: '#ff9f0a' },
  { label: 'Albums', color: '#30d158' },
  { label: 'Songs', color: '#0a84ff' }
];

export const MusicApp: React.FC = () => {
  const { theme } = useOSStore();
  const isDark = theme === 'dark';
  const [playback, setPlayback] = useState<AudioPlaybackState>(() => audioPlayer.getState());
  const [expanded, setExpanded] = useState(true);
  const [tab, setTab] = useState<Tab>('library');
  const [filter, setFilter] = useState<LibraryFilter>('Songs');
  const [query, setQuery] = useState('');

  useEffect(() => audioPlayer.subscribe(setPlayback), []);

  useEffect(() => {
    const onEdgeBack = (event: Event) => {
      if (!expanded) return;
      event.preventDefault();
      setExpanded(false);
    };
    window.addEventListener('ios:edge-back', onEdgeBack);
    return () => window.removeEventListener('ios:edge-back', onEdgeBack);
  }, [expanded]);

  const track = playback.currentTrack;
  const upNext = NEXT_TRACK(playback.currentTrackIndex);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return REAL_AUDIO_TRACKS;
    return REAL_AUDIO_TRACKS.filter((item) =>
      [item.title, item.artist, item.album, item.genre].some((value) => value.toLowerCase().includes(q))
    );
  }, [query]);

  const openPlayer = () => {
    sound.tap();
    setExpanded(true);
  };
  const collapsePlayer = () => {
    sound.tap();
    setExpanded(false);
  };
  const playAt = (index: number) => {
    sound.tap();
    if (index === playback.currentTrackIndex) audioPlayer.toggle();
    else audioPlayer.playTrack(index);
  };

  const artwork = (gradient: string, className = '') => (
    <div className={`bg-gradient-to-br ${gradient} ${className} relative overflow-hidden`}>
      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/15 blur-2xl" />
      <div className="absolute inset-0 flex items-center justify-center">
        <Disc3 className="w-1/2 h-1/2 text-white/35" strokeWidth={1} />
      </div>
    </div>
  );

  const TrackRow: React.FC<{ index: number; showArtwork?: boolean }> = ({ index, showArtwork = true }) => {
    const item = REAL_AUDIO_TRACKS[index];
    const isCurrent = playback.currentTrackIndex === index;
    return (
      <button
        type="button"
        data-testid={`music-track-${item.id}`}
        onClick={() => playAt(index)}
        className={`w-full flex items-center gap-3 px-4 py-2 text-left active:bg-white/5 ${isDark ? 'text-white' : 'text-black'}`}
      >
        {showArtwork && artwork(item.coverColor, 'w-12 h-12 rounded-lg shrink-0 shadow')}
        <div className="flex-1 min-w-0">
          <div className={`text-[15px] leading-tight truncate ${isCurrent ? 'font-semibold' : ''}`} style={{ color: isCurrent ? ACCENT : undefined }}>
            {item.title}
          </div>
          <div className={`text-[12px] truncate ${isDark ? 'text-white/50' : 'text-black/50'}`}>
            {item.artist} · {item.album}
          </div>
        </div>
        {isCurrent && playback.isPlaying ? (
          <span className="flex items-end gap-[2px] h-3 shrink-0">
            <span className="w-[2px] bg-current rounded-full animate-bounce [animation-delay:-0.3s] h-2" />
            <span className="w-[2px] bg-current rounded-full animate-bounce [animation-delay:-0.15s] h-3" />
            <span className="w-[2px] bg-current rounded-full animate-bounce h-1.5" />
          </span>
        ) : (
          <span className={`text-[12px] tabular-nums shrink-0 ${isDark ? 'text-white/35' : 'text-black/35'}`}>{item.durationFormatted}</span>
        )}
      </button>
    );
  };

  const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <h2 className={`px-4 pt-4 pb-1 text-[20px] font-bold tracking-tight ${isDark ? 'text-white' : 'text-black'}`}>{children}</h2>
  );

  const renderLibrary = () => (
    <div data-testid="music-library">
      <div className="grid grid-cols-2 gap-2 px-4 pt-2">
        {LIBRARY_CELLS.map((cell) => (
          <button
            key={cell.label}
            type="button"
            data-testid={`music-library-filter-${cell.label}`}
            onClick={() => {
              sound.tap();
              setFilter(cell.label);
            }}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left border ${
              filter === cell.label ? 'border-transparent' : isDark ? 'border-white/5 bg-[#1c1c1e]' : 'border-black/5 bg-zinc-100'
            }`}
            style={filter === cell.label ? { background: cell.color } : undefined}
          >
            <Music2 className="w-4 h-4 shrink-0" style={{ color: filter === cell.label ? '#fff' : cell.color }} />
            <span className={`text-[14px] font-semibold truncate ${filter === cell.label ? 'text-white' : ''}`}>{cell.label}</span>
          </button>
        ))}
      </div>

      <div className="mt-2">
        {filter === 'Playlists' && (
          <>
            <SectionTitle>Playlists</SectionTitle>
            <button
              type="button"
              onClick={() => playAt(0)}
              className="w-full flex items-center gap-3 px-4 py-2 text-left active:bg-white/5"
            >
              {artwork('from-pink-600 via-rose-600 to-red-700', 'w-12 h-12 rounded-lg shrink-0 shadow')}
              <div className="min-w-0">
                <div className="text-[15px] leading-tight truncate">Portfolio Mix</div>
                <div className={`text-[12px] ${isDark ? 'text-white/50' : 'text-black/50'}`}>Playlist · 2 Songs</div>
              </div>
            </button>
          </>
        )}

        {filter === 'Artists' && (
          <>
            <SectionTitle>Artists</SectionTitle>
            {REAL_AUDIO_TRACKS.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => playAt(index)}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left active:bg-white/5"
              >
                {artwork(item.coverColor, 'w-11 h-11 rounded-full shrink-0 shadow')}
                <div className="flex-1 min-w-0">
                  <div className="text-[15px] leading-tight truncate">{item.artist}</div>
                  <div className={`text-[12px] ${isDark ? 'text-white/50' : 'text-black/50'}`}>{item.album}</div>
                </div>
                <ChevronDown className="w-4 h-4 -rotate-90 opacity-30" />
              </button>
            ))}
          </>
        )}

        {filter === 'Albums' && (
          <>
            <SectionTitle>Albums</SectionTitle>
            {REAL_AUDIO_TRACKS.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => playAt(index)}
                className="w-full flex items-center gap-3 px-4 py-2 text-left active:bg-white/5"
              >
                {artwork(item.coverColor, 'w-12 h-12 rounded-lg shrink-0 shadow')}
                <div className="min-w-0">
                  <div className="text-[15px] leading-tight truncate">{item.album}</div>
                  <div className={`text-[12px] ${isDark ? 'text-white/50' : 'text-black/50'}`}>{item.artist} · {item.genre}</div>
                </div>
              </button>
            ))}
          </>
        )}

        {filter === 'Songs' && (
          <>
            <SectionTitle>Songs</SectionTitle>
            {REAL_AUDIO_TRACKS.map((_item, index) => (
              <TrackRow key={REAL_AUDIO_TRACKS[index].id} index={index} />
            ))}
          </>
        )}
      </div>
    </div>
  );

  const renderHome = () => (
    <div data-testid="music-home">
      <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 pt-2 pb-1">
        {REAL_AUDIO_TRACKS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => playAt(index)}
            className="w-[148px] shrink-0 text-left active:scale-[0.98] transition-transform"
          >
            {artwork(item.coverColor, 'w-[148px] h-[148px] rounded-xl shadow-xl')}
            <div className={`mt-2 text-[13px] font-semibold truncate ${isDark ? 'text-white' : 'text-black'}`}>{item.title}</div>
            <div className={`text-[12px] truncate ${isDark ? 'text-white/50' : 'text-black/50'}`}>{item.artist}</div>
          </button>
        ))}
      </div>
      <SectionTitle>Top Picks</SectionTitle>
      {REAL_AUDIO_TRACKS.map((_item, index) => (
        <TrackRow key={`pick-${REAL_AUDIO_TRACKS[index].id}`} index={index} />
      ))}
    </div>
  );

  const renderRadio = () => (
    <div data-testid="music-radio">
      <div className="px-4 pt-2">
        <button
          type="button"
          onClick={() => playAt(0)}
          className="w-full rounded-2xl overflow-hidden relative text-left active:scale-[0.99] transition-transform bg-gradient-to-br from-indigo-600 via-purple-600 to-rose-600 p-4"
        >
          <RadioIcon className="absolute -right-3 -bottom-3 w-24 h-24 text-white/15" />
          <div className="text-[11px] font-bold uppercase tracking-wider text-white/70">Station</div>
          <div className="text-[20px] font-bold text-white mt-0.5">Portfolio Radio</div>
          <div className="text-[12px] text-white/70 mt-0.5">Rhythm Funk · Tokyo Funk · Non-stop</div>
          <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 text-white text-[12px] font-semibold">
            <Play className="w-3 h-3 fill-white" /> Play
          </span>
        </button>
      </div>
      <SectionTitle>Stations</SectionTitle>
      {REAL_AUDIO_TRACKS.map((item, index) => (
        <button
          key={item.id}
          type="button"
          onClick={() => playAt(index)}
          className="w-full flex items-center gap-3 px-4 py-2 text-left active:bg-white/5"
        >
          {artwork(item.coverColor, 'w-12 h-12 rounded-lg shrink-0 shadow')}
          <div className="min-w-0">
            <div className="text-[15px] leading-tight truncate">{item.album} Radio</div>
            <div className={`text-[12px] ${isDark ? 'text-white/50' : 'text-black/50'}`}>Station · {item.genre}</div>
          </div>
        </button>
      ))}
    </div>
  );

  const renderSearch = () => (
    <div data-testid="music-search">
      <div className={`mx-4 mt-2 flex items-center gap-2 px-3 py-2 rounded-xl ${isDark ? 'bg-white/10' : 'bg-black/5'}`}>
        <Search className={`w-4 h-4 ${isDark ? 'text-white/40' : 'text-black/40'}`} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Artists, songs, albums"
          data-testid="music-search-input"
          style={{ outline: 'none' }}
          className={`flex-1 bg-transparent text-[15px] ${isDark ? 'text-white placeholder:text-white/35' : 'text-black placeholder:text-black/35'}`}
        />
      </div>
      {searchResults.length === 0 ? (
        <div className={`px-4 pt-10 text-center text-[15px] ${isDark ? 'text-white/45' : 'text-black/45'}`}>
          No Results
        </div>
      ) : (
        <>
          <SectionTitle>{query.trim() ? 'Top Results' : 'Portfolio Music'}</SectionTitle>
          {searchResults.map((item) => {
            const index = REAL_AUDIO_TRACKS.findIndex((entry) => entry.id === item.id);
            return <TrackRow key={`search-${item.id}`} index={index} />;
          })}
        </>
      )}
    </div>
  );

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <House className="w-[22px] h-[22px]" /> },
    { id: 'radio', label: 'Radio', icon: <RadioIcon className="w-[22px] h-[22px]" /> },
    { id: 'library', label: 'Library', icon: <LibraryIcon className="w-[22px] h-[22px]" /> },
    { id: 'search', label: 'Search', icon: <Search className="w-[22px] h-[22px]" /> }
  ];

  const pageTitle = tab === 'home' ? 'Home' : tab === 'radio' ? 'Radio' : tab === 'library' ? 'Library' : 'Search';

  return (
    <div
      data-testid="music-app"
      className={`flex-1 min-h-0 w-full flex flex-col overflow-hidden relative ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}
    >
      {/* Library / tabs layer */}
      <div className="flex-1 min-h-0 flex flex-col relative">
        <div className="shrink-0 px-4 pt-0.5">
          <h1 className="text-[32px] leading-tight font-bold tracking-tight" data-testid="music-page-title">{pageTitle}</h1>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar pb-2">
          {tab === 'home' && renderHome()}
          {tab === 'radio' && renderRadio()}
          {tab === 'library' && renderLibrary()}
          {tab === 'search' && renderSearch()}
        </div>

        {/* Mini player */}
        {!expanded && (
          <button
            type="button"
            data-testid="music-mini"
            onClick={openPlayer}
            className={`mx-2 mb-1 flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-left active:scale-[0.99] transition-transform ${
              isDark ? 'bg-[#1c1c1e]' : 'bg-zinc-100'
            }`}
          >
            {artwork(track.coverColor, 'w-10 h-10 rounded-md shrink-0 shadow')}
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-semibold leading-tight truncate">{track.title}</div>
              <div className={`text-[11px] truncate ${isDark ? 'text-white/45' : 'text-black/45'}`}>{track.artist}</div>
            </div>
            <span
              onClick={(event) => {
                event.stopPropagation();
                playAt(playback.currentTrackIndex);
              }}
              role="button"
              aria-label={playback.isPlaying ? 'Pause' : 'Play'}
              className="w-9 h-9 flex items-center justify-center shrink-0"
            >
              {playback.isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
            </span>
            <span
              onClick={(event) => {
                event.stopPropagation();
                sound.tap();
                audioPlayer.next();
              }}
              role="button"
              aria-label="Next track"
              className="w-9 h-9 flex items-center justify-center shrink-0"
            >
              <SkipForward className="w-5 h-5 fill-current" />
            </span>
          </button>
        )}

        {/* Tab bar */}
        <div className={`shrink-0 grid grid-cols-4 border-t ${isDark ? 'border-white/10 bg-[#121212]/95' : 'border-black/10 bg-white/95'} backdrop-blur-xl`}>
          {tabs.map((entry) => {
            const active = tab === entry.id;
            return (
              <button
                key={entry.id}
                type="button"
                data-testid={`music-tab-${entry.id}`}
                onClick={() => {
                  sound.tap();
                  setTab(entry.id);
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

      {/* Now Playing */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={IOS_SPRING_SNAP}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.35 }}
            onDragEnd={(_event, info) => {
              if (info.offset.y > 110 || info.velocity.y > 600) setExpanded(false);
            }}
            data-testid="music-player"
            className="absolute inset-0 z-30 flex flex-col overflow-hidden"
          >
            {/* Artwork-tinted background */}
            <div className={`absolute inset-0 bg-gradient-to-b ${track.coverColor}`} />
            <div className={`absolute inset-0 ${isDark ? 'bg-black/70' : 'bg-white/55'}`} />
            <div className={`absolute inset-0 ${isDark ? 'bg-black/40' : 'bg-white/40'} backdrop-blur-3xl`} />

            <div className="relative flex-1 min-h-0 flex flex-col px-6 pb-4">
              {/* Top bar */}
              <div className="shrink-0 h-9 flex items-center justify-between">
                <button
                  type="button"
                  onClick={collapsePlayer}
                  aria-label="Close player"
                  data-testid="music-collapse"
                  className={`w-9 h-9 -ml-2 rounded-full flex items-center justify-center ${isDark ? 'text-white/85 active:bg-white/10' : 'text-black/75 active:bg-black/5'}`}
                >
                  <ChevronDown className="w-6 h-6" />
                </button>
                <span className={`text-[13px] font-semibold ${isDark ? 'text-white/60' : 'text-black/45'}`}>Now Playing</span>
                <button
                  type="button"
                  aria-label="AirPlay"
                  className={`w-9 h-9 -mr-2 rounded-full flex items-center justify-center ${isDark ? 'text-white/85 active:bg-white/10' : 'text-black/75 active:bg-black/5'}`}
                >
                  <Airplay className="w-5 h-5" />
                </button>
              </div>

              {/* Artwork */}
              <motion.div
                layout
                className="relative mx-auto w-full max-w-[340px] aspect-square rounded-[10px] overflow-hidden shadow-2xl shrink-0 mt-3"
              >
                {artwork(track.coverColor, 'w-full h-full')}
                <div className="absolute inset-0 flex flex-col justify-between p-5">
                  <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/70">Portfolio Sessions</span>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">{track.artist}</div>
                    <div className="text-[22px] leading-tight font-bold text-white mt-0.5">{track.album}</div>
                  </div>
                </div>
              </motion.div>

              {/* Title row */}
              <div className="flex items-center gap-3 mt-5">
                <div className="flex-1 min-w-0">
                  <div className={`text-[22px] leading-tight font-bold tracking-tight truncate ${isDark ? 'text-white' : 'text-black'}`} data-testid="music-now-title">
                    {track.title}
                  </div>
                  <div className="text-[20px] leading-tight truncate" style={{ color: isDark ? ACCENT : '#d70015' }}>
                    {track.artist}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={collapsePlayer}
                  aria-label="Up Next"
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${isDark ? 'text-white/80 active:bg-white/10' : 'text-black/70 active:bg-black/5'}`}
                >
                  <ListMusic className="w-5 h-5" />
                </button>
              </div>

              {/* Scrubber */}
              <div className="mt-4">
                <input
                  type="range"
                  min={0}
                  max={1000}
                  value={Math.round((playback.progressPercent || 0) * 10)}
                  onChange={(event) => {
                    const seconds = (Number(event.target.value) / 1000) * playback.duration;
                    audioPlayer.seek(seconds);
                  }}
                  aria-label="Playback position"
                  data-testid="music-seek"
                  className="ios-music-range w-full"
                  style={{ ['--ios-range-fill' as string]: `${playback.progressPercent || 0}%` }}
                />
                <div className={`flex justify-between mt-1.5 text-[11px] tabular-nums ${isDark ? 'text-white/50' : 'text-black/45'}`}>
                  <span>{formatSeconds(playback.currentTime)}</span>
                  <span>-{formatSeconds(Math.max(0, playback.duration - playback.currentTime))}</span>
                </div>
              </div>

              {/* Transport */}
              <div className="flex items-center justify-center gap-12 mt-3">
                <button
                  type="button"
                  onClick={() => {
                    sound.tap();
                    audioPlayer.prev();
                  }}
                  aria-label="Previous track"
                  data-testid="music-prev"
                  className={`w-12 h-12 flex items-center justify-center ${isDark ? 'text-white active:opacity-60' : 'text-black active:opacity-60'}`}
                >
                  <SkipBack className="w-8 h-8 fill-current" />
                </button>
                <button
                  type="button"
                  onClick={() => playAt(playback.currentTrackIndex)}
                  aria-label={playback.isPlaying ? 'Pause' : 'Play'}
                  data-testid="music-play"
                  className={`w-16 h-16 flex items-center justify-center active:scale-95 transition-transform ${isDark ? 'text-white' : 'text-black'}`}
                >
                  {playback.isPlaying ? (
                    <Pause className="w-10 h-10 fill-current" />
                  ) : (
                    <Play className="w-10 h-10 fill-current" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.tap();
                    audioPlayer.next();
                  }}
                  aria-label="Next track"
                  data-testid="music-next"
                  className={`w-12 h-12 flex items-center justify-center ${isDark ? 'text-white active:opacity-60' : 'text-black active:opacity-60'}`}
                >
                  <SkipForward className="w-8 h-8 fill-current" />
                </button>
              </div>

              {/* Volume */}
              <div className="flex items-center gap-2.5 mt-2 px-1">
                <Volume1 className={`w-4 h-4 shrink-0 ${isDark ? 'text-white/50' : 'text-black/40'}`} />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={playback.volume}
                  onChange={(event) => audioPlayer.setVolume(Number(event.target.value))}
                  aria-label="Volume"
                  data-testid="music-volume"
                  className="ios-music-range w-full"
                  style={{ ['--ios-range-fill' as string]: `${playback.volume}%` }}
                />
                <Volume2 className={`w-4 h-4 shrink-0 ${isDark ? 'text-white/50' : 'text-black/40'}`} />
              </div>

              <div className="flex-1" />

              {/* Footer: where it plays next */}
              <button
                type="button"
                onClick={collapsePlayer}
                className={`flex items-center justify-between w-full px-3 py-2 rounded-xl ${isDark ? 'bg-white/10' : 'bg-black/5'}`}
              >
                <span className={`text-[11px] truncate ${isDark ? 'text-white/60' : 'text-black/50'}`}>
                  From {track.album}
                </span>
                <span className={`text-[11px] font-medium truncate ml-3 ${isDark ? 'text-white/80' : 'text-black/70'}`}>
                  Up Next · {upNext.title}
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MusicApp;
