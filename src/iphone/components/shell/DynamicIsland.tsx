import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Music,
  Play,
  Pause,
  FileCheck,
  PhoneCall,
  Sparkles,
  X,
  Timer,
  BatteryCharging,
  PhoneOff
} from 'lucide-react';
import { useOSStore, OSState } from '../../store/useOSStore';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import { AppIconGlyph } from '../ui/AppIconGlyph';
import { IOS_SPRING_SNAP } from '../../utils/motion';
import { sound } from '../../utils/audioHaptics';

const formatClock = (ms: number) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

const formatElapsed = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

type IslandMode = OSState['dynamicIslandMode'];

const compactWidth: Record<string, number> = {
  idle: 126,
  charging: 74,
  music: 168,
  timer: 152,
  call: 158,
  'rag-task': 150,
  resume: 150,
  recording: 150,
  activity: 152
};

export const DynamicIsland: React.FC = () => {
  const {
    isDynamicIslandExpanded,
    dynamicIslandMode,
    toggleDynamicIsland,
    toggleControlCenter,
    isPlayingMusic,
    toggleMusic,
    currentTrackIndex,
    openApp,
    islandTimerEndsAt,
    clearIslandTimer,
    isCharging,
    batteryLevel,
    callContact,
    callStartedAt,
    endCall,
    showToast,
    islandActivity,
    clearIslandActivity
  } = useOSStore();

  const currentTrack = PORTFOLIO_DATA.musicTracks[currentTrackIndex];
  const [now, setNow] = React.useState(() => Date.now());
  const [chargingPulse, setChargingPulse] = React.useState(false);
  const holdTimer = React.useRef<number | null>(null);
  const longPressed = React.useRef(false);

  // One ticker drives the timer countdown, call duration and charging pulse.
  React.useEffect(() => {
    const needsTick =
      dynamicIslandMode === 'timer' ||
      dynamicIslandMode === 'call' ||
      chargingPulse ||
      isDynamicIslandExpanded;
    if (!needsTick) return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [dynamicIslandMode, chargingPulse, isDynamicIslandExpanded]);

  React.useEffect(() => {
    if (!isCharging) {
      setChargingPulse(false);
      return;
    }
    setChargingPulse(true);
    const id = window.setTimeout(() => setChargingPulse(false), 4600);
    return () => window.clearTimeout(id);
  }, [isCharging]);

  const remaining = islandTimerEndsAt ? islandTimerEndsAt - now : 0;
  const timerActive = dynamicIslandMode === 'timer' && islandTimerEndsAt != null;

  React.useEffect(() => {
    if (!timerActive || remaining > 0) return;
    clearIslandTimer();
    showToast({
      id: `timer-done-${Date.now()}`,
      title: 'Timer',
      subtitle: "Time's up",
      icon: 'clock',
      duration: 3000
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerActive, remaining > 0]);

  // A real island reports the cable only for the moment it goes in; a phone
  // that has been charging all afternoon shows the plain idle pill again.
  const displayMode: IslandMode | 'charging' =
    !isDynamicIslandExpanded && dynamicIslandMode === 'idle' && chargingPulse ? 'charging' : dynamicIslandMode;

  const openForMode = () => {
    if (displayMode === 'music') openApp('music');
    else if (displayMode === 'timer') toggleControlCenter(true);
    else if (displayMode === 'charging') openApp('settings');
    else if (displayMode === 'rag-task') openApp('projects');
    else if (displayMode === 'resume') openApp('resume');
    else if (displayMode === 'activity' && islandActivity) {
      const appId = islandActivity.appId;
      clearIslandActivity();
      openApp(appId);
    }
  };

  const handlePointerDown = () => {
    longPressed.current = false;
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => {
      longPressed.current = true;
      sound.tap();
      toggleDynamicIsland(true);
    }, 380);
  };

  const clearHold = () => {
    if (holdTimer.current) {
      window.clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
  };

  const handleClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (longPressed.current) {
      longPressed.current = false;
      return;
    }
    if (isDynamicIslandExpanded) return;
    openForMode();
  };

  const width = isDynamicIslandExpanded ? 232 : compactWidth[displayMode] ?? 150;
  const height = isDynamicIslandExpanded ? 86 : 37;
  const radius = isDynamicIslandExpanded ? 28 : 20;

  const renderCompact = () => {
    if (displayMode === 'charging') {
      return (
        <div className="w-full flex items-center justify-center gap-1">
          <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-[10px] font-semibold text-emerald-300 tabular-nums">
            {batteryLevel ?? 83}%
          </span>
        </div>
      );
    }
    if (displayMode === 'music') {
      return (
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-1.5 overflow-hidden">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
            <span className="text-[11px] font-medium truncate max-w-[104px] text-zinc-200">
              {currentTrack.title}
            </span>
          </div>
          <div className="flex items-center gap-1 text-rose-400">
            <span className="w-1 h-3 bg-rose-500 rounded-full animate-bounce [animation-delay:-0.2s]" />
            <span className="w-1 h-4 bg-rose-400 rounded-full animate-bounce [animation-delay:-0.1s]" />
            <span className="w-1 h-2 bg-rose-500 rounded-full animate-bounce" />
          </div>
        </div>
      );
    }
    if (displayMode === 'timer') {
      return (
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="relative flex w-4 h-4 items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-orange-400/50" />
              <Timer className="w-2.5 h-2.5 text-orange-400" />
            </span>
            <span className="text-[11px] font-medium text-orange-200 tabular-nums">
              {formatClock(remaining)}
            </span>
          </div>
          <span className="text-[9px] text-orange-400/80">Timer</span>
        </div>
      );
    }
    if (displayMode === 'call') {
      return (
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-medium text-zinc-100 truncate max-w-[92px]">
              {callContact || 'Call'}
            </span>
          </div>
          <span className="text-[10px] text-emerald-300 tabular-nums">
            {callStartedAt ? formatElapsed(now - callStartedAt) : '0:00'}
          </span>
        </div>
      );
    }
    if (displayMode === 'rag-task') {
      return (
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin [animation-duration:3s]" />
            <span className="text-[11px] font-medium text-cyan-300">DocuLens</span>
          </div>
          <span className="text-[10px] text-zinc-400 bg-cyan-950/80 px-1.5 py-0.5 rounded-full border border-cyan-800/50">
            Local
          </span>
        </div>
      );
    }
    if (displayMode === 'resume') {
      return (
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px] font-medium text-emerald-300">Resume.pdf</span>
          </div>
          <span className="text-[10px] text-emerald-400">Ready</span>
        </div>
      );
    }
    if (displayMode === 'activity' && islandActivity) {
      return (
        <div className="w-full flex items-center gap-1.5" data-testid="island-activity">
          <div
            className={`w-[18px] h-[18px] shrink-0 rounded-[6px] bg-gradient-to-tr ${islandActivity.gradient} flex items-center justify-center`}
          >
            <AppIconGlyph name={islandActivity.iconName} className="w-3 h-3" />
          </div>
          <span className="text-[11px] font-medium text-zinc-200 truncate min-w-0 flex-1">
            {islandActivity.appName}
          </span>
          <span className="text-[9px] text-zinc-500 shrink-0">now</span>
        </div>
      );
    }
    if (displayMode === 'recording') {
      return (
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[11px] font-medium text-red-300">Recording</span>
          </div>
          <span className="text-[10px] text-zinc-400">REC</span>
        </div>
      );
    }
    return (
      <div className="w-full flex items-center justify-between px-1">
        <div className="w-[10px] h-[10px] rounded-full bg-zinc-900 border border-zinc-800/90 flex items-center justify-center">
          <div className="w-1 h-1 rounded-full bg-blue-950/80" />
        </div>
        <div className="w-[9px] h-[9px] rounded-full bg-zinc-900 border border-zinc-800/90" />
      </div>
    );
  };

  const renderExpanded = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.16 }}
      className="w-full flex flex-col gap-2"
      onClick={(event) => event.stopPropagation()}
    >
      {dynamicIslandMode === 'music' && (
        <div className="flex items-center justify-between w-full">
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => {
              openApp('music');
              toggleDynamicIsland(false);
            }}
          >
            <div
              className={`w-8 h-8 rounded-lg bg-gradient-to-tr ${currentTrack.coverColor} flex items-center justify-center shadow-md shrink-0`}
            >
              <Music className="w-4 h-4 text-white" />
            </div>
            <div className="text-left min-w-0">
              <div className="text-[11px] font-semibold text-white truncate max-w-[110px]">
                {currentTrack.title}
              </div>
              <div className="text-[9px] text-zinc-400 truncate max-w-[110px]">{currentTrack.artist}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMusic}
              className="w-7 h-7 rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-white shrink-0"
              aria-label={isPlayingMusic ? 'Pause' : 'Play'}
            >
              {isPlayingMusic ? (
                <Pause className="w-3 h-3 fill-current" />
              ) : (
                <Play className="w-3 h-3 fill-current ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => toggleDynamicIsland(false)}
              className="w-7 h-7 rounded-full bg-zinc-900 text-zinc-400 hover:text-white flex items-center justify-center shrink-0"
              aria-label="Collapse"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {dynamicIslandMode === 'timer' && (
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-orange-500/20 border border-orange-400/30 flex items-center justify-center shrink-0">
              <Timer className="w-4 h-4 text-orange-400" />
            </div>
            <div>
              <div className="text-[16px] leading-none font-semibold text-white tabular-nums">
                {formatClock(remaining)}
              </div>
              <div className="text-[9px] text-orange-300/70 mt-0.5">Timer</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              clearIslandTimer();
              toggleDynamicIsland(false);
            }}
            className="h-7 px-2.5 rounded-full bg-orange-500/90 text-[10px] font-semibold text-white shrink-0"
          >
            Stop
          </button>
        </div>
      )}

      {dynamicIslandMode === 'call' && (
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
              <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-white truncate max-w-[104px]">
                {callContact || 'Call'}
              </div>
              <div className="text-[9px] text-emerald-300 tabular-nums">
                {callStartedAt ? formatElapsed(now - callStartedAt) : '0:00'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              endCall();
              toggleDynamicIsland(false);
            }}
            aria-label="End call"
            className="w-8 h-8 rounded-full bg-[#ff3b30] flex items-center justify-center text-white shrink-0"
          >
            <PhoneOff className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {dynamicIslandMode === 'charging' && (
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
              <BatteryCharging className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="text-[14px] leading-none font-semibold text-white tabular-nums">
                {batteryLevel ?? 83}%
              </div>
              <div className="text-[9px] text-emerald-300/80 mt-0.5">Charging</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleDynamicIsland(false)}
            className="w-7 h-7 rounded-full bg-zinc-900 text-zinc-400 hover:text-white flex items-center justify-center shrink-0"
            aria-label="Collapse"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {dynamicIslandMode === 'rag-task' && (
        <div className="flex items-center justify-between w-full">
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => {
              openApp('projects');
              toggleDynamicIsland(false);
            }}
          >
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-white truncate">DocuLens RAG Engine</div>
              <div className="text-[9px] text-cyan-400 whitespace-nowrap">100% local · FAISS</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleDynamicIsland(false)}
            className="w-7 h-7 rounded-full bg-zinc-900 text-zinc-400 hover:text-white flex items-center justify-center shrink-0"
            aria-label="Collapse"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {dynamicIslandMode === 'resume' && (
        <div className="flex items-center justify-between w-full">
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => {
              openApp('resume');
              toggleDynamicIsland(false);
            }}
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <FileCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-white truncate">Resume.pdf</div>
              <div className="text-[9px] text-emerald-400 whitespace-nowrap">Ready to share</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleDynamicIsland(false)}
            className="w-7 h-7 rounded-full bg-zinc-900 text-zinc-400 hover:text-white flex items-center justify-center shrink-0"
            aria-label="Collapse"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {dynamicIslandMode === 'recording' && (
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-red-500/20 border border-red-400/30 flex items-center justify-center shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-white">Screen Recording</div>
              <div className="text-[9px] text-red-300/80">Tap the status to stop</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleDynamicIsland(false)}
            className="w-7 h-7 rounded-full bg-zinc-900 text-zinc-400 hover:text-white flex items-center justify-center shrink-0"
            aria-label="Collapse"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {dynamicIslandMode === 'activity' && islandActivity && (
        <div className="flex items-start justify-between w-full gap-2" data-testid="island-activity-expanded">
          <div className="flex items-start gap-2.5 min-w-0">
            <div
              className={`w-8 h-8 rounded-lg bg-gradient-to-tr ${islandActivity.gradient} flex items-center justify-center shrink-0`}
            >
              <AppIconGlyph name={islandActivity.iconName} className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0 text-left">
              <div className="text-[9px] uppercase tracking-wide text-zinc-500 truncate">
                {islandActivity.appName}
              </div>
              <div className="text-[11px] font-semibold text-white truncate max-w-[132px]">
                {islandActivity.title}
              </div>
              <div className="text-[10px] text-zinc-400 leading-snug line-clamp-2 max-w-[132px]">
                {islandActivity.body}
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <button
              type="button"
              onClick={clearIslandActivity}
              aria-label="Dismiss activity"
              className="w-6 h-6 rounded-full bg-zinc-900 text-zinc-400 hover:text-white flex items-center justify-center"
            >
              <X className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => {
                const appId = islandActivity.appId;
                clearIslandActivity();
                openApp(appId);
              }}
              className="h-6 px-2.5 rounded-full bg-white/15 text-[10px] font-semibold text-white"
            >
              Open
            </button>
          </div>
        </div>
      )}

      {dynamicIslandMode === 'idle' && (
        <div className="flex items-center justify-between w-full">
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => {
              openApp('recruiter');
              toggleDynamicIsland(false);
            }}
          >
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 border border-blue-500/30 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-blue-400" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-white truncate">Abinash • AI/ML 2027</div>
              <div className="text-[9px] text-zinc-400 truncate max-w-[120px]">Open to LLM & RAG</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleDynamicIsland(false)}
            className="w-7 h-7 rounded-full bg-zinc-900 text-zinc-400 hover:text-white flex items-center justify-center shrink-0"
            aria-label="Collapse"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </motion.div>
  );

  return (
    <div className="relative z-50 flex justify-center items-center pointer-events-auto">
      <motion.div
        data-testid="dynamic-island"
        data-island-mode={displayMode}
        animate={{ width, height, borderRadius: radius }}
        transition={IOS_SPRING_SNAP}
        initial={false}
        onPointerDown={handlePointerDown}
        onPointerUp={clearHold}
        onPointerCancel={clearHold}
        onPointerLeave={clearHold}
        onClick={handleClick}
        whileTap={{ scale: 0.97 }}
        className="bg-black text-white cursor-pointer shadow-[0_8px_24px_rgba(0,0,0,0.55)] flex items-center justify-between overflow-hidden border border-white/[0.06] px-2.5"
        aria-label="Dynamic Island"
      >
        <AnimatePresence initial={false}>
          {isDynamicIslandExpanded ? (
            <motion.div key="expanded" className="w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {renderExpanded()}
            </motion.div>
          ) : (
            <motion.div
              key="compact"
              className="w-full flex items-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
            >
              {renderCompact()}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
