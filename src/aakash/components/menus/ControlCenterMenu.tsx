import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Wifi,
  Bluetooth,
  Share2,
  Moon,
  Sun,
  Volume2,
  Play,
  Pause,
  Sparkles,
  ChevronRight,
  SlidersHorizontal,
  BriefcaseBusiness,
  Maximize2,
  Minimize2,
} from "lucide-react";
import music from "@aakash/configs/music";
import { useWindowSize } from "@aakash/hooks/useWindowSize";
import { useStore } from "@aakash/stores";
import { useClickOutside } from "@aakash/hooks";
import { haptic } from "@aakash/utils/haptics";
import { useOSStore } from "@aakash/store/useOSStore";

interface CCMProps {
  toggleControlCenter: () => void;
  toggleAudio: (target: boolean) => void;
  setBrightness: (value: number) => void;
  setVolume: (value: number) => void;
  playing: boolean;
  btnRef: React.RefObject<HTMLDivElement>;
}

interface RowProps {
  icon: React.ReactNode;
  title: string;
  detail: string;
  on: boolean;
  onClick: () => void;
  chevron?: boolean;
}

/** One connectivity row: circular glyph on the left, label + state, chevron. */
const ToggleRow = ({ icon, title, detail, on, onClick, chevron = true }: RowProps) => (
  <div
    data-haptic="toggle"
    onClick={onClick}
    className="flex items-center justify-between p-1.5 rounded-[9px] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
  >
    <div className="flex items-center gap-2">
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
          on
            ? "bg-[#007aff] text-white shadow-[0_1px_3px_rgba(0,122,255,0.4)]"
            : "bg-black/10 dark:bg-white/15 text-neutral-600 dark:text-white/75"
        }`}
      >
        {icon}
      </div>
      <div className="text-left">
        <div className="text-[11.5px] font-semibold leading-tight text-neutral-900 dark:text-white">
          {title}
        </div>
        <div className="text-[10px] leading-tight text-neutral-500 dark:text-white/55">
          {detail}
        </div>
      </div>
    </div>
    {chevron && <ChevronRight className="w-3 h-3 shrink-0 text-neutral-400 dark:text-white/40" />}
  </div>
);

interface SliderCardProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  icon: React.ReactNode;
}

/** macOS slider card: filled track, leading glyph, live percentage. */
const SliderCard = ({ label, value, onChange, icon }: SliderCardProps) => (
  <div className="rounded-[14px] bg-white/95 dark:bg-white/[0.07] mac-glass border border-black/10 dark:border-white/10 p-3 shadow-xs">
    <div className="flex items-center justify-between text-[11.5px] font-semibold text-neutral-900 dark:text-white mb-1.5">
      <span>{label}</span>
      <span className="text-[10px] font-normal text-neutral-500 dark:text-white/55">
        {Math.round(value)}%
      </span>
    </div>
    <div className="relative h-7 bg-black/15 dark:bg-black/35 rounded-full flex items-center px-2 overflow-hidden shadow-inner">
      <div
        className="absolute top-0 bottom-0 left-0 bg-white dark:bg-white/85 border border-black/10 dark:border-transparent shadow-xs rounded-full transition-[width] duration-75"
        style={{ width: `${value}%` }}
      />
      <span
        className={`relative z-10 ml-1 ${
          value > 18 ? "text-neutral-800" : "text-neutral-500 dark:text-white/70"
        }`}
      >
        {icon}
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(value)}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={label}
        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
      />
    </div>
  </div>
);

export default function ControlCenterMenu({
  toggleControlCenter,
  toggleAudio,
  setBrightness,
  setVolume,
  playing,
  btnRef,
}: CCMProps) {
  const controlCenterRef = useRef<HTMLDivElement>(null);
  const { wifi, bluetooth, airdrop, dark, brightness, volume, focusMode } = useStore((state) => ({
    wifi: state.wifi,
    bluetooth: state.bluetooth,
    airdrop: state.airdrop,
    dark: state.dark,
    brightness: state.brightness,
    volume: state.volume,
    focusMode: state.focusMode,
  }));

  const { toggleWIFI, toggleBluetooth, toggleAirdrop, toggleDark, toggleFocus } = useStore(
    (state) => ({
      toggleWIFI: state.toggleWIFI,
      toggleBluetooth: state.toggleBluetooth,
      toggleAirdrop: state.toggleAirdrop,
      toggleDark: state.toggleDark,
      toggleFocus: state.toggleFocus,
    })
  );

  const { openApp } = useOSStore();
  const { winWidth } = useWindowSize();
  const isMobile = winWidth < 768;

  // Full Screen tile — drives the browser's own fullscreen, so it also hides
  // the browser chrome and works regardless of which window is focused.
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => setIsFullscreen(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const toggleFullScreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      // Browsers may refuse (e.g. sandboxed iframes); leave the state as it is.
    }
  };

  useClickOutside(controlCenterRef, toggleControlCenter, [btnRef]);

  // One tick per 5% step while dragging instead of one per pointer event.
  const lastBrightness = useRef(brightness);
  const lastVolume = useRef(volume);

  const onBrightness = (value: number) => {
    setBrightness(value);
    if (Math.round(value / 5) !== Math.round(lastBrightness.current / 5)) haptic("tick");
    lastBrightness.current = value;
  };

  const onVolume = (value: number) => {
    setVolume(value);
    if (Math.round(value / 5) !== Math.round(lastVolume.current / 5)) haptic("tick");
    lastVolume.current = value;
  };

  // The tile already carries `data-haptic`, so no extra sound here.
  const openRecruiterView = () => {
    openApp("resume");
    toggleControlCenter();
  };

  return (
    <motion.div
      ref={controlCenterRef}
      data-control-center
      initial={isMobile ? { y: "-110%" } : { opacity: 0, y: -8, scale: 0.97 }}
      animate={isMobile ? { y: 0 } : { opacity: 1, y: 0, scale: 1 }}
      exit={isMobile ? { y: "-110%" } : { opacity: 0, y: -6, scale: 0.97 }}
      transition={
        isMobile
          ? { duration: 0.42, ease: [0.32, 0.72, 0, 1] }
          : { type: "spring", stiffness: 350, damping: 30, mass: 0.8 }
      }
      onClick={(event) => event.stopPropagation()}
      className={
        isMobile
          ? "fixed inset-x-0 top-0 z-[9990] rounded-b-[28px] px-3.5 pb-5 pt-14 text-neutral-800 dark:text-white bg-[#eef2f8]/90 dark:bg-[#1c1c1e]/90 mac-glass border-b border-black/10 dark:border-white/10 shadow-[0_24px_50px_rgba(0,0,0,0.28)] max-h-screen overflow-y-auto no-scrollbar select-none"
          : "fixed top-[32px] right-3 z-[9999] w-[325px] rounded-[18px] p-3 text-neutral-800 dark:text-white bg-[#eef2f8]/80 dark:bg-[#1f1f22]/85 mac-glass border border-black/10 dark:border-white/10 shadow-[0_24px_50px_rgba(0,0,0,0.22),0_4px_12px_rgba(0,0,0,0.08),inset_0_1px_1px_rgba(255,255,255,0.9)] dark:shadow-[0_24px_50px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12)] select-none"
      }
    >
      {/* System indicator pill */}
      <div className="mb-2.5 px-3 py-2 rounded-[13px] bg-white/95 dark:bg-white/[0.07] mac-glass border border-black/10 dark:border-white/10 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-full bg-orange-500 flex items-center justify-center text-white shadow-xs">
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-[12.5px] font-semibold text-neutral-900 dark:text-white leading-tight">
              System Settings
            </div>
            <div className="text-[10.5px] text-neutral-500 dark:text-white/55">
              Sound &amp; display
            </div>
          </div>
        </div>
        <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
      </div>

      {/* Connectivity + Focus / theme / recruiter view */}
      <div className={`grid gap-2.5 mb-2.5 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
        <div className="rounded-[14px] bg-white/95 dark:bg-white/[0.07] mac-glass border border-black/10 dark:border-white/10 p-2 shadow-xs space-y-1.5">
          <ToggleRow
            icon={<Wifi className="w-3.5 h-3.5 stroke-[2.2]" />}
            title="Wi-Fi"
            detail={wifi ? "Home" : "Off"}
            on={wifi}
            onClick={toggleWIFI}
          />
          <ToggleRow
            icon={<Bluetooth className="w-3.5 h-3.5 stroke-[2.2]" />}
            title="Bluetooth"
            detail={bluetooth ? "On" : "Off"}
            on={bluetooth}
            onClick={toggleBluetooth}
          />
          <ToggleRow
            icon={<Share2 className="w-3.5 h-3.5 stroke-[2.2]" />}
            title="AirDrop"
            detail={airdrop ? "Everyone" : "Off"}
            on={airdrop}
            onClick={toggleAirdrop}
          />
        </div>

        <div className="flex flex-col gap-2">
          <div
            data-haptic="toggle"
            onClick={toggleFocus}
            className="rounded-[14px] bg-white/95 dark:bg-white/[0.07] mac-glass border border-black/10 dark:border-white/10 p-2.5 shadow-xs flex items-center justify-between hover:bg-neutral-100 dark:hover:bg-white/[0.1] transition-all cursor-pointer flex-1"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  focusMode
                    ? "bg-[#5856d6] text-white shadow-[0_1px_3px_rgba(88,86,214,0.4)]"
                    : "bg-black/10 dark:bg-white/15 text-neutral-600 dark:text-white/75"
                }`}
              >
                <Moon className="w-3.5 h-3.5 fill-current" />
              </div>
              <div className="text-left min-w-0">
                <div className="text-[11px] font-semibold text-neutral-900 dark:text-white leading-tight whitespace-nowrap">
                  Do Not Disturb
                </div>
                <div className="text-[10px] text-neutral-500 dark:text-white/55 leading-tight">
                  {focusMode ? "On" : "Off"}
                </div>
              </div>
            </div>
            <ChevronRight className="w-3 h-3 shrink-0 text-neutral-400 dark:text-white/40" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div
              data-haptic="toggle"
              onClick={toggleDark}
              className="rounded-[14px] p-2.5 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer border bg-white/95 dark:bg-white/[0.07] border-black/10 dark:border-white/10 hover:bg-neutral-100 dark:hover:bg-white/[0.1] shadow-xs"
            >
              {dark ? (
                <Moon className="w-4 h-4 text-[#8b8bff]" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
              <span className="text-[9.5px] font-medium text-neutral-700 dark:text-white/80 text-center leading-tight">
                {dark ? "Dark Mode" : "Light Mode"}
              </span>
            </div>

            <div
              data-haptic="open"
              onClick={openRecruiterView}
              className="rounded-[14px] p-2.5 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer border bg-white/95 dark:bg-white/[0.07] border-black/10 dark:border-white/10 hover:bg-neutral-100 dark:hover:bg-white/[0.1] shadow-xs"
            >
              <BriefcaseBusiness className="w-4 h-4 text-[#007aff]" />
              <span className="text-[9.5px] font-medium text-neutral-700 dark:text-white/80 text-center leading-tight">
                HR View
              </span>
            </div>

            <div
              data-haptic="toggle"
              onClick={toggleFullScreen}
              title={isFullscreen ? "Exit Full Screen" : "Enter Full Screen"}
              className="col-span-2 rounded-[14px] p-2 flex items-center gap-2 transition-all cursor-pointer border bg-white/95 dark:bg-white/[0.07] border-black/10 dark:border-white/10 hover:bg-neutral-100 dark:hover:bg-white/[0.1] shadow-xs"
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  isFullscreen
                    ? "bg-[#007aff] text-white shadow-[0_1px_3px_rgba(0,122,255,0.4)]"
                    : "bg-black/10 dark:bg-white/15 text-neutral-600 dark:text-white/75"
                }`}
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </div>
              <div className="text-left min-w-0">
                <div className="text-[11px] font-semibold text-neutral-900 dark:text-white leading-tight whitespace-nowrap">
                  {isFullscreen ? "Exit Full" : "Full Screen"}
                </div>
                <div className="text-[10px] text-neutral-500 dark:text-white/55 leading-tight">
                  {isFullscreen ? "On" : "Off"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <SliderCard
          label="Display"
          value={brightness}
          onChange={onBrightness}
          icon={<Sun className="w-4 h-4 stroke-[2]" />}
        />

        <SliderCard
          label="Sound"
          value={volume}
          onChange={onVolume}
          icon={<Volume2 className="w-4 h-4 stroke-[2]" />}
        />

        {/* Now playing */}
        <div className="rounded-[14px] bg-white/95 dark:bg-white/[0.07] mac-glass border border-black/10 dark:border-white/10 p-3 shadow-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            {music.cover ? (
              <img
                src={music.cover}
                alt=""
                className="w-10 h-10 rounded-[8px] object-cover border border-black/5 dark:border-white/10 shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-[6px] bg-neutral-700 border border-black/5 flex items-center justify-center text-white shadow-inner shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
            )}
            <div className="min-w-0">
              <div className="text-[12px] font-semibold text-neutral-900 dark:text-white leading-tight truncate">
                {music.title}
              </div>
              <div className="text-[10.5px] text-neutral-500 dark:text-white/55 truncate">
                {playing ? music.artist : "Tap play to listen"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleAudio(!playing)}
              aria-label={playing ? "Pause" : "Play"}
              className="w-8 h-8 rounded-full bg-white dark:bg-white/90 hover:bg-neutral-100 flex items-center justify-center text-neutral-900 shadow-xs border border-black/10 cursor-pointer active:scale-95 transition-transform"
            >
              {playing ? (
                <Pause className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
