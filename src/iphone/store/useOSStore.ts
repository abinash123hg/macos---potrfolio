import { useState, useEffect } from 'react';
import { AppId, PhotoItem, VideoItem } from '../types';
import { audioPlayer, REAL_AUDIO_TRACKS } from '../utils/audioPlayer';
import { sound } from '../utils/audioHaptics';
import { prefersReducedMotion } from '../utils/motion';
import { SEED_NOTIFICATIONS, OSNotification } from '../data/notifications';
import { DEFAULT_PLACED_WIDGETS, PlacedWidget, WidgetSize } from '../data/widgetsRegistry';
import { WALLPAPERS } from '../data/wallpapers';
import {
  CcPage,
  CcSize,
  CC_CONTROL_MAP,
  DEFAULT_CC_PAGES,
  MAX_CC_PAGES,
  nextPageId
} from '../data/ccControls';
import { DEFAULT_HOME_LAYOUT, HomeSlot } from '../data/homeLayout';
import { APPS_REGISTRY } from '../data/appsRegistry';

export interface ToastNotification {
  id: string;
  title: string;
  subtitle?: string;
  icon?: string;
  duration?: number;
}

export interface LockClockStyle {
  color: string;
  font: 'default' | 'rounded' | 'serif' | 'mono';
  rainbow: boolean;
}

export interface LockCornerButtons {
  left: string | null;
  right: string | null;
}

export interface HomeIconAppearance {
  mode: 'auto' | 'light' | 'dark' | 'tinted';
  tint: string;
  hideLabels: boolean;
}

export interface IslandActivity {
  id: string;
  appId: AppId;
  appName: string;
  iconName: string;
  gradient: string;
  title: string;
  body: string;
  startedAt: number;
}

export interface OSState {
  isLocked: boolean;
  activeApp: AppId | null;
  runningApps: AppId[];
  isAppSwitcherOpen: boolean;
  isControlCenterOpen: boolean;
  controlCenterPage: number; // 0 = Favorites, 1 = Music, 2 = Home, 3 = Connectivity
  ccPages: CcPage[];
  isControlCenterEditing: boolean;
  isSpotlightOpen: boolean;
  isDynamicIslandExpanded: boolean;
  dynamicIslandMode: 'idle' | 'music' | 'rag-task' | 'resume' | 'call' | 'recording' | 'timer' | 'charging' | 'activity';
  islandTimerEndsAt: number | null;
  islandActivity: IslandActivity | null;
  theme: 'dark' | 'light';
  brightness: number; // 0 - 100
  volume: number; // 0 - 100
  wifi: boolean;
  bluetooth: boolean;
  airplaneMode: boolean;
  cellularData: boolean;
  personalHotspot: boolean;
  airDropMode: 'off' | 'contacts' | 'everyone';
  vpnConnected: boolean;
  focusMode: boolean;
  focusModeType: 'dnd' | 'work' | 'personal' | 'sleep';
  lowPowerMode: boolean;
  reduceMotion: boolean;
  flashlight: boolean;
  flashlightLevel: 1 | 2 | 3 | 4;
  nightShift: boolean;
  trueTone: boolean;
  orientationLocked: boolean;
  screenRecordingState: 'idle' | 'countdown' | 'recording';
  screenRecordingCountdown: number;
  screenRecordingDuration: number;
  micEnabled: boolean;
  activeAudioOutput: 'speaker' | 'airpods' | 'macbook';
  batteryLevel: number | null;
  isCharging: boolean | null;
  isOnline: boolean;
  networkType: string | null;
  activeWifiNetwork: string;
  activeBluetoothDevice: string;
  textSizePercent: number; // 80, 90, 100, 110, 120
  fontSize: 'sm' | 'md' | 'lg';
  isPlayingMedia: boolean;
  currentTrackIndex: number;
  currentMediaTime: number;
  currentMediaDuration: number;
  selectedProjectId: string | null;
  selectedCertId: string | null;
  capturedPhotos: PhotoItem[];
  recordedVideos: VideoItem[];
  hapticsEnabled: boolean;
  /** The Action Button's ringer switch. Silences UI sounds, never media. */
  silentMode: boolean;
  controlCenterTiles: string[];
  activeToast: ToastNotification | null;
  notifications: OSNotification[];
  // Wallpapers & Appearance
  wallpaperId: string;
  lockWallpaperId: string;
  perspectiveZoom: boolean;
  // Home Screen & Widgets
  homePageIndex: number;
  isHomeEditing: boolean;
  isWidgetGalleryOpen: boolean;
  placedWidgets: PlacedWidget[];
  homeLayout: HomeSlot[];
  iconAppearance: HomeIconAppearance;
  activeFolderId: string | null;
  // Lock screen customisation
  lockClockStyle: LockClockStyle;
  lockCornerButtons: LockCornerButtons;
  passcodeEnabled: boolean;
  isLockCustomizing: boolean;
  // Notification Center
  isNotificationCenterOpen: boolean;
  banner: OSNotification | null;
  notificationMuted: Record<string, number>;
  deliverQuietly: boolean;
  // App presentation
  appOrigin: { x: number; y: number; w: number; h: number } | null;
  keyboardVisible: boolean;
  // Phone call surfaced through the Dynamic Island
  callContact: string | null;
  callStartedAt: number | null;
  // In-iPhone Safari Web Browsing
  safariUrl: string;
  safariTitle: string;
  safariPreviousApp: AppId | null;
}

export const DEFAULT_CC_TILES = DEFAULT_CC_PAGES[0].tiles.map((tile) => tile.id);

const readStored = <T,>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
};

export const writeStored = (key: string, value: unknown) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

const getStoredCcPages = (): CcPage[] => {
  const stored = readStored<CcPage[] | null>('ios_cc_pages_v3', null);
  if (Array.isArray(stored) && stored.length > 0 && stored.every((page) => Array.isArray(page?.tiles))) {
    // Layouts saved before a control was retired can still name it.
    return stored.map((page) => ({
      ...page,
      tiles: page.tiles.filter((tile) => CC_CONTROL_MAP[tile.id])
    }));
  }
  // Migrate the flat tile list from the first Control Center build.
  const legacy = readStored<string[] | null>('ios_cc_tiles', null);
  if (Array.isArray(legacy) && legacy.length > 0) {
    return [
      {
        ...DEFAULT_CC_PAGES[0],
        tiles: legacy
          .filter((id) => CC_CONTROL_MAP[id])
          .map((id) => ({
            id,
            size: DEFAULT_CC_PAGES[0].tiles.find((tile) => tile.id === id)?.size || 'small'
          }))
      },
      ...DEFAULT_CC_PAGES.slice(1)
    ];
  }
  return DEFAULT_CC_PAGES;
};

const getStoredWallpaperId = (key: string, fallback: string): string => {
  if (typeof window === 'undefined') return fallback;
  try {
    const saved = localStorage.getItem(key);
    return saved && WALLPAPERS.some((wallpaper) => wallpaper.id === saved) ? saved : fallback;
  } catch {
    return fallback;
  }
};

// Settings a real iPhone keeps across a reboot. Flashlight is deliberately
// absent — iOS never restores the torch, and a persisted glow would light the
// shell up again on every reload.
const PERSISTED_OS_KEYS = [
  'brightness',
  'volume',
  'wifi',
  'bluetooth',
  'airplaneMode',
  'cellularData',
  'personalHotspot',
  'airDropMode',
  'vpnConnected',
  'focusMode',
  'focusModeType',
  'lowPowerMode',
  'reduceMotion',
  'nightShift',
  'trueTone',
  'orientationLocked',
  'textSizePercent',
  'fontSize',
  'hapticsEnabled',
  'silentMode'
] as const;

const persistedSnapshot = (state: OSState) => {
  const snapshot: Record<string, unknown> = {};
  for (const key of PERSISTED_OS_KEYS) snapshot[key] = state[key];
  return snapshot;
};

const BASE_STATE: OSState = {
  isLocked: false,
  activeApp: null,
  runningApps: ['recruiter', 'projects', 'chatbot'],
  isAppSwitcherOpen: false,
  isControlCenterOpen: false,
  controlCenterPage: 0,
  isControlCenterEditing: false,
  isSpotlightOpen: false,
  isDynamicIslandExpanded: false,
  dynamicIslandMode: 'idle',
  theme: 'dark',
  brightness: 95,
  volume: 80,
  wifi: true,
  bluetooth: true,
  airplaneMode: false,
  cellularData: true,
  personalHotspot: false,
  airDropMode: 'contacts',
  vpnConnected: false,
  focusMode: false,
  focusModeType: 'dnd',
  lowPowerMode: false,
  // First run inherits the host's own motion preference; after that the stored
  // switch is the visitor's choice and only a live change to the preference
  // overrides it (DeviceFrame listens for that).
  reduceMotion: prefersReducedMotion(),
  flashlight: false,
  flashlightLevel: 4,
  nightShift: false,
  trueTone: true,
  orientationLocked: true,
  screenRecordingState: 'idle',
  screenRecordingCountdown: 3,
  screenRecordingDuration: 0,
  micEnabled: true,
  activeAudioOutput: 'speaker',
  batteryLevel: null,
  isCharging: null,
  isOnline: typeof navigator === 'undefined' ? true : navigator.onLine,
  networkType: null,
  activeWifiNetwork: 'Abinash-Fiber-5G',
  activeBluetoothDevice: 'AirPods Pro (2nd Gen)',
  textSizePercent: 100,
  fontSize: 'md',
  isPlayingMedia: false,
  currentTrackIndex: 0,
  currentMediaTime: 0,
  currentMediaDuration: 160,
  selectedProjectId: null,
  selectedCertId: null,
  capturedPhotos: [],
  recordedVideos: [],
  hapticsEnabled: true,
  silentMode: false,
  controlCenterTiles: getStoredCcPages()[0].tiles.map((tile) => tile.id),
  ccPages: getStoredCcPages(),
  activeToast: null,
  notifications: SEED_NOTIFICATIONS,
  wallpaperId: getStoredWallpaperId('ios_wallpaper_id_v2', 'ios-blue-satin'),
  lockWallpaperId: getStoredWallpaperId('ios_lock_wallpaper_id_v2', 'ios-blue-satin'),
  perspectiveZoom: true,
  homePageIndex: 0,
  isHomeEditing: false,
  isWidgetGalleryOpen: false,
  placedWidgets: (() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('ios_placed_widgets_v4');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed as PlacedWidget[];
          }
        }
      } catch {}
    }
    return DEFAULT_PLACED_WIDGETS;
  })(),
  // A layout saved before an app was removed can still name it; drop those
  // slots so the home screen falls back to the shipped arrangement.
  homeLayout: readStored<HomeSlot[]>('ios_home_layout_v5', DEFAULT_HOME_LAYOUT).filter((slot) => {
    if (slot.kind === 'folder') return true;
    return APPS_REGISTRY.some((app) => app.id === slot.target);
  }),
  iconAppearance: readStored<HomeIconAppearance>('ios_icon_appearance_v1', {
    mode: 'auto',
    tint: '#0A84FF',
    hideLabels: false
  }),
  activeFolderId: null,
  lockClockStyle: readStored<LockClockStyle>('ios_lock_clock_v1', {
    color: '#ffffff',
    font: 'rounded',
    rainbow: false
  }),
  lockCornerButtons: (() => {
    const stored = readStored<LockCornerButtons>('ios_lock_corners_v1', {
      left: 'flashlight',
      right: 'camera'
    });
    const valid = ['flashlight', 'camera', 'timer', 'notes'];
    const clean = (value: string | null, fallback: string) =>
      value === null || valid.includes(value) ? value : fallback;
    return { left: clean(stored.left, 'flashlight'), right: clean(stored.right, 'camera') };
  })(),
  passcodeEnabled: readStored<boolean>('ios_passcode_enabled_v1', false),
  isLockCustomizing: false,
  banner: null,
  notificationMuted: readStored<Record<string, number>>('ios_notif_muted_v1', {}),
  deliverQuietly: readStored<boolean>('ios_deliver_quietly_v1', false),
  appOrigin: null,
  keyboardVisible: false,
  callContact: null,
  callStartedAt: null,
  islandTimerEndsAt: null,
  islandActivity: null,
  isNotificationCenterOpen: false,
  safariUrl: 'https://github.com/abinash123hg',
  safariTitle: 'GitHub — abinash123hg',
  safariPreviousApp: null
};

const DEFAULT_STATE: OSState = { ...BASE_STATE, ...readStored<Partial<OSState>>('ios_os_settings_v1', {}) };

// Global reactive store listeners
type Listener = (state: OSState) => void;
let currentState: OSState = { ...DEFAULT_STATE };
let lastPersistedSettings = JSON.stringify(persistedSnapshot(DEFAULT_STATE));
const listeners = new Set<Listener>();
let screenRecorder: MediaRecorder | null = null;
let screenRecorderStream: MediaStream | null = null;
let screenRecorderChunks: Blob[] = [];

export const getOSState = (): OSState => currentState;

export const setOSState = (updater: Partial<OSState> | ((prev: OSState) => OSState)) => {
  if (typeof updater === 'function') {
    currentState = updater(currentState);
  } else {
    currentState = { ...currentState, ...updater };
  }
  const nextSettings = persistedSnapshot(currentState);
  const nextSettingsJson = JSON.stringify(nextSettings);
  if (nextSettingsJson !== lastPersistedSettings) {
    lastPersistedSettings = nextSettingsJson;
    writeStored('ios_os_settings_v1', nextSettings);
  }
  listeners.forEach((listener) => {
    try {
      listener(currentState);
    } catch (e) {
      console.error(e);
    }
  });
};

// Dev-only inspection hook so automated gesture tests can read the real store.
// Typed loosely so the frozen macos tsconfig (no vite/client types) still checks.
if ((import.meta as { env?: { DEV?: boolean } }).env?.DEV && typeof window !== 'undefined') {
  (window as Window & { __ios?: unknown }).__ios = {
    getState: () => currentState,
    setState: setOSState
  };
}

// The root of every app icon is tagged with data-app-id. Remembering its rect
// on pointerdown lets openApp zoom the window out of the actual squircle the
// finger touched — grid, dock, App Library and search results all share it.
let lastIconOrigin: OSState['appOrigin'] = null;
if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointerdown',
    (event) => {
      const node = event.target as HTMLElement | null;
      const icon = node?.closest?.('[data-app-id]') as HTMLElement | null;
      if (!icon) {
        lastIconOrigin = null;
        return;
      }
      const rect = icon.getBoundingClientRect();
      lastIconOrigin = { x: rect.left, y: rect.top, w: rect.width, h: rect.height };
    },
    true
  );
}

const initializeDeviceTelemetry = () => {
  if (typeof window === 'undefined') return;

  const updateConnection = () => {
    const connection = (navigator as Navigator & { connection?: { type?: string; effectiveType?: string } }).connection;
    setOSState({
      isOnline: navigator.onLine,
      networkType: connection?.type || connection?.effectiveType || null
    });
  };

  window.addEventListener('online', updateConnection);
  window.addEventListener('offline', updateConnection);
  const connection = (navigator as Navigator & { connection?: EventTarget & { type?: string; effectiveType?: string } }).connection;
  connection?.addEventListener('change', updateConnection);
  updateConnection();

  const batteryNavigator = navigator as Navigator & {
    getBattery?: () => Promise<{
      level: number;
      charging: boolean;
      addEventListener: (type: string, listener: () => void) => void;
    }>;
  };
  batteryNavigator.getBattery?.().then((battery) => {
    const updateBattery = () => setOSState({
      batteryLevel: Math.round(battery.level * 100),
      isCharging: battery.charging
    });
    battery.addEventListener('levelchange', updateBattery);
    battery.addEventListener('chargingchange', updateBattery);
    updateBattery();
  }).catch(() => undefined);
};

initializeDeviceTelemetry();

// Initialize audio player subscription
if (typeof window !== 'undefined') {
  // The engines boot at their own defaults, so a persisted silent switch or
  // media level would be ignored until the visitor touched a slider.
  audioPlayer.setVolume(currentState.volume);
  sound.setVolume(currentState.silentMode ? 0 : currentState.volume / 100);

  audioPlayer.subscribe((audioState) => {
    setOSState((prev) => ({
      ...prev,
      isPlayingMedia: audioState.isPlaying,
      currentTrackIndex: audioState.currentTrackIndex,
      currentMediaTime: audioState.currentTime,
      currentMediaDuration: audioState.duration,
      dynamicIslandMode: audioState.isPlaying ? 'music' : (prev.dynamicIslandMode === 'music' ? 'idle' : prev.dynamicIslandMode)
    }));
  });
}

// Global recording timer ticker
let recordingInterval: any = null;
let countdownInterval: any = null;

const ISLAND_ACTIVITY_TTL_MS = 6500;
let islandActivityTimer: number | null = null;

export const useOSStore = () => {
  const [state, setState] = useState<OSState>(currentState);

  useEffect(() => {
    const listener: Listener = (newState) => setState(newState);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const showToast = (toast: ToastNotification) => {
    setOSState({ activeToast: toast });
    sound.notificationPing();
    const duration = toast.duration || 3200;
    setTimeout(() => {
      setOSState((prev) => (prev.activeToast?.id === toast.id ? { ...prev, activeToast: null } : prev));
    }, duration);
  };

  const openApp = (appId: AppId) => {
    sound.appOpen();
    setOSState((prev) => {
      const running = prev.runningApps.includes(appId)
        ? prev.runningApps
        : [appId, ...prev.runningApps];
      return {
        ...prev,
        activeApp: appId,
        runningApps: running,
        appOrigin: lastIconOrigin,
        keyboardVisible: false,
        isAppSwitcherOpen: false,
        isControlCenterOpen: false,
        isSpotlightOpen: false,
        isLocked: false
      };
    });
  };

  const closeApp = () => {
    sound.tap();
    setOSState({
      activeApp: null,
      keyboardVisible: false,
      isAppSwitcherOpen: false,
      isControlCenterOpen: false,
      isSpotlightOpen: false
    });
  };

  const startCall = (contact: string) => {
    sound.tap();
    setOSState({
      callContact: contact,
      callStartedAt: Date.now(),
      dynamicIslandMode: 'call',
      isDynamicIslandExpanded: false
    });
  };

  const endCall = () => {
    sound.tap();
    setOSState((prev) => ({
      ...prev,
      callContact: null,
      callStartedAt: null,
      dynamicIslandMode: prev.dynamicIslandMode === 'call' ? 'idle' : prev.dynamicIslandMode,
      isDynamicIslandExpanded: false
    }));
  };

  const toggleAppSwitcher = () => {
    sound.tap();
    setOSState((prev) => ({
      ...prev,
      isAppSwitcherOpen: !prev.isAppSwitcherOpen,
      keyboardVisible: false,
      isControlCenterOpen: false,
      isSpotlightOpen: false
    }));
  };

  const toggleControlCenter = (force?: boolean | React.MouseEvent | unknown) => {
    sound.tap();
    setOSState((prev) => ({
      ...prev,
      isControlCenterOpen: typeof force === 'boolean' ? force : !prev.isControlCenterOpen,
      isSpotlightOpen: false
    }));
  };

  const setControlCenterPage = (page: number) => {
    sound.tap();
    setOSState((prev) => ({
      ...prev,
      controlCenterPage: Math.max(0, Math.min(prev.ccPages.length - 1, page))
    }));
  };

  const toggleControlCenterEdit = (force?: boolean) => {
    sound.tap();
    setOSState((prev) => ({
      ...prev,
      isControlCenterEditing: force !== undefined ? force : !prev.isControlCenterEditing
    }));
  };

  const toggleSpotlight = () => {
    sound.tap();
    setOSState((prev) => ({
      ...prev,
      isSpotlightOpen: !prev.isSpotlightOpen,
      isControlCenterOpen: false
    }));
  };

  const toggleLock = (force?: boolean) => {
    const nextLocked = force !== undefined ? force : !currentState.isLocked;
    if (nextLocked) {
      sound.lockSound();
    } else {
      sound.unlock();
    }
    setOSState((prev) => ({
      ...prev,
      isLocked: nextLocked,
      activeApp: null,
      keyboardVisible: false,
      isAppSwitcherOpen: false,
      isControlCenterOpen: false,
      isSpotlightOpen: false
    }));
  };

  const killApp = (appId: AppId) => {
    sound.tap();
    setOSState((prev) => {
      const remaining = prev.runningApps.filter((id) => id !== appId);
      // Force-quitting the foreground app lands on the Home Screen, not on
      // whichever card happens to be next in the switcher.
      const nextActive = prev.activeApp === appId ? null : prev.activeApp;
      return {
        ...prev,
        runningApps: remaining,
        activeApp: nextActive
      };
    });
  };

  const toggleDynamicIsland = (force?: boolean) => {
    sound.tap();
    setOSState((prev) => ({
      ...prev,
      isDynamicIslandExpanded: force !== undefined ? force : !prev.isDynamicIslandExpanded
    }));
  };

  const setDynamicIslandMode = (mode: OSState['dynamicIslandMode']) => {
    setOSState({
      dynamicIslandMode: mode,
      isDynamicIslandExpanded: false
    });
  };

  // A delivered notification raises a short-lived Live Activity in the island,
  // the way iOS shows the source app as "live". A running call or screen
  // recording owns the island, so those are never interrupted.
  const clearIslandActivity = () => {
    if (islandActivityTimer) {
      window.clearTimeout(islandActivityTimer);
      islandActivityTimer = null;
    }
    setOSState((prev) => ({
      ...prev,
      islandActivity: null,
      dynamicIslandMode: prev.dynamicIslandMode === 'activity' ? 'idle' : prev.dynamicIslandMode,
      isDynamicIslandExpanded: prev.dynamicIslandMode === 'activity' ? false : prev.isDynamicIslandExpanded
    }));
  };

  const raiseIslandActivity = (notif: OSNotification) => {
    if (islandActivityTimer) window.clearTimeout(islandActivityTimer);
    setOSState((prev) => ({
      ...prev,
      islandActivity: {
        id: notif.id,
        appId: notif.appId,
        appName: notif.appName,
        iconName: notif.iconName,
        gradient: notif.gradient,
        title: notif.title,
        body: notif.body,
        startedAt: Date.now()
      },
      dynamicIslandMode: 'activity',
      isDynamicIslandExpanded: false
    }));
    islandActivityTimer = window.setTimeout(() => {
      islandActivityTimer = null;
      setOSState((prev) => ({
        ...prev,
        islandActivity: null,
        dynamicIslandMode: prev.dynamicIslandMode === 'activity' ? 'idle' : prev.dynamicIslandMode,
        isDynamicIslandExpanded:
          prev.dynamicIslandMode === 'activity' && prev.isDynamicIslandExpanded ? false : prev.isDynamicIslandExpanded
      }));
    }, ISLAND_ACTIVITY_TTL_MS);
  };

  const addCapturedPhoto = (photo: PhotoItem) => {
    setOSState((prev) => ({ ...prev, capturedPhotos: [photo, ...prev.capturedPhotos] }));
  };

  const startScreenRecording = async () => {
    sound.tap();
    if (currentState.screenRecordingState === 'recording') {
      stopScreenRecording();
      return;
    }
    if (countdownInterval) clearInterval(countdownInterval);
    if (recordingInterval) clearInterval(recordingInterval);

    setOSState({
      screenRecordingState: 'countdown',
      screenRecordingCountdown: 3,
      screenRecordingDuration: 0
    });

    let count = 3;
    countdownInterval = setInterval(async () => {
      count--;
      if (count <= 0) {
        clearInterval(countdownInterval);
        sound.notificationPing();
        setOSState({
          screenRecordingState: 'recording',
          screenRecordingDuration: 0,
          dynamicIslandMode: 'recording'
        });

        if (!navigator.mediaDevices?.getDisplayMedia || typeof MediaRecorder === 'undefined') {
          setOSState({ screenRecordingState: 'idle', dynamicIslandMode: 'idle' });
          showToast({ id: `screen-rec-unsupported-${Date.now()}`, title: 'Screen Recording Unavailable', subtitle: 'This browser does not support screen capture.' });
          return;
        }

        try {
          screenRecorderStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
          screenRecorderChunks = [];
          screenRecorder = new MediaRecorder(screenRecorderStream);
          screenRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) screenRecorderChunks.push(event.data);
          };
          screenRecorder.onstop = () => {
            const blob = new Blob(screenRecorderChunks, { type: screenRecorder?.mimeType || 'video/webm' });
            const url = URL.createObjectURL(blob);
            const duration = Math.max(1, currentState.screenRecordingDuration);
            setOSState((prev) => ({
              ...prev,
              recordedVideos: [{
                id: `screen-recording-${Date.now()}`,
                title: `Screen Recording ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`,
                url,
                duration: `${Math.floor(duration / 60)}:${String(duration % 60).padStart(2, '0')}`,
                category: 'Screen Recording',
                description: 'Captured from the device screen using MediaRecorder.',
                posterBg: 'linear-gradient(135deg, #0f172a, #2563eb)'
              }, ...prev.recordedVideos]
            }));
            screenRecorderStream?.getTracks().forEach((track) => track.stop());
            screenRecorderStream = null;
          };
          screenRecorderStream.getVideoTracks()[0]?.addEventListener('ended', stopScreenRecording);
          screenRecorder.start();
        } catch {
          setOSState({ screenRecordingState: 'idle', dynamicIslandMode: 'idle' });
          showToast({ id: `screen-rec-denied-${Date.now()}`, title: 'Screen Recording Cancelled', subtitle: 'Screen sharing permission was not granted.' });
          return;
        }

        recordingInterval = setInterval(() => {
          setOSState((prev) => ({
            ...prev,
            screenRecordingDuration: prev.screenRecordingDuration + 1
          }));
        }, 1000);
      } else {
        sound.cameraControlClick();
        setOSState({ screenRecordingCountdown: count });
      }
    }, 1000);
  };

  const stopScreenRecording = () => {
    if (countdownInterval) clearInterval(countdownInterval);
    if (recordingInterval) clearInterval(recordingInterval);
    if (screenRecorder?.state === 'recording') {
      screenRecorder.stop();
    }
    sound.successChime();

    setOSState((prev) => ({
      ...prev,
      screenRecordingState: 'idle',
      screenRecordingCountdown: 3,
      screenRecordingDuration: 0,
      dynamicIslandMode: prev.dynamicIslandMode === 'recording' ? 'idle' : prev.dynamicIslandMode
    }));

    showToast({
      id: `screen-rec-${Date.now()}`,
      title: 'Screen Recording Saved',
      subtitle: 'Video clip saved directly to Photos app.',
      icon: 'video'
    });
  };

  return {
    ...state,
    openApp,
    closeApp,
    toggleAppSwitcher,
    toggleControlCenter,
    setControlCenterPage,
    toggleControlCenterEdit,
    toggleSpotlight,
    toggleLock,
    killApp,
    startCall,
    endCall,
    toggleDynamicIsland,
    setDynamicIslandMode,
    clearIslandActivity,
    showToast,
    startScreenRecording,
    stopScreenRecording,
    addCapturedPhoto,
    selectProject: (id: string | null) => {
      sound.tap();
      setOSState({ selectedProjectId: id });
    },
    selectCert: (id: string | null) => {
      sound.tap();
      setOSState({ selectedCertId: id });
    },
    setTheme: (theme: 'dark' | 'light') => {
      sound.tap();
      try {
        document.documentElement.classList.toggle('light', theme === 'light');
        document.documentElement.classList.toggle('dark', theme !== 'light');
      } catch {}
      setOSState({ theme });
    },
    toggleTheme: () => {
      sound.tap();
      setOSState((prev) => {
        const next = prev.theme === 'dark' ? 'light' : 'dark';
        try {
          document.documentElement.classList.toggle('light', next === 'light');
          document.documentElement.classList.toggle('dark', next !== 'light');
        } catch {}
        return { ...prev, theme: next };
      });
    },
    // Compatibility aliases
    isPlayingMusic: state.isPlayingMedia,
    toggleMusic: () => {
      sound.tap();
      audioPlayer.toggle();
    },
    isWifiOn: state.wifi,
    isBluetoothOn: state.bluetooth,
    setBrightness: (brightness: number) => {
      const b = Math.max(10, Math.min(100, Math.round(brightness)));
      setOSState({ brightness: b });
    },
    setVolume: (volume: number) => {
      const v = Math.max(0, Math.min(100, Math.round(volume)));
      audioPlayer.setVolume(v);
      // The ringer switch wins over the media level: iOS keeps music playing at
      // volume while alerts stay silent.
      sound.setVolume(currentState.silentMode ? 0 : v / 100);
      setOSState({ volume: v });
    },
    toggleSilentMode: () => {
      const next = !currentState.silentMode;
      sound.setVolume(next ? 0 : currentState.volume / 100);
      if (!next) sound.tap();
      setOSState({ silentMode: next });
    },
    toggleWifi: () => {
      sound.tap();
      setOSState((prev) => ({ ...prev, wifi: !prev.wifi }));
    },
    toggleBluetooth: () => {
      sound.tap();
      setOSState((prev) => ({ ...prev, bluetooth: !prev.bluetooth }));
    },
    toggleAirplaneMode: () => {
      sound.tap();
      setOSState((prev) => {
        const next = !prev.airplaneMode;
        return {
          ...prev,
          airplaneMode: next,
          wifi: next ? false : prev.wifi,
          cellularData: next ? false : prev.cellularData
        };
      });
    },
    toggleCellularData: () => {
      sound.tap();
      setOSState((prev) => ({ ...prev, cellularData: !prev.cellularData }));
    },
    togglePersonalHotspot: () => {
      sound.tap();
      setOSState((prev) => ({ ...prev, personalHotspot: !prev.personalHotspot }));
    },
    setAirDropMode: (mode: 'off' | 'contacts' | 'everyone') => {
      sound.tap();
      setOSState({ airDropMode: mode });
    },
    toggleVPN: () => {
      sound.tap();
      setOSState((prev) => ({ ...prev, vpnConnected: !prev.vpnConnected }));
    },
    toggleFocusMode: () => {
      sound.tap();
      setOSState((prev) => ({ ...prev, focusMode: !prev.focusMode }));
    },
    setFocusModeType: (type: 'dnd' | 'work' | 'personal' | 'sleep') => {
      sound.tap();
      setOSState({ focusModeType: type, focusMode: true });
    },
    toggleLowPowerMode: () => {
      sound.tap();
      setOSState((prev) => ({ ...prev, lowPowerMode: !prev.lowPowerMode }));
    },
    toggleReduceMotion: () => {
      sound.tap();
      setOSState((prev) => ({ ...prev, reduceMotion: !prev.reduceMotion }));
    },
    toggleFlashlight: () => {
      sound.tap();
      setOSState((prev) => ({ ...prev, flashlight: !prev.flashlight }));
    },
    setFlashlightLevel: (level: 1 | 2 | 3 | 4) => {
      sound.tap();
      setOSState({ flashlightLevel: level, flashlight: true });
    },
    toggleNightShift: () => {
      sound.tap();
      setOSState((prev) => ({ ...prev, nightShift: !prev.nightShift }));
    },
    toggleTrueTone: () => {
      sound.tap();
      setOSState((prev) => ({ ...prev, trueTone: !prev.trueTone }));
    },
    toggleOrientationLock: () => {
      sound.tap();
      setOSState((prev) => ({ ...prev, orientationLocked: !prev.orientationLocked }));
    },
    toggleMic: () => {
      sound.tap();
      setOSState((prev) => ({ ...prev, micEnabled: !prev.micEnabled }));
    },
    setActiveAudioOutput: (output: 'speaker' | 'airpods' | 'macbook') => {
      sound.tap();
      setOSState({ activeAudioOutput: output });
    },
    setActiveWifiNetwork: (net: string) => {
      sound.tap();
      setOSState({ activeWifiNetwork: net, wifi: true });
    },
    setActiveBluetoothDevice: (dev: string) => {
      sound.tap();
      setOSState({ activeBluetoothDevice: dev, bluetooth: true });
    },
    setTextSizePercent: (size: number) => {
      sound.tap();
      const clamped = Math.max(80, Math.min(120, size));
      setOSState({
        textSizePercent: clamped,
        fontSize: clamped <= 85 ? 'sm' : clamped >= 115 ? 'lg' : 'md'
      });
    },
    // Media controls
    toggleMediaPlay: () => {
      sound.tap();
      audioPlayer.toggle();
    },
    nextMediaTrack: () => {
      sound.tap();
      audioPlayer.next();
    },
    prevMediaTrack: () => {
      sound.tap();
      audioPlayer.prev();
    },
    seekMedia: (sec: number) => {
      audioPlayer.seek(sec);
    },
    // Tile configuration & edit mode
    addCCTile: (tileId: string, pageIndex?: number) => {
      sound.tap();
      setOSState((prev) => {
        const pages = prev.ccPages.map((page) => ({ ...page, tiles: [...page.tiles] }));
        const index = Math.max(0, Math.min(pages.length - 1, pageIndex ?? prev.controlCenterPage));
        const page = pages[index];
        if (!page || page.tiles.some((tile) => tile.id === tileId)) return prev;
        page.tiles.push({ id: tileId, size: CC_CONTROL_MAP[tileId]?.defaultSize || 'small' });
        writeStored('ios_cc_pages_v3', pages);
        return {
          ...prev,
          ccPages: pages,
          controlCenterTiles: pages[0].tiles.map((tile) => tile.id)
        };
      });
    },
    removeCCTile: (tileId: string, pageIndex?: number) => {
      sound.deleteTrash();
      setOSState((prev) => {
        const pages = prev.ccPages.map((page) => ({ ...page, tiles: [...page.tiles] }));
        const index = Math.max(0, Math.min(pages.length - 1, pageIndex ?? prev.controlCenterPage));
        const page = pages[index];
        if (!page) return prev;
        page.tiles = page.tiles.filter((tile) => tile.id !== tileId);
        writeStored('ios_cc_pages_v3', pages);
        return {
          ...prev,
          ccPages: pages,
          controlCenterTiles: pages[0].tiles.map((tile) => tile.id)
        };
      });
    },
    resizeCCTile: (tileId: string, size: CcSize) => {
      setOSState((prev) => {
        const pages = prev.ccPages.map((page) => ({
          ...page,
          tiles: page.tiles.map((tile) => (tile.id === tileId ? { ...tile, size } : tile))
        }));
        writeStored('ios_cc_pages_v3', pages);
        return { ...prev, ccPages: pages };
      });
    },
    moveCCTile: (from: number, to: number, pageIndex?: number) => {
      setOSState((prev) => {
        const pages = prev.ccPages.map((page) => ({ ...page, tiles: [...page.tiles] }));
        const index = Math.max(0, Math.min(pages.length - 1, pageIndex ?? prev.controlCenterPage));
        const page = pages[index];
        if (!page || from === to || from < 0 || from >= page.tiles.length || to < 0 || to >= page.tiles.length) {
          return prev;
        }
        const [moved] = page.tiles.splice(from, 1);
        page.tiles.splice(to, 0, moved);
        writeStored('ios_cc_pages_v3', pages);
        return { ...prev, ccPages: pages };
      });
    },
    addCCPage: () => {
      sound.tap();
      setOSState((prev) => {
        if (prev.ccPages.length >= MAX_CC_PAGES) return prev;
        const pages = [
          ...prev.ccPages,
          {
            id: nextPageId(prev.ccPages),
            name: `Page ${prev.ccPages.length + 1}`,
            kind: 'controls' as const,
            tiles: [
              { id: 'dark_mode', size: 'small' as CcSize },
              { id: 'brightness', size: 'tall' as CcSize },
              { id: 'volume', size: 'tall' as CcSize },
              { id: 'calculator', size: 'small' as CcSize },
              { id: 'timer', size: 'small' as CcSize }
            ]
          }
        ];
        writeStored('ios_cc_pages_v3', pages);
        return { ...prev, ccPages: pages, controlCenterPage: pages.length - 1 };
      });
    },
    removeCCPage: (pageId: string) => {
      sound.deleteTrash();
      setOSState((prev) => {
        if (prev.ccPages.length <= 1) return prev;
        const pages = prev.ccPages.filter((page) => page.id !== pageId);
        writeStored('ios_cc_pages_v3', pages);
        return {
          ...prev,
          ccPages: pages,
          controlCenterPage: Math.min(prev.controlCenterPage, pages.length - 1)
        };
      });
    },
    resetCCTiles: () => {
      sound.tap();
      writeStored('ios_cc_pages_v3', DEFAULT_CC_PAGES);
      setOSState({
        ccPages: DEFAULT_CC_PAGES,
        controlCenterTiles: DEFAULT_CC_PAGES[0].tiles.map((tile) => tile.id)
      });
    },
    dismissNotification: (id: string) => {
      sound.tap();
      setOSState((prev) => ({
        ...prev,
        notifications: prev.notifications.filter((n) => n.id !== id)
      }));
    },
    clearAllNotifications: () => {
      sound.deleteTrash();
      setOSState({ notifications: [] });
    },
    addNotification: (notif: OSNotification) => {
      const mutedUntil = currentState.notificationMuted[notif.appId] || 0;
      const muted = mutedUntil > Date.now();
      // Focus, a per-app mute or quiet delivery silences the banner exactly the
      // way iOS does — the notification itself still lands in the list.
      const quiet = muted || currentState.deliverQuietly || currentState.focusMode;
      if (!quiet) sound.notificationPing();
      setOSState((prev) => ({
        ...prev,
        notifications: [notif, ...prev.notifications],
        banner: quiet ? prev.banner : notif
      }));
      const islandBusy =
        currentState.dynamicIslandMode === 'call' || currentState.screenRecordingState === 'recording';
      if (!quiet && !islandBusy) raiseIslandActivity(notif);
    },
    pushBanner: (notif: OSNotification | null) => setOSState({ banner: notif }),
    muteApp: (appId: string, durationMs: number) => {
      sound.tap();
      setOSState((prev) => {
        const next = { ...prev.notificationMuted, [appId]: Date.now() + durationMs };
        writeStored('ios_notif_muted_v1', next);
        return { ...prev, notificationMuted: next };
      });
    },
    unmuteApp: (appId: string) => {
      setOSState((prev) => {
        const next = { ...prev.notificationMuted };
        delete next[appId];
        writeStored('ios_notif_muted_v1', next);
        return { ...prev, notificationMuted: next };
      });
    },
    setDeliverQuietly: (value: boolean) => {
      writeStored('ios_deliver_quietly_v1', value);
      setOSState({ deliverQuietly: value });
    },
    toggleNotificationCenter: (open?: boolean) => {
      sound.tap();
      setOSState((prev) => ({
        ...prev,
        isNotificationCenterOpen: open !== undefined ? open : !prev.isNotificationCenterOpen,
        isControlCenterOpen: false,
        isSpotlightOpen: false
      }));
    },
    // Wallpaper actions
    setWallpaper: (id: string, target: 'both' | 'lock' | 'home' = 'both') => {
      sound.tap();
      try {
        if (target === 'both' || target === 'home') {
          localStorage.setItem('ios_wallpaper_id_v2', id);
        }
        if (target === 'both' || target === 'lock') {
          localStorage.setItem('ios_lock_wallpaper_id_v2', id);
        }
      } catch {}
      setOSState((prev) => ({
        ...prev,
        wallpaperId: target === 'lock' ? prev.wallpaperId : id,
        lockWallpaperId: target === 'home' ? prev.lockWallpaperId : id
      }));
    },
    togglePerspectiveZoom: () => {
      sound.tap();
      setOSState((prev) => ({ ...prev, perspectiveZoom: !prev.perspectiveZoom }));
    },
    // Home screen pages, edit mode, widgets & folders
    setHomePageIndex: (page: number) => {
      sound.tap();
      setOSState({ homePageIndex: Math.max(0, Math.min(2, page)) });
    },
    toggleHomeEditing: (editing?: boolean) => {
      sound.tap();
      setOSState((prev) => ({
        ...prev,
        isHomeEditing: editing !== undefined ? editing : !prev.isHomeEditing
      }));
    },
    toggleWidgetGallery: (open?: boolean) => {
      sound.tap();
      setOSState((prev) => ({
        ...prev,
        isWidgetGalleryOpen: open !== undefined ? open : !prev.isWidgetGalleryOpen
      }));
    },
    addWidget: (widgetId: string, size: WidgetSize, page?: number) => {
      sound.tap();
      setOSState((prev) => {
        const targetPage = page !== undefined ? page : prev.homePageIndex;
        const newWidget: PlacedWidget = {
          instanceId: `widget-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          widgetId,
          type: (widgetId.replace('widget-', '') as any) || 'clock',
          size,
          page: targetPage
        };
        const updated = [...prev.placedWidgets, newWidget];
        try {
          localStorage.setItem('ios_placed_widgets_v4', JSON.stringify(updated));
        } catch {}
        return {
          ...prev,
          placedWidgets: updated,
          isWidgetGalleryOpen: false
        };
      });
    },
    removeWidget: (instanceId: string) => {
      sound.deleteTrash();
      setOSState((prev) => {
        const updated = prev.placedWidgets.filter((w) => w.instanceId !== instanceId);
        try {
          localStorage.setItem('ios_placed_widgets_v4', JSON.stringify(updated));
        } catch {}
        return { ...prev, placedWidgets: updated };
      });
    },
    setActiveFolderId: (id: string | null) => {
      sound.tap();
      setOSState({ activeFolderId: id });
    },
    setHomeLayout: (layout: HomeSlot[]) => {
      writeStored('ios_home_layout_v5', layout);
      setOSState({ homeLayout: layout });
    },
    moveHomeSlot: (slotId: string, page: number, col: number, row: number) => {
      setOSState((prev) => {
        const moving = prev.homeLayout.find((slot) => slot.id === slotId);
        if (!moving) return prev;
        const target = prev.homeLayout.find(
          (slot) => slot.page === page && slot.col === col && slot.row === row && slot.id !== slotId
        );
        const layout = prev.homeLayout.map((slot) => {
          if (slot.id === slotId) return { ...slot, page, col, row };
          if (target && slot.id === target.id) return { ...slot, page: moving.page, col: moving.col, row: moving.row };
          return slot;
        });
        writeStored('ios_home_layout_v5', layout);
        return { ...prev, homeLayout: layout };
      });
    },
    setIconAppearance: (appearance: Partial<HomeIconAppearance>) => {
      setOSState((prev) => {
        const next = { ...prev.iconAppearance, ...appearance };
        writeStored('ios_icon_appearance_v1', next);
        return { ...prev, iconAppearance: next };
      });
    },
    setLockClockStyle: (style: Partial<LockClockStyle>) => {
      setOSState((prev) => {
        const next = { ...prev.lockClockStyle, ...style };
        writeStored('ios_lock_clock_v1', next);
        return { ...prev, lockClockStyle: next };
      });
    },
    setLockCornerButtons: (buttons: Partial<LockCornerButtons>) => {
      setOSState((prev) => {
        const next = { ...prev.lockCornerButtons, ...buttons };
        writeStored('ios_lock_corners_v1', next);
        return { ...prev, lockCornerButtons: next };
      });
    },
    setPasscodeEnabled: (value: boolean) => {
      writeStored('ios_passcode_enabled_v1', value);
      setOSState({ passcodeEnabled: value });
    },
    setLockCustomizing: (value: boolean) => {
      setOSState({ isLockCustomizing: value });
    },
    setAppOrigin: (origin: OSState['appOrigin']) => setOSState({ appOrigin: origin }),
    setKeyboardVisible: (visible: boolean) => setOSState({ keyboardVisible: visible }),
    startIslandTimer: (endsAt: number) => {
      setOSState({ islandTimerEndsAt: endsAt, dynamicIslandMode: 'timer', isDynamicIslandExpanded: false });
    },
    clearIslandTimer: () => {
      setOSState((prev) => ({
        ...prev,
        islandTimerEndsAt: null,
        dynamicIslandMode: prev.dynamicIslandMode === 'timer' ? 'idle' : prev.dynamicIslandMode
      }));
    },
    // App & Safari navigation helpers
    setActiveApp: (appId: AppId | null) => {
      if (!appId) {
        closeApp();
      } else {
        openApp(appId);
      }
    },
    setSafariNavigation: (url: string, title?: string) => {
      setOSState((prev) => ({
        ...prev,
        safariUrl: url,
        safariTitle: title || (url.includes('github') ? 'GitHub' : url.includes('linkedin') ? 'LinkedIn' : 'Safari Web'),
        safariPreviousApp: prev.activeApp !== 'safari' ? prev.activeApp : prev.safariPreviousApp
      }));
    },
    // In-simulated-iPhone Safari browsing
    openSafari: (url: string, title?: string) => {
      sound.appOpen();
      setOSState((prev) => ({
        ...prev,
        isLocked: false,
        safariPreviousApp: prev.activeApp,
        activeApp: 'safari',
        safariUrl: url,
        safariTitle: title || (url.includes('github') ? 'GitHub' : url.includes('linkedin') ? 'LinkedIn' : 'Safari Web'),
        isNotificationCenterOpen: false,
        isControlCenterOpen: false,
        isSpotlightOpen: false
      }));
    },
    closeSafari: () => {
      sound.tap();
      setOSState((prev) => ({
        ...prev,
        activeApp: prev.safariPreviousApp || null,
        safariPreviousApp: null
      }));
    }
  };
};
