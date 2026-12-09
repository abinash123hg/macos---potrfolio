import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Disc3,
  House,
  Library as LibraryIcon,
  ListMusic,
  Pause,
  Play,
  Radio as RadioIcon,
  Search,
  SkipBack,
  SkipForward,
  Volume2
} from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioSection,
  StudioCard,
  StudioChip,
  StudioIconButton,
  StudioTab
} from '../components/studio';
import { useOSStore } from '../store/useOSStore';
import { audioPlayer, AudioPlaybackState, REAL_AUDIO_TRACKS } from '../utils/audioPlayer';
import { IOS_SPRING_SNAP } from '../utils/motion';
import { sound } from '../utils/audioHaptics';

type Tab = 'home' | 'radio' | 'library' | 'search';

const formatSeconds = (sec: number): string => {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60)
    .toString()
    .padStart(2, '0');
  return `${m}:${s}`;
};

/** Album art is drawn, not photographed: one neutral tile, one ink disc. */
const Artwork: React.FC<{ size: number; radius?: number }> = ({ size, radius }) => (
  <div
    className="flex items-center justify-center"
    style={{
      width: size,
      height: size,
      borderRadius: radius ?? Math.round(size * 0.24),
      background: 'var(--st-surface-2)',
      flex: '0 0 auto'
    }}
    aria-hidden="true"
  >
    <Disc3 size={Math.round(size * 0.42)} strokeWidth={1.2} style={{ color: 'var(--st-muted)' }} />
  </div>
);

export const MusicApp: React.FC = () => {
  const [playback, setPlayback] = useState<AudioPlaybackState>(() => audioPlayer.getState());
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState('library');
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

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return REAL_AUDIO_TRACKS;
    return REAL_AUDIO_TRACKS.filter((item) =>
      [item.title, item.artist, item.album, item.genre].some((value) => value.toLowerCase().includes(q))
    );
  }, [query]);

  const playAt = (index: number) => {
    sound.tap();
    if (index === playback.currentTrackIndex) audioPlayer.toggle();
    else audioPlayer.playTrack(index);
  };

  const TrackRow: React.FC<{ index: number }> = ({ index }) => {
    const item = REAL_AUDIO_TRACKS[index];
    const current = playback.currentTrackIndex === index;
    return (
      <div
        className="st-row st-row--tap"
        role="button"
        tabIndex={0}
        onClick={() => playAt(index)}
        data-testid={`music-track-${item.id}`}
      >
        <Artwork size={42} radius={12} />
        <span className="st-row__body">
          <span className="st-row__title" style={{ color: current ? 'var(--st-ink)' : undefined }}>
            {item.title}
          </span>
          <span className="st-row__caption">
            {item.artist} · {item.album}
          </span>
        </span>
        {current && playback.isPlaying ? (
          <span className="flex shrink-0 items-end gap-0.5" aria-label="Playing">
            <span className="animate-bounce" style={{ width: 2, height: 8, background: 'var(--st-ink)', animationDelay: '-0.3s' }} />
            <span className="animate-bounce" style={{ width: 2, height: 12, background: 'var(--st-ink)', animationDelay: '-0.15s' }} />
            <span className="animate-bounce" style={{ width: 2, height: 6, background: 'var(--st-ink)' }} />
          </span>
        ) : (
          <span className="st-caption" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {item.durationFormatted}
          </span>
        )}
      </div>
    );
  };

  const tabs: StudioTab[] = [
    { id: 'home', label: 'Home', icon: <House /> },
    { id: 'radio', label: 'Radio', icon: <RadioIcon /> },
    { id: 'library', label: 'Library', icon: <LibraryIcon /> },
    { id: 'search', label: 'Search', icon: <Search /> }
  ];

  return (
    <StudioScreen
      tabs={tabs}
      activeTab={tab}
      onTabChange={(next) => {
        sound.tap();
        setTab(next);
      }}
      bottomInset={expanded ? 112 : undefined}
    >
      <StudioTopBar
        actions={
          track ? (
            <StudioIconButton label="Open the player" onClick={() => setExpanded(true)}>
              <ListMusic size={16} strokeWidth={1.8} />
            </StudioIconButton>
          ) : undefined
        }
      />

      {tab === 'home' && (
        <>
          <StudioHeadline
            title="Music"
            caption="Two loops that play while the build runs. Audio is a real file, not a placeholder."
          />

          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1" style={{ scrollbarWidth: 'none' }}>
            {REAL_AUDIO_TRACKS.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => playAt(index)}
                className="w-[132px] shrink-0 text-left"
              >
                <Artwork size={132} radius={18} />
                <span className="st-row__title" style={{ display: 'block', marginTop: 8 }}>
                  {item.title}
                </span>
                <span className="st-row__caption" style={{ display: 'block' }}>
                  {item.artist}
                </span>
              </button>
            ))}
          </div>

          <StudioSection title="Top picks">
            <StudioCard padded={false}>
              {REAL_AUDIO_TRACKS.map((item, index) => (
                <TrackRow key={`pick-${item.id}`} index={index} />
              ))}
            </StudioCard>
          </StudioSection>
        </>
      )}

      {tab === 'radio' && (
        <>
          <StudioHeadline title="Radio" caption="Album order, played straight through." />

          <StudioCard onClick={() => playAt(0)} className="flex items-center gap-3">
            <Artwork size={54} radius={16} />
            <div className="flex flex-1 flex-col gap-0.5">
              <span className="st-row__title">Portfolio radio</span>
              <span className="st-row__caption">Rhythm Funk, Tokyo Funk, on repeat</span>
            </div>
            <StudioChip active>Play</StudioChip>
          </StudioCard>

          <StudioSection title="Stations">
            <StudioCard padded={false}>
              {REAL_AUDIO_TRACKS.map((item, index) => (
                <div
                  key={item.id}
                  className="st-row st-row--tap"
                  role="button"
                  tabIndex={0}
                  onClick={() => playAt(index)}
                >
                  <Artwork size={42} radius={999} />
                  <span className="st-row__body">
                    <span className="st-row__title">{item.album} radio</span>
                    <span className="st-row__caption">{item.genre}</span>
                  </span>
                </div>
              ))}
            </StudioCard>
          </StudioSection>
        </>
      )}

      {tab === 'library' && (
        <>
          <StudioHeadline title="Library" caption={`${REAL_AUDIO_TRACKS.length} tracks on the device.`} />

          <StudioCard padded={false}>
            {REAL_AUDIO_TRACKS.map((item, index) => (
              <TrackRow key={item.id} index={index} />
            ))}
          </StudioCard>

          <StudioSection title="Playing">
            <StudioCard onClick={() => setExpanded(true)} className="flex items-center gap-3">
              <Artwork size={46} radius={14} />
              <div className="flex flex-1 flex-col gap-0.5">
                <span className="st-row__title">{track?.title ?? 'Nothing playing'}</span>
                <span className="st-row__caption">
                  {formatSeconds(playback.currentTime)} / {formatSeconds(playback.duration)}
                </span>
              </div>
              <StudioChip onClick={() => playAt(playback.currentTrackIndex)}>
                {playback.isPlaying ? 'Pause' : 'Play'}
              </StudioChip>
            </StudioCard>
          </StudioSection>
        </>
      )}

      {tab === 'search' && (
        <>
          <StudioHeadline title="Search" caption="Filter by artist, album or genre." />

          <div className="relative">
            <Search
              size={15}
              strokeWidth={1.9}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--st-muted)' }}
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Artists, albums, genres"
              aria-label="Search music"
              className="st-input"
              style={{ paddingLeft: 36 }}
            />
          </div>

          <StudioCard padded={false}>
            {results.length === 0 ? (
              <div className="st-row">
                <span className="st-row__body">
                  <span className="st-row__caption">Nothing matches that.</span>
                </span>
              </div>
            ) : (
              results.map((item) => (
                <TrackRow key={`search-${item.id}`} index={REAL_AUDIO_TRACKS.findIndex((entry) => entry.id === item.id)} />
              ))
            )}
          </StudioCard>
        </>
      )}

      <AnimatePresence>
        {expanded && track ? (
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
            className="absolute inset-0 z-50 flex flex-col"
            style={{ background: 'var(--st-bg)' }}
          >
            <div className="flex flex-col gap-4" style={{ padding: '14px 16px 24px' }}>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  className="st-iconbtn"
                  aria-label="Close the player"
                  data-testid="music-collapse"
                >
                  <ListMusic size={16} strokeWidth={1.9} />
                </button>
                <span className="st-label">Now playing</span>
                <span style={{ width: 36 }} aria-hidden="true" />
              </div>

              <div style={{ paddingLeft: 12, paddingRight: 12 }}>
                <Artwork size={286} radius={24} />
              </div>

              <div className="flex flex-col gap-1">
                <h1 className="st-title" style={{ fontSize: 24 }} data-testid="music-now-title">
                  {track.title}
                </h1>
                <p className="st-caption">
                  {track.artist} · {track.album}
                </p>
              </div>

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
                className="st-range"
              />
              <div className="flex justify-between">
                <span className="st-caption" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {formatSeconds(playback.currentTime)}
                </span>
                <span className="st-caption" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  -{formatSeconds(Math.max(0, playback.duration - playback.currentTime))}
                </span>
              </div>

              <div className="flex items-center justify-center gap-8">
                <button
                  type="button"
                  onClick={() => {
                    sound.tap();
                    audioPlayer.prev();
                  }}
                  aria-label="Previous track"
                  data-testid="music-prev"
                  className="flex items-center justify-center"
                  style={{ color: 'var(--st-ink)' }}
                >
                  <SkipBack size={30} strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={() => playAt(playback.currentTrackIndex)}
                  aria-label={playback.isPlaying ? 'Pause' : 'Play'}
                  data-testid="music-play"
                  className="flex items-center justify-center rounded-full"
                  style={{ width: 68, height: 68, background: 'var(--st-ink)', color: 'var(--st-bg)' }}
                >
                  {playback.isPlaying ? (
                    <Pause size={28} strokeWidth={1.8} />
                  ) : (
                    <Play size={28} strokeWidth={1.8} style={{ marginLeft: 3 }} />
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
                  className="flex items-center justify-center"
                  style={{ color: 'var(--st-ink)' }}
                >
                  <SkipForward size={30} strokeWidth={1.6} />
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <Volume2 size={15} strokeWidth={1.9} style={{ color: 'var(--st-muted)', flex: '0 0 auto' }} />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={playback.volume}
                  onChange={(event) => audioPlayer.setVolume(Number(event.target.value))}
                  aria-label="Volume"
                  data-testid="music-volume"
                  className="st-range"
                />
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </StudioScreen>
  );
};

export default MusicApp;
