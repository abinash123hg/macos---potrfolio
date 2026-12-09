import React from 'react';
import { motion, animate, useMotionValue } from 'motion/react';
import { useOSStore } from '../../store/useOSStore';

// App Components
import { RecruiterApp } from '../../apps/RecruiterApp';
import { AboutApp } from '../../apps/AboutApp';
import { ProjectsApp } from '../../apps/ProjectsApp';
import { ExperienceApp } from '../../apps/ExperienceApp';
import { EducationApp } from '../../apps/EducationApp';
import { CertificationsApp } from '../../apps/CertificationsApp';
import { SkillsApp } from '../../apps/SkillsApp';
import { ResumeApp } from '../../apps/ResumeApp';
import { ChatbotApp } from '../../apps/ChatbotApp';
import { ContactApp } from '../../apps/ContactApp';
import { SafariApp } from '../../apps/SafariApp';
import { NotesApp } from '../../apps/NotesApp';
import { CalendarApp } from '../../apps/CalendarApp';
import { MusicApp } from '../../apps/MusicApp';
import { PhotosApp } from '../../apps/PhotosApp';
import { CameraApp } from '../../apps/CameraApp';
import { GamesApp } from '../../apps/GamesApp';
import { FavoritesApp } from '../../apps/FavoritesApp';
import { FinderApp } from '../../apps/FinderApp';
import { MailApp } from '../../apps/MailApp';
import { SettingsApp } from '../../apps/SettingsApp';
import { SystemInfoApp } from '../../apps/SystemInfoApp';
import { TrashApp } from '../../apps/TrashApp';
import { VideosApp } from '../../apps/VideosApp';
import { CVApp } from '../../apps/CVApp';
import { CertificatePreview } from '../../apps/CertificatePreview';
import { EmptyState } from '../../apps/EmptyState';
import { PullToRefresh } from '../ui/PullToRefresh';
import { APPS_REGISTRY } from '../../data/appsRegistry';
import { IOS_SPRING_FAST, IOS_SPRING_SNAP } from '../../utils/motion';

interface EdgeDrag {
  startX: number;
  startY: number;
  active: boolean;
  lastX: number;
  lastT: number;
  vx: number;
}

interface WindowOrigin {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  radius: number;
}

/** How many closed apps stay mounted. Reopening one of them skips its first render. */
const CACHE_LIMIT = 3;
/** The camera owns a live capture stream, so it is never kept while closed. */
const LIVE_STREAM_APPS = new Set<string>(['camera']);
/** Safety net in case the zoom's completion callback never lands. */
const REVEAL_FALLBACK_MS = 700;

const OPEN_WINDOW = { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1, borderRadius: 0 };
const HIDDEN_WINDOW = { scaleX: 0.92, scaleY: 0.92, opacity: 0, borderRadius: 44 };

export const AppContainer: React.FC = () => {
  const { activeApp, theme, appOrigin, keyboardVisible, textSizePercent, isAppSwitcherOpen, runningApps } =
    useOSStore();
  const isDark = theme === 'dark';

  const edgeX = useMotionValue(0);
  const edgeDrag = React.useRef<EdgeDrag | null>(null);

  /**
   * Windows for the most recent apps stay mounted after they close. Rendering
   * an app is what costs the frame budget, and keeping it costs a hidden tree —
   * so the first open of an app reveals its content once the zoom has settled
   * (a heavy first render cannot interrupt the spring) and every reopen is free.
   */
  const [windows, setWindows] = React.useState<string[]>([]);
  const [prepared, setPrepared] = React.useState<string[]>([]);
  const preparedRef = React.useRef<string[]>(prepared);
  preparedRef.current = prepared;

  const activeRef = React.useRef<string | null>(activeApp);
  activeRef.current = activeApp;

  /** Transform of the icon each window was opened from, used for its close. */
  const closedOrigin = React.useRef<Record<string, WindowOrigin>>({});

  const prepare = React.useCallback((appId: string) => {
    if (preparedRef.current.includes(appId)) return;
    React.startTransition(() => {
      setPrepared((prev) => (prev.includes(appId) ? prev : [...prev, appId]));
    });
  }, []);

  React.useEffect(() => {
    if (!activeApp) return;
    setWindows((prev) => {
      const next = prev.includes(activeApp) ? prev : [...prev, activeApp];
      const cacheable = next.filter((id) => !LIVE_STREAM_APPS.has(id));
      if (cacheable.length <= CACHE_LIMIT) return next;
      const evicted = new Set(cacheable.slice(0, cacheable.length - CACHE_LIMIT));
      return next.filter((id) => !evicted.has(id));
    });
  }, [activeApp]);

  // The App Switcher shows a real snapshot of every running app, so while it is
  // open each running app needs a mounted (hidden) window to clone from.
  React.useEffect(() => {
    if (!isAppSwitcherOpen) return;
    setWindows((prev) => {
      const next = [...prev];
      for (const id of runningApps) {
        if (!next.includes(id) && !LIVE_STREAM_APPS.has(id)) next.push(id);
      }
      return next.length === prev.length ? prev : next;
    });
    for (const id of runningApps) prepare(id);
  }, [isAppSwitcherOpen, runningApps, prepare]);

  React.useEffect(() => {
    if (activeApp === 'camera' || !windows.includes('camera')) return;
    const timer = window.setTimeout(() => {
      setWindows((prev) => prev.filter((id) => id !== 'camera'));
      setPrepared((prev) => prev.filter((id) => id !== 'camera'));
      delete closedOrigin.current.camera;
    }, 480);
    return () => window.clearTimeout(timer);
  }, [activeApp, windows]);

  /**
   * Transform that puts the window exactly on top of the icon that was tapped:
   * scaling around the window centre is enough because the target is centred,
   * so translating by the icon-centre offset lands the shrunken window in place.
   * CSS transform only, no width/height animation.
   */
  const originTransform = React.useMemo(() => {
    if (!appOrigin || typeof document === 'undefined') return null;
    const viewport = document.querySelector('.ios-device-viewport');
    const rect = viewport?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return null;
    return {
      x: appOrigin.x + appOrigin.w / 2 - rect.left - rect.width / 2,
      y: appOrigin.y + appOrigin.h / 2 - rect.top - rect.height / 2,
      scaleX: Math.max(0.03, appOrigin.w / rect.width),
      scaleY: Math.max(0.03, appOrigin.h / rect.height),
      radius: Math.round(appOrigin.w * 0.225)
    };
  }, [appOrigin, activeApp]);

  // Remember where this app's icon sat when it opened, so its close lands back
  // on the same squircle even if the Home Screen has moved on since.
  React.useLayoutEffect(() => {
    if (activeApp && originTransform) closedOrigin.current[activeApp] = originTransform;
  }, [activeApp, originTransform]);

  React.useEffect(() => {
    if (!activeApp || prepared.includes(activeApp)) return;
    const timer = window.setTimeout(() => prepare(activeApp), REVEAL_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [activeApp, prepared, prepare]);

  const viewportLeft = () => {
    const viewport = document.querySelector('.ios-device-viewport');
    return viewport?.getBoundingClientRect() || null;
  };

  const handleEdgeDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = viewportLeft();
    if (!rect) return;
    if (event.clientX - rect.left > 26) return;
    edgeDrag.current = {
      startX: event.clientX,
      startY: event.clientY,
      active: false,
      lastX: event.clientX,
      lastT: performance.now(),
      vx: 0
    };
  };

  const handleEdgeMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = edgeDrag.current;
    const rect = viewportLeft();
    if (!drag || !rect) return;
    const now = performance.now();
    const dt = Math.max(1, now - drag.lastT);
    drag.vx = (event.clientX - drag.lastX) / dt;
    drag.lastX = event.clientX;
    drag.lastT = now;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.active) {
      if (dx < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      drag.active = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    edgeX.set(Math.min(rect.width * 0.92, Math.max(0, dx)));
  };

  const finishEdge = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = edgeDrag.current;
    edgeDrag.current = null;
    if (!drag?.active) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const travelled = edgeX.get();
    const rect = viewportLeft();
    const commit = travelled > (rect ? rect.width * 0.24 : 92) || drag.vx > 0.45;
    if (commit) {
      // Apps that can pop a screen call preventDefault(); root screens let the
      // swipe rubber-band back like iOS does when there is nowhere to go.
      // Dispatching from the window element it happened in keeps the event on
      // this app, so another app cached in the background cannot answer it.
      const back = new CustomEvent('ios:edge-back', { bubbles: true, cancelable: true });
      (event.currentTarget || window).dispatchEvent(back);
      if (back.defaultPrevented) {
        animate(edgeX, 0, IOS_SPRING_SNAP);
        return;
      }
    }
    animate(edgeX, 0, IOS_SPRING_FAST);
  };

  const renderApp = (appId: string) => {
    switch (appId) {
      case 'recruiter':
        return <RecruiterApp />;
      case 'about':
        return <AboutApp />;
      case 'projects':
        return <ProjectsApp />;
      case 'experience':
        return <ExperienceApp />;
      case 'education':
        return <EducationApp />;
      case 'certifications':
        return <CertificationsApp />;
      case 'certificatepreview':
      case 'certificate-preview':
        return <CertificatePreview />;
      case 'skills':
        return <SkillsApp />;
      case 'resume':
        return <ResumeApp />;
      case 'cv':
        return <CVApp />;
      case 'chatbot':
        return <ChatbotApp />;
      case 'contact':
        return <ContactApp />;
      case 'safari':
        return <SafariApp />;
      case 'notes':
        return <NotesApp />;
      case 'calendar':
        return <CalendarApp />;
      case 'music':
        return <MusicApp />;
      case 'photos':
      case 'gallery':
        return <PhotosApp />;
      case 'camera':
        return <CameraApp />;
      case 'games':
        return <GamesApp />;
      case 'favorites':
        return <FavoritesApp />;
      case 'finder':
        return <FinderApp />;
      case 'mail':
        return <MailApp />;
      case 'settings':
        return <SettingsApp />;
      case 'systeminfo':
        return <SystemInfoApp />;
      case 'trash':
        return <TrashApp />;
      case 'videos':
        return <VideosApp />;
      default:
        return <EmptyState title={appId || 'App'} />;
    }
  };

  const restingBottom = keyboardVisible ? 'var(--ios-keyboard-height, 268px)' : 'var(--home-indicator-h)';

  const closedWindow = (appId: string) => {
    const origin = closedOrigin.current[appId];
    return origin
      ? {
          x: origin.x,
          y: origin.y,
          scaleX: origin.scaleX,
          scaleY: origin.scaleY,
          opacity: 0,
          borderRadius: origin.radius
        }
      : HIDDEN_WINDOW;
  };

  const openFrom = originTransform
    ? { ...originTransform, opacity: 1 }
    : { opacity: 0, scaleX: 0.94, scaleY: 0.94, y: 36 };

  return (
    <>
      {windows.map((appId) => {
        const isActive = appId === activeApp;
        const meta = APPS_REGISTRY.find((app) => app.id === appId);
        const appTitle = meta?.name || appId.charAt(0).toUpperCase() + appId.slice(1);
        return (
          <motion.div
            key={appId}
            data-app-window={appId}
            data-testid={isActive ? 'app-window' : undefined}
            initial={openFrom}
            animate={isActive ? OPEN_WINDOW : closedWindow(appId)}
            transition={IOS_SPRING_FAST}
            style={{
              zIndex: isActive ? 20 : 19,
              pointerEvents: isActive ? 'auto' : 'none',
              transformOrigin: '50% 50%',
              willChange: 'transform, opacity'
            }}
            aria-hidden={!isActive}
            /* `inert` is an HTML attribute, not a motion prop, and React 18
               warns when it is given a boolean. An empty string is the valid
               serialisation, and the spread keeps the type checker happy. */
            {...(!isActive ? { inert: '' } : {})}
            onAnimationComplete={() => {
              if (activeRef.current === appId) prepare(appId);
            }}
            onPointerDown={handleEdgeDown}
            onPointerMove={handleEdgeMove}
            onPointerUp={finishEdge}
            onPointerCancel={finishEdge}
            /* iOS system backgrounds: #000 in dark, #F2F2F7 in light, not
               Tailwind zinc-100, which is colder and slightly darker. */
            className={`absolute inset-0 flex flex-col overflow-hidden pt-[var(--ios-statusbar-total,3.4rem)] ${
              isDark ? 'bg-black' : 'bg-[#f2f2f7]'
            }`}
          >
            <motion.div className="flex-1 min-h-0 flex flex-col" style={{ x: edgeX }}>
              <div
                className="flex-1 min-h-0 flex flex-col"
                style={{ paddingBottom: restingBottom }}
              >
                {prepared.includes(appId) ? (
                  /* iOS Dynamic Type reflows text at every app's own sizes, which a
                     single web root cannot do per app. Zooming the content layer is
                     the closest honest simulation: it scales the app's own type and
                     metrics together and leaves the system chrome untouched. */
                  <div className="flex-1 min-h-0 flex flex-col" style={{ zoom: textSizePercent / 100 }}>
                    <PullToRefresh appName={appTitle} disabled={appId === 'camera'}>
                      {renderApp(appId)}
                    </PullToRefresh>
                  </div>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        );
      })}
    </>
  );
};
