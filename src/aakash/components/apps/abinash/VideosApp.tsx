import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play, X } from 'lucide-react';
import { AppHeader } from '../../ui/AppHeader';
import { PORTFOLIO_DATA } from '../../../data/portfolio';
import { resolveMediaUrl } from '../../../utils/mediaResolver';
import { VideoItem } from '../../../types/abinash';

/**
 * A wall of clips, no captions: each tile is the first frame of the video and
 * clicking one opens it full page in its own player.
 */
export const VideosApp: React.FC = () => {
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const videos = PORTFOLIO_DATA.videos;

  useEffect(() => {
    if (!activeVideo) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveVideo(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeVideo]);

  return (
    <div className="mac-app flex-1 min-h-0 w-full flex flex-col overflow-y-auto no-scrollbar pb-16 select-none">
      <AppHeader title="Videos" subtitle={`${videos.length} clips`} />

      <div className="p-3 grid grid-cols-2 gap-2.5">
        {videos.map((video) => {
          const src = resolveMediaUrl(video.url || video.filename, 'video');
          return (
            <button
              key={video.id}
              type="button"
              aria-label="Play video"
              onClick={() => setActiveVideo(video)}
              className="group relative aspect-video rounded-xl overflow-hidden border border-white/10 bg-zinc-900 cursor-pointer dark-surface"
            >
              {/* #t=0.1 makes the browser paint a frame instead of a blank box */}
              <video
                src={`${src}#t=0.1`}
                muted
                playsInline
                preload="metadata"
                className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
              />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="w-11 h-11 rounded-full bg-black/45 border border-white/30 backdrop-blur-md flex items-center justify-center text-white shadow-lg transition-transform group-hover:scale-105">
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {activeVideo &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black flex items-center justify-center"
            role="dialog"
            aria-modal="true"
            onClick={() => setActiveVideo(null)}
          >
            <video
              src={resolveMediaUrl(activeVideo.url || activeVideo.filename, 'video')}
              controls
              autoPlay
              playsInline
              className="w-full h-full object-contain bg-black"
              onClick={(event) => event.stopPropagation()}
            />
            <button
              type="button"
              aria-label="Close video"
              onClick={() => setActiveVideo(null)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>,
          document.body
        )}
    </div>
  );
};
