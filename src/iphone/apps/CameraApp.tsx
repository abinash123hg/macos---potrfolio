import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Aperture, Zap, ZapOff, Image as ImageIcon, SwitchCamera, CameraOff } from 'lucide-react';
import { useOSStore } from '../store/useOSStore';
import { IOS_SPRING_SNAP } from '../utils/motion';
import { sound } from '../utils/audioHaptics';
import { resolveMediaUrl } from '../utils/mediaResolver';

type FlashMode = 'off' | 'auto' | 'on';
type StyleId = 'standard' | 'warm' | 'cool';

const STYLES: { id: StyleId; label: string; css: string }[] = [
  { id: 'standard', label: 'Standard', css: 'none' },
  { id: 'warm', label: 'Warm', css: 'sepia(0.18) saturate(1.15) contrast(1.02)' },
  { id: 'cool', label: 'Cool', css: 'hue-rotate(-10deg) saturate(0.95) contrast(1.05)' }
];

const ZOOM_LEVELS = [0.5, 1, 2] as const;
const zoomScale = (zoom: number) => (zoom === 0.5 ? 1 : zoom === 1 ? 1.35 : 2);

// 'back'/'front' are not valid facingMode values; the real enums are
// environment/user. Each list falls back so single-camera devices still work.
const CAMERA_CONSTRAINTS: Record<'back' | 'front', MediaStreamConstraints[]> = {
  back: [
    { video: { facingMode: { exact: 'environment' } }, audio: false },
    { video: { facingMode: 'environment' }, audio: false },
    { video: true, audio: false }
  ],
  front: [
    { video: { facingMode: 'user' }, audio: false },
    { video: true, audio: false }
  ]
};

export const CameraApp: React.FC = () => {
  const { openApp, addCapturedPhoto, showToast, capturedPhotos } = useOSStore();
  const [flashMode, setFlashMode] = useState<FlashMode>('off');
  const [facingMode, setFacingMode] = useState<'back' | 'front'>('back');
  const [mode, setMode] = useState<'photo' | 'portrait' | 'video'>('photo');
  const [styleIndex, setStyleIndex] = useState(0);
  const [zoom, setZoom] = useState<number>(1);
  const [shutterEffect, setShutterEffect] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [focusPoint, setFocusPoint] = useState<{ x: number; y: number; key: number } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const viewfinderRef = useRef<HTMLDivElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const focusTimer = useRef<number | null>(null);

  const style = STYLES[styleIndex];

  useEffect(() => {
    let cancelled = false;
    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) return;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      let stream: MediaStream | null = null;
      for (const constraints of CAMERA_CONSTRAINTS[facingMode]) {
        try {
          stream = await navigator.mediaDevices.getUserMedia(constraints);
          break;
        } catch {
          stream = null;
        }
      }
      if (!stream) {
        setCameraReady(false);
        showToast({ id: `camera-unavailable-${Date.now()}`, title: 'Camera Permission Needed', subtitle: 'Allow camera access to capture a real photo.' });
        return;
      }
      if (cancelled) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraReady(true);
      }
    };
    setCameraReady(false);
    startCamera();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [facingMode]);

  // Torch where the hardware exposes it; silently ignored elsewhere (iOS "Auto" is a no-op until capture).
  useEffect(() => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    track
      .applyConstraints({ advanced: [{ torch: flashMode === 'on' } as MediaTrackConstraintSet] })
      .catch(() => undefined);
  }, [flashMode, facingMode]);

  useEffect(() => () => {
    if (focusTimer.current) window.clearTimeout(focusTimer.current);
  }, []);

  const handleFocus = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = viewfinderRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    setFocusPoint({ x, y, key: Date.now() });
    if (focusTimer.current) window.clearTimeout(focusTimer.current);
    focusTimer.current = window.setTimeout(() => setFocusPoint(null), 950);
  };

  const cycleFlash = () => {
    sound.tap();
    setFlashMode((current) => (current === 'off' ? 'auto' : current === 'auto' ? 'on' : 'off'));
  };

  const cycleStyle = () => {
    sound.tap();
    setStyleIndex((current) => (current + 1) % STYLES.length);
  };

  const handleSnap = () => {
    if (mode === 'video') {
      showToast({ id: `camera-video-${Date.now()}`, title: 'Video Mode', subtitle: 'Switch to Photo to capture in this preview.' });
      return;
    }
    const video = videoRef.current;
    if (video?.videoWidth && video.videoHeight) {
      const canvas = document.createElement('canvas');
      const z = zoomScale(zoom);
      const sourceWidth = video.videoWidth / z;
      const sourceHeight = video.videoHeight / z;
      canvas.width = sourceWidth;
      canvas.height = sourceHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.filter = style.css;
        if (facingMode === 'front') {
          context.translate(canvas.width, 0);
          context.scale(-1, 1);
        }
        context.drawImage(
          video,
          (video.videoWidth - sourceWidth) / 2,
          (video.videoHeight - sourceHeight) / 2,
          sourceWidth,
          sourceHeight,
          0,
          0,
          sourceWidth,
          sourceHeight
        );
        addCapturedPhoto({
          id: `camera-photo-${Date.now()}`,
          title: `${mode === 'portrait' ? 'Portrait' : 'Photo'} ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`,
          category: mode === 'portrait' ? 'Portrait' : 'Camera',
          description: 'Captured with the portfolio camera.',
          url: canvas.toDataURL('image/jpeg', 0.9),
          date: new Date().toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' }),
          location: 'This device'
        });
        showToast({ id: `camera-photo-${Date.now()}`, title: 'Photo Saved', subtitle: 'Your photo is available in Photos.' });
      }
    } else {
      showToast({ id: `camera-not-ready-${Date.now()}`, title: 'Camera Not Ready', subtitle: 'Wait for the live preview, then try again.' });
    }
    setShutterEffect(true);
    window.setTimeout(() => setShutterEffect(false), 200);
  };

  const lastPhoto = capturedPhotos[0];

  return (
    <div
      data-testid="camera-app"
      className="ios-keep-dark flex-1 min-h-0 w-full bg-black text-white flex flex-col overflow-hidden select-none"
    >
      {/* Live viewfinder — edge to edge, all chrome floats over it */}
      <div
        ref={viewfinderRef}
        onPointerDown={handleFocus}
        className="relative flex-1 min-h-0 overflow-hidden bg-black"
      >
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            filter: style.css,
            transform: `scale(${zoomScale(zoom)})${facingMode === 'front' ? ' scaleX(-1)' : ''}`
          }}
        />

        {!cameraReady && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/45">
            <CameraOff className="w-9 h-9" />
            <span className="text-[13px]">Camera Unavailable</span>
          </div>
        )}

        {/* Rule-of-thirds grid */}
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
          <div className="border-r border-b border-white/20" />
          <div className="border-r border-b border-white/20" />
          <div className="border-b border-white/20" />
          <div className="border-r border-b border-white/20" />
          <div className="border-r border-b border-white/20" />
          <div className="border-b border-white/20" />
          <div className="border-r border-white/20" />
          <div className="border-r border-white/20" />
          <div />
        </div>

        {/* Shutter flash */}
        <AnimatePresence>
          {shutterEffect && (
            <motion.div
              initial={{ opacity: 0.9 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="absolute inset-0 bg-white z-20 pointer-events-none"
            />
          )}
        </AnimatePresence>

        {/* Tap-to-focus reticle */}
        <AnimatePresence>
          {focusPoint && (
            <motion.div
              key={focusPoint.key}
              initial={{ opacity: 0, scale: 1.35 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={IOS_SPRING_SNAP}
              className="absolute w-[74px] h-[74px] border border-[#ffd60a] pointer-events-none"
              style={{ left: focusPoint.x - 37, top: focusPoint.y - 37 }}
            />
          )}
        </AnimatePresence>

        {/* Top controls */}
        <div className="absolute top-2 inset-x-3 z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={cycleFlash}
            onPointerDown={(event) => event.stopPropagation()}
            aria-label={`Flash: ${flashMode}`}
            data-testid="camera-flash"
            className={`flex items-center gap-1.5 h-8 px-2.5 rounded-full backdrop-blur-md active:opacity-70 ${
              flashMode === 'off' ? 'bg-black/35 text-white' : 'bg-[#ffd60a] text-black'
            }`}
          >
            {flashMode === 'off' ? <ZapOff className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
            <span className="text-[10px] font-semibold uppercase tracking-wide">
              {flashMode === 'off' ? 'Off' : flashMode === 'auto' ? 'Auto' : 'On'}
            </span>
          </button>

          <button
            type="button"
            onClick={cycleStyle}
            onPointerDown={(event) => event.stopPropagation()}
            aria-label={`Style: ${style.label}`}
            data-testid="camera-style"
            className="flex items-center gap-1.5 h-8 px-2.5 rounded-full bg-black/35 backdrop-blur-md active:opacity-70"
          >
            <Aperture className={`w-4 h-4 ${style.id === 'standard' ? 'text-white' : style.id === 'warm' ? 'text-amber-300' : 'text-sky-300'}`} />
            <span className="text-[10px] font-semibold tracking-wide">{style.label}</span>
          </button>
        </div>

        {/* Zoom picker */}
        <div className="absolute bottom-3 inset-x-0 z-10 flex justify-center">
          <div className="flex items-center gap-1 p-0.5 rounded-full bg-black/40 backdrop-blur-md">
            {ZOOM_LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => {
                  sound.tap();
                  setZoom(level);
                }}
                onPointerDown={(event) => event.stopPropagation()}
                data-testid={`camera-zoom-${level}`}
                className={`w-9 h-9 rounded-full text-[11px] font-semibold transition-colors ${
                  zoom === level ? 'bg-[#ffd60a] text-black' : 'text-white/85'
                }`}
              >
                {level}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Modes */}
      <div className="shrink-0 flex items-center justify-center gap-7 pt-2.5 pb-1">
        {(['video', 'photo', 'portrait'] as const).map((entry) => (
          <button
            key={entry}
            type="button"
            data-testid={`camera-mode-${entry}`}
            onClick={() => {
              sound.tap();
              setMode(entry);
            }}
            className={`text-[12px] font-semibold uppercase tracking-wide ${
              mode === entry ? 'text-[#ffd60a]' : 'text-white/55'
            }`}
          >
            {entry}
          </button>
        ))}
      </div>

      {/* Shutter row */}
      <div className="shrink-0 flex items-center justify-between px-8 pt-2 pb-3">
        <button
          type="button"
          onClick={() => openApp('photos')}
          aria-label="Photos"
          data-testid="camera-thumbnail"
          className="w-11 h-11 rounded-lg overflow-hidden bg-[#1c1c1e] border border-white/20 flex items-center justify-center"
        >
          {lastPhoto ? (
            <img src={resolveMediaUrl(lastPhoto.url)} alt="Last photo" className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-5 h-5 text-white/45" />
          )}
        </button>

        <button
          type="button"
          onClick={handleSnap}
          aria-label={mode === 'video' ? 'Record' : 'Take photo'}
          data-testid="camera-shutter"
          className="w-[70px] h-[70px] rounded-full border-[3px] border-white p-[5px] flex items-center justify-center active:scale-95 transition-transform"
        >
          <span
            className={`block w-full h-full transition-all ${
              mode === 'video' ? 'rounded-[7px] bg-[#ff453a]' : 'rounded-full bg-white active:bg-zinc-300'
            }`}
          />
        </button>

        <button
          type="button"
          onClick={() => {
            sound.tap();
            setFacingMode((current) => (current === 'back' ? 'front' : 'back'));
          }}
          aria-label="Flip camera"
          data-testid="camera-flip"
          className="w-11 h-11 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center active:opacity-70"
        >
          <SwitchCamera className="w-5 h-5 text-white" />
        </button>
      </div>
    </div>
  );
};

export default CameraApp;
