import { useSyncExternalStore } from 'react';

type Handlers = {
  openApp: (id: string) => void;
  closeApp: (id: string) => void;
  openSafari: (url: string, title?: string) => void;
};

let handlers: Handlers = {
  openApp: (id) => {
    console.warn('openApp not registered', id);
  },
  closeApp: (id) => {
    console.warn('closeApp not registered', id);
  },
  openSafari: (url) => {
    window.open(url, '_blank');
  }
};

export const registerOSHandlers = (h: Partial<Handlers>) => {
  handlers = { ...handlers, ...h };
};

export interface Toast {
  id: string;
  title: string;
  subtitle?: string;
}

interface UIState {
  selectedProjectId: string | null;
  selectedCertId: string | null;
  toast: Toast | null;
  islandMode: string | null;
}

/**
 * Small store for the panel/selection state the portfolio apps share. It lives
 * at module scope so a list and its detail view stay in sync, and it is the one
 * place the ported components read their state from.
 */
let ui: UIState = {
  selectedProjectId: null,
  selectedCertId: null,
  toast: null,
  islandMode: null
};

const listeners = new Set<() => void>();

const setUI = (patch: Partial<UIState>) => {
  ui = { ...ui, ...patch };
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const getSnapshot = () => ui;

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useOSStore = () => {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  // The portfolio apps are authored as a dark UI (their light branch has white
  // text on white cards), so they keep that appearance in both desktop
  // appearances. The window chrome around them follows System Settings.
  const theme: 'light' | 'dark' = 'dark';

  return {
    theme,
    ...state,
    openApp: handlers.openApp,
    closeApp: handlers.closeApp,
    openSafari: handlers.openSafari,
    selectProject: (id: string | null) => setUI({ selectedProjectId: id }),
    selectCert: (id: string | null) => setUI({ selectedCertId: id }),
    setSafariNavigation: (url: string, title?: string) => handlers.openSafari(url, title),
    setDynamicIslandMode: (mode: string | null) => setUI({ islandMode: mode }),
    showToast: (toast: Toast) => {
      setUI({ toast });
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => setUI({ toast: null }), 2400);
    }
  };
};
