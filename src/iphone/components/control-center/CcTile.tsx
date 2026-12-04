import React from 'react';
import {
  Bluetooth,
  Calculator,
  Camera,
  Cast,
  Flame,
  Home,
  Moon,
  Plane,
  Radio,
  RotateCw,
  Share2,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  Timer,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  Battery,
  Video,
  FileText,
  Play,
  Pause,
  SkipForward,
  Lock,
  type LucideIcon
} from 'lucide-react';
import { useOSStore } from '../../store/useOSStore';
import { CcSize } from '../../data/ccControls';
import { REAL_AUDIO_TRACKS } from '../../utils/audioPlayer';

export interface CcTileActions {
  openSheet: (sheet: string) => void;
  openPage: (kind: 'music' | 'home' | 'connectivity') => void;
}

const radiusFor = (size: CcSize) => (size === 'small' || size === 'medium' ? 'rounded-full' : 'rounded-[26px]');

const TileButton: React.FC<{
  size: CcSize;
  active?: boolean;
  activeClass?: string;
  icon: LucideIcon;
  label?: string;
  sublabel?: string;
  onClick?: () => void;
  onLongPress?: () => void;
  wide?: boolean;
  children?: React.ReactNode;
  disabled?: boolean;
}> = ({ size, active, activeClass, icon: Icon, label, sublabel, onClick, onLongPress, children, disabled }) => {
  const timer = React.useRef<number | null>(null);
  const start = () => {
    if (!onLongPress) return;
    timer.current = window.setTimeout(() => {
      timer.current = null;
      onLongPress();
    }, 420);
  };
  const cancel = () => {
    if (timer.current) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        if (timer.current === null) onClick?.();
      }}
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => {
        e.preventDefault();
        onLongPress?.();
      }}
      className={`relative w-full h-full ${radiusFor(size)} border border-white/15 flex flex-col items-center justify-center gap-0.5 transition-[background-color,transform,color] duration-150 active:scale-[0.96] ${
        active ? activeClass || 'bg-[#0a84ff] text-white' : 'bg-[#1c1c1e]/80 text-white/90'
      } ${disabled ? 'opacity-45' : ''}`}
      style={{
        backdropFilter: 'blur(24px) saturate(160%)',
        WebkitBackdropFilter: 'blur(24px) saturate(160%)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 6px 16px rgba(0,0,0,0.22)'
      }}
    >
      {children ?? (
        <>
          <Icon className={size === 'small' ? 'w-[22px] h-[22px]' : 'w-[24px] h-[24px]'} strokeWidth={2.1} />
          {label && <span className="text-[9px] font-semibold leading-none mt-0.5">{label}</span>}
          {sublabel && <span className="text-[8px] leading-none opacity-70">{sublabel}</span>}
        </>
      )}
    </button>
  );
};

const VerticalSlider: React.FC<{
  size: CcSize;
  value: number;
  onChange: (value: number) => void;
  mode: 'brightness' | 'volume';
  onLongPress: () => void;
}> = ({ size, value, onChange, mode, onLongPress }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = React.useState(false);
  const timer = React.useRef<number | null>(null);

  const apply = (clientY: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = Math.round(((rect.bottom - clientY) / rect.height) * 100);
    onChange(Math.max(mode === 'brightness' ? 8 : 0, Math.min(100, pct)));
  };

  return (
    <div
      ref={ref}
      data-cc-slider={mode}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
        apply(e.clientY);
        timer.current = window.setTimeout(() => {
          timer.current = null;
          onLongPress();
        }, 480);
      }}
      onPointerMove={(e) => {
        if (dragging) apply(e.clientY);
      }}
      onPointerUp={() => {
        setDragging(false);
        if (timer.current) {
          window.clearTimeout(timer.current);
          timer.current = null;
        }
      }}
      className={`relative w-full h-full overflow-hidden ${radiusFor(size)} border border-white/15 cursor-pointer touch-none transition-transform duration-150 ${
        dragging ? 'scale-[1.04]' : ''
      }`}
      style={{
        backdropFilter: 'blur(24px) saturate(160%)',
        WebkitBackdropFilter: 'blur(24px) saturate(160%)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 6px 16px rgba(0,0,0,0.22)'
      }}
    >
      <div className="absolute inset-0 bg-[#1c1c1e]/80" />
      <div
        className="absolute inset-x-0 bottom-0 bg-white transition-[height] duration-75"
        style={{ height: `${value}%` }}
      />
      <div className="absolute inset-0 flex items-center justify-center mix-blend-difference text-white">
        {mode === 'brightness' ? (
          <Sun className="w-6 h-6" strokeWidth={2.2} />
        ) : value === 0 ? (
          <VolumeX className="w-6 h-6" strokeWidth={2.2} />
        ) : (
          <Volume2 className="w-6 h-6" strokeWidth={2.2} />
        )}
      </div>
    </div>
  );
};

export const CcTile: React.FC<{ id: string; size: CcSize; actions: CcTileActions }> = ({ id, size, actions }) => {
  const store = useOSStore();
  const {
    wifi,
    toggleWifi,
    bluetooth,
    toggleBluetooth,
    airplaneMode,
    toggleAirplaneMode,
    cellularData,
    toggleCellularData,
    orientationLocked,
    toggleOrientationLock,
    focusMode,
    toggleFocusMode,
    focusModeType,
    brightness,
    setBrightness,
    volume,
    setVolume,
    flashlight,
    toggleFlashlight,
    lowPowerMode,
    toggleLowPowerMode,
    screenRecordingState,
    screenRecordingCountdown,
    screenRecordingDuration,
    startScreenRecording,
    isPlayingMedia,
    toggleMediaPlay,
    nextMediaTrack,
    currentTrackIndex,
    theme,
    toggleTheme,
    openApp,
    textSizePercent,
    setTextSizePercent,
    airDropMode,
    setAirDropMode,
    vpnConnected,
    toggleVPN,
    personalHotspot,
    togglePersonalHotspot
  } = store;

  const currentTrack = REAL_AUDIO_TRACKS[currentTrackIndex] || REAL_AUDIO_TRACKS[0];

  switch (id) {
    case 'connectivity':
      return (
        <div
          className="relative w-full h-full rounded-[30px] border border-white/15 p-2 grid grid-cols-2 gap-1.5"
          style={{
            backdropFilter: 'blur(24px) saturate(160%)',
            WebkitBackdropFilter: 'blur(24px) saturate(160%)',
            background: 'rgba(28,28,30,0.72)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 6px 16px rgba(0,0,0,0.22)'
          }}
        >
          <button
            type="button"
            onClick={toggleAirplaneMode}
            className={`rounded-full flex items-center justify-center transition-colors active:scale-95 ${
              airplaneMode ? 'bg-[#ff9f0a] text-white' : 'bg-white/12 text-white'
            }`}
            aria-label="Airplane Mode"
          >
            <Plane className="w-5 h-5" strokeWidth={2.1} />
          </button>
          <button
            type="button"
            onClick={toggleCellularData}
            disabled={airplaneMode}
            className={`rounded-full flex items-center justify-center transition-colors active:scale-95 ${
              cellularData && !airplaneMode ? 'bg-[#30d158] text-white' : 'bg-white/12 text-white/60'
            }`}
            aria-label="Cellular Data"
          >
            <Radio className="w-5 h-5" strokeWidth={2.1} />
          </button>
          <button
            type="button"
            onClick={toggleWifi}
            onContextMenu={(e) => {
              e.preventDefault();
              actions.openSheet('connectivity');
            }}
            className={`rounded-full flex items-center justify-center transition-colors active:scale-95 ${
              wifi ? 'bg-[#0a84ff] text-white' : 'bg-white/12 text-white'
            }`}
            aria-label="Wi-Fi"
          >
            {wifi ? <Wifi className="w-5 h-5" strokeWidth={2.1} /> : <WifiOff className="w-5 h-5" strokeWidth={2.1} />}
          </button>
          <button
            type="button"
            onClick={toggleBluetooth}
            onContextMenu={(e) => {
              e.preventDefault();
              actions.openSheet('connectivity');
            }}
            className={`rounded-full flex items-center justify-center transition-colors active:scale-95 ${
              bluetooth ? 'bg-[#0a84ff] text-white' : 'bg-white/12 text-white'
            }`}
            aria-label="Bluetooth"
          >
            <Bluetooth className="w-5 h-5" strokeWidth={2.1} />
          </button>
        </div>
      );

    case 'media':
      return (
        <div
          className="relative w-full h-full rounded-[30px] border border-white/15 p-3 flex flex-col text-left"
          style={{
            backdropFilter: 'blur(24px) saturate(160%)',
            WebkitBackdropFilter: 'blur(24px) saturate(160%)',
            background: 'rgba(28,28,30,0.72)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 6px 16px rgba(0,0,0,0.22)'
          }}
        >
          <button
            type="button"
            onClick={() => actions.openPage('music')}
            aria-label={`Open the Music controls for ${currentTrack.title}`}
            className="flex-1 min-h-0 w-full flex items-center text-left active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center gap-2.5 w-full">
              <div className={`w-9 h-9 rounded-[10px] bg-gradient-to-tr ${currentTrack.coverColor} flex items-center justify-center text-white shrink-0`}>
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-white truncate">{currentTrack.title}</div>
                <div className="text-[9px] text-white/60 truncate">{currentTrack.artist}</div>
              </div>
            </div>
          </button>
          <div className="flex items-center justify-between w-full mt-1">
            <div className="flex items-end gap-0.5 h-4">
              {[40, 90, 60, 100, 50].map((h, i) => (
                <span
                  key={i}
                  className={`w-1 rounded-full bg-white ${isPlayingMedia ? 'animate-pulse' : 'opacity-40'}`}
                  style={{ height: isPlayingMedia ? `${h}%` : '25%', animationDelay: `${i * 120}ms` }}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={isPlayingMedia ? 'Pause' : 'Play'}
                onClick={toggleMediaPlay}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 active:scale-95 transition-all flex items-center justify-center text-white"
              >
                {isPlayingMedia ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
              </button>
              <button
                type="button"
                aria-label="Next track"
                onClick={nextMediaTrack}
                className="w-7 h-7 rounded-full hover:bg-white/15 active:scale-95 transition-all flex items-center justify-center text-white/80"
              >
                <SkipForward className="w-4 h-4 fill-current" />
              </button>
            </div>
          </div>
        </div>
      );

    case 'brightness':
      return (
        <VerticalSlider
          size={size}
          value={brightness}
          onChange={setBrightness}
          mode="brightness"
          onLongPress={() => actions.openSheet('brightness')}
        />
      );

    case 'volume':
      return (
        <VerticalSlider
          size={size}
          value={volume}
          onChange={setVolume}
          mode="volume"
          onLongPress={() => actions.openSheet('volume')}
        />
      );

    case 'orientation':
      return (
        <TileButton
          size={size}
          active={orientationLocked}
          activeClass="bg-white text-zinc-900"
          icon={RotateCw}
          onClick={toggleOrientationLock}
        />
      );

    case 'mirroring':
      return (
        <TileButton size={size} icon={Cast} onClick={() => actions.openSheet('connectivity')} />
      );

    case 'focus':
      return (
        <TileButton
          size={size}
          active={focusMode}
          activeClass="bg-[#5e5ce6] text-white"
          icon={Moon}
          label={focusMode ? focusModeType : 'Focus'}
          onClick={toggleFocusMode}
          onLongPress={() => actions.openSheet('focus')}
        />
      );

    case 'dark_mode':
      return (
        <TileButton
          size={size}
          active={theme === 'dark'}
          activeClass="bg-[#5e5ce6] text-white"
          icon={Moon}
          label={theme === 'dark' ? 'Dark' : 'Light'}
          onClick={toggleTheme}
        />
      );

    case 'flashlight':
      return (
        <TileButton
          size={size}
          active={flashlight}
          activeClass="bg-white text-zinc-900"
          icon={Flame}
          onClick={toggleFlashlight}
          onLongPress={() => actions.openSheet('flashlight')}
        />
      );

    case 'timer':
      return <TileButton size={size} icon={Timer} onClick={() => actions.openSheet('timer')} />;

    case 'calculator':
      return <TileButton size={size} icon={Calculator} onClick={() => actions.openSheet('calculator')} />;

    case 'camera':
      return <TileButton size={size} icon={Camera} onClick={() => openApp('camera')} />;

    case 'notes':
      return <TileButton size={size} icon={FileText} onClick={() => openApp('notes')} />;

    case 'low_power':
      return (
        <TileButton
          size={size}
          active={lowPowerMode}
          activeClass="bg-[#ffd60a] text-zinc-900"
          icon={Battery}
          onClick={toggleLowPowerMode}
        />
      );

    case 'screen_recording':
      return (
        <TileButton
          size={size}
          active={screenRecordingState !== 'idle'}
          activeClass={screenRecordingState === 'countdown' ? 'bg-[#ffd60a] text-zinc-900' : 'bg-[#ff453a] text-white'}
          icon={Video}
          label={
            screenRecordingState === 'countdown'
              ? String(screenRecordingCountdown)
              : screenRecordingState === 'recording'
                ? `${screenRecordingDuration}s`
                : undefined
          }
          onClick={startScreenRecording}
        />
      );

    case 'text_size':
      return (
        <TileButton
          size={size}
          icon={Sliders}
          label={`${textSizePercent}%`}
          onClick={() => setTextSizePercent(textSizePercent === 100 ? 115 : textSizePercent === 115 ? 85 : 100)}
        />
      );

    case 'voice_memos':
      return <TileButton size={size} icon={FileText} onClick={() => openApp('notes')} />;

    case 'cellular_solo':
      return (
        <TileButton
          size={size}
          active={cellularData && !airplaneMode}
          activeClass="bg-[#30d158] text-white"
          icon={Radio}
          onClick={toggleCellularData}
          disabled={airplaneMode}
        />
      );

    case 'airdrop_solo':
      return (
        <TileButton
          size={size}
          active={airDropMode !== 'off'}
          icon={Share2}
          label={airDropMode === 'everyone' ? 'All' : airDropMode === 'contacts' ? 'Contacts' : 'Off'}
          onClick={() =>
            setAirDropMode(airDropMode === 'off' ? 'contacts' : airDropMode === 'contacts' ? 'everyone' : 'off')
          }
        />
      );

    case 'vpn_solo':
      return (
        <TileButton
          size={size}
          active={vpnConnected}
          activeClass="bg-[#5e5ce6] text-white"
          icon={ShieldCheck}
          onClick={toggleVPN}
        />
      );

    case 'home':
      return <TileButton size={size} icon={Home} onClick={() => actions.openPage('home')} />;

    case 'resume_shortcut':
      return (
        <a
          href="/Abinash-Swain-Resume.pdf"
          download="Abinash-Swain-Resume.pdf"
          className="w-full h-full rounded-full border border-white/15 px-4 flex items-center gap-2.5 bg-gradient-to-r from-[#0a84ff]/40 to-[#5e5ce6]/40 active:scale-[0.98] transition-transform"
        >
          <span className="w-8 h-8 rounded-full bg-[#0a84ff] flex items-center justify-center text-white shrink-0">
            <FileText className="w-4 h-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-[11px] font-semibold text-white truncate">Resume</span>
            <span className="block text-[9px] text-white/70 truncate">Tap to download</span>
          </span>
        </a>
      );

    case 'restart':
      return (
        <button
          type="button"
          onClick={() => {
            store.toggleControlCenter(false);
            store.setActiveApp(null);
            window.dispatchEvent(new CustomEvent('ios_restart_to_landing'));
          }}
          className="w-full h-full rounded-full border border-white/15 px-4 flex items-center gap-2.5 bg-gradient-to-r from-[#ff453a]/40 to-[#ff9f0a]/40 active:scale-[0.98] transition-transform"
        >
          <span className="w-8 h-8 rounded-full bg-[#ff453a] flex items-center justify-center text-white shrink-0">
            <RotateCw className="w-4 h-4" />
          </span>
          <span className="min-w-0 text-left">
            <span className="block text-[11px] font-semibold text-white truncate">Restart</span>
            <span className="block text-[9px] text-white/70 truncate">Landing page</span>
          </span>
        </button>
      );

    case 'hotspot':
      return (
        <TileButton
          size={size}
          active={personalHotspot}
          activeClass="bg-[#30d158] text-white"
          icon={Radio}
          onClick={togglePersonalHotspot}
        />
      );

    case 'lock':
      return <TileButton size={size} icon={Lock} onClick={() => store.toggleLock(true)} />;

    default:
      return <TileButton size={size} icon={Sliders} />;
  }
};
