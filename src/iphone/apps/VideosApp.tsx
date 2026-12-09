import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, X } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioCard,
  StudioChip,
  StudioIconButton
} from '../components/studio';
import { useOSStore } from '../store/useOSStore';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { VideoItem } from '../types';
import { resolveMediaWebm } from '../utils/mediaResolver';
import { IOS_SPRING_SNAP } from '../utils/motion';

export const VideosApp: React.FC = () => {
  const { recordedVideos } = useOSStore();
  const videos: VideoItem[] = [...recordedVideos, ...(PORTFOLIO_DATA.videos || [])];

  const [category, setCategory] = useState('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const categories = ['All', ...Array.from(new Set(videos.map((video) => video.category)))];
  const list = category === 'All' ? videos : videos.filter((video) => video.category === category);
  const active = activeIndex !== null ? list[activeIndex] : null;

  useEffect(() => {
    const onEdgeBack = (event: Event) => {
      if (fullscreen) {
        event.preventDefault();
        setFullscreen(false);
        return;
      }
      if (activeIndex === null) return;
      event.preventDefault();
      setActiveIndex(null);
      setPlaying(false);
    };
    window.addEventListener('ios:edge-back', onEdgeBack);
    return () => window.removeEventListener('ios:edge-back', onEdgeBack);
  }, [activeIndex, fullscreen]);

  const open = (index: number) => {
    setActiveIndex(index);
    setPlaying(true);
    setFullscreen(false);
  };

  const step = (delta: number) => {
    if (activeIndex === null) return;
    setActiveIndex((activeIndex + delta + list.length) % list.length);
    setPlaying(true);
  };

  const togglePlay = () => {
    const node = videoRef.current;
    if (!node) return;
    if (node.paused) {
      node.play();
      setPlaying(true);
    } else {
      node.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const node = videoRef.current;
    if (!node) return;
    node.muted = !node.muted;
    setMuted(node.muted);
  };

  return (
    <StudioScreen>
      <StudioTopBar
        actions={
          <StudioIconButton label="Play the reel" onClick={() => open(0)}>
            <Play size={16} strokeWidth={1.9} />
          </StudioIconButton>
        }
      />

      <StudioHeadline title="Videos" caption={`${videos.length} rendered motion studies, ${list.length} in this view.`} />

      <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1" style={{ scrollbarWidth: 'none' }}>
        {categories.map((entry) => (
          <StudioChip key={entry} active={entry === category} onClick={() => setCategory(entry)}>
            {entry}
          </StudioChip>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        {list.map((video, index) => (
          <StudioCard key={video.id} onClick={() => open(index)} padded={false} className="overflow-hidden">
            <div className="relative w-full" style={{ aspectRatio: '16 / 9', background: '#000' }}>
              <video muted playsInline preload="metadata" className="h-full w-full object-cover">
                {resolveMediaWebm(video.url) ? <source src={resolveMediaWebm(video.url)} type="video/webm" /> : null}
                <source src={video.url} type="video/mp4" />
              </video>
              <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
                <span
                  className="flex items-center justify-center rounded-full"
                  style={{ width: 46, height: 46, background: 'rgba(255,255,255,0.9)', color: '#111113' }}
                >
                  <Play size={18} strokeWidth={2.2} style={{ marginLeft: 2 }} />
                </span>
              </div>
              <span
                className="st-pill absolute"
                style={{ top: 10, right: 10, background: 'rgba(0,0,0,0.55)', color: '#fff' }}
              >
                {video.duration}
              </span>
            </div>

            <div className="flex flex-col gap-1.5" style={{ padding: 15 }}>
              <div className="flex items-center justify-between gap-2">
                <StudioChip>{video.category}</StudioChip>
                <span className="st-caption">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="st-heading">{video.title}</h3>
              <p className="st-caption" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {video.description}
              </p>
            </div>
          </StudioCard>
        ))}
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={IOS_SPRING_SNAP}
            className="absolute inset-0 z-50 flex flex-col"
            style={{ background: '#000', color: '#fff' }}
          >
            {!fullscreen && (
              <div className="flex items-start justify-between gap-3 px-4 pb-3 pt-4">
                <div className="min-w-0">
                  <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', opacity: 0.6 }}>
                    {active.category} · {active.duration}
                  </p>
                  <h2 style={{ fontSize: 16, fontWeight: 600, letterSpacing: '-0.01em' }} className="truncate">
                    {active.title}
                  </h2>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFullscreen(true)}
                    aria-label="Fullscreen"
                    className="flex h-9 w-9 items-center justify-center rounded-full"
                    style={{ background: 'rgba(255,255,255,0.14)' }}
                  >
                    <Maximize2 size={16} strokeWidth={1.9} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex(null)}
                    aria-label="Close player"
                    className="flex h-9 w-9 items-center justify-center rounded-full"
                    style={{ background: 'rgba(255,255,255,0.14)' }}
                  >
                    <X size={17} strokeWidth={2} />
                  </button>
                </div>
              </div>
            )}

            <div className="relative flex flex-1 items-center justify-center px-2">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                controls
                controlsList="nofullscreen nodownload noremoteplayback"
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                className={fullscreen ? 'h-full w-full object-contain' : 'max-h-[62vh] w-full rounded-2xl object-contain'}
              >
                {resolveMediaWebm(active.url) ? <source src={resolveMediaWebm(active.url)} type="video/webm" /> : null}
                <source src={active.url} type="video/mp4" />
              </video>

              {fullscreen ? (
                <button
                  type="button"
                  onClick={() => setFullscreen(false)}
                  aria-label="Exit fullscreen"
                  className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full"
                  style={{ background: 'rgba(0,0,0,0.55)' }}
                >
                  <X size={17} strokeWidth={2} />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous video"
                    className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full"
                    style={{ background: 'rgba(0,0,0,0.55)' }}
                  >
                    <ChevronLeft size={18} strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next video"
                    className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full"
                    style={{ background: 'rgba(0,0,0,0.55)' }}
                  >
                    <ChevronRight size={18} strokeWidth={2} />
                  </button>
                </>
              )}
            </div>

            {!fullscreen && (
              <div className="flex flex-col gap-3 px-4 pb-6 pt-3">
                <p style={{ fontSize: 13, lineHeight: 1.5, opacity: 0.78 }}>{active.description}</p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={playing ? 'Pause' : 'Play'}
                    className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full"
                    style={{ background: '#fff', color: '#111113', fontSize: 13, fontWeight: 600 }}
                  >
                    {playing ? <Pause size={15} strokeWidth={2} /> : <Play size={15} strokeWidth={2} />}
                    {playing ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={muted ? 'Unmute' : 'Mute'}
                    className="flex h-10 items-center justify-center gap-2 rounded-full px-4"
                    style={{ background: 'rgba(255,255,255,0.14)', fontSize: 13, fontWeight: 600 }}
                  >
                    {muted ? 'Muted' : 'Sound'}
                  </button>
                </div>
                <p style={{ fontSize: 11, opacity: 0.5 }}>
                  Video {(activeIndex ?? 0) + 1} of {list.length}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </StudioScreen>
  );
};

export default VideosApp;
