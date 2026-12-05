import React from "react";
import { createRoot } from "react-dom/client";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@aakash/stores";

import Desktop from "@aakash/pages/Desktop";
import Login from "@aakash/pages/Login";
import Boot from "@aakash/pages/Boot";

import "@unocss/reset/tailwind.css";
import "uno.css";
import "katex/dist/katex.min.css";
import "@aakash/styles/index.css";
import { AudioProvider } from "@aakash/context/AudioContext";

// macOS Tahoe transition variants
// Login → Desktop: bright white bloom flash (exactly like macOS unlocking)
const loginExitVariants = {
  initial: { opacity: 1, scale: 1, filter: "brightness(1)" },
  exit: {
    opacity: 0,
    scale: 1.05,
    filter: "brightness(4) saturate(0)",
    transition: {
      duration: 0.35,
      ease: [0.4, 0, 0.2, 1],
    },
  },
};

import { useWindowSize } from "@aakash/hooks/useWindowSize";

import { lazy, Suspense } from "react";

// iOS 18 shell — lives entirely in src/iphone, swapped in for phones only.
// The macOS desktop branch below is deliberately left untouched.
const IPhoneView = lazy(() =>
  import("../iphone/IPhoneView").then((m) => ({ default: m.IPhoneView }))
);
import { useGlobalHaptics } from "@aakash/hooks/useHaptics";

const desktopEnterVariants = {
  initial: { opacity: 0, scale: 0.97, filter: "brightness(2)" },
  animate: {
    opacity: 1,
    scale: 1,
    filter: "brightness(1)",
    transition: {
      duration: 0.55,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
};

const bootVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.6 } },
  exit: {
    opacity: 0,
    scale: 1.04,
    filter: "brightness(3)",
    transition: { duration: 0.5, ease: [0.4, 0, 0.6, 1] },
  },
};

export default function App() {
  // Interface sounds / haptics for every control in the OS and its apps.
  useGlobalHaptics();

  // Phones start inside the iOS shell — the macOS login screen is a desktop
  // experience and renders nothing useful at phone widths (it looked like a
  // blank page). Desktop keeps the original login flow untouched.
  const [login, setLogin] = useState<boolean>(() => window.innerWidth < 768);
  const [booting, setBooting] = useState<boolean>(false);
  const [restart, setRestart] = useState<boolean>(false);
  const [sleep, setSleep] = useState<boolean>(false);

  const { winWidth } = useWindowSize();
  const isMobile = winWidth < 768;

  const { dark, getWallpaper, iconStyle, tintWindows } = useStore((s) => ({
    dark: s.dark,
    getWallpaper: s.getWallpaper,
    iconStyle: s.iconStyle,
    tintWindows: s.tintWindows,
  }));
  const activeWallpaper = getWallpaper();

  // Sync the persisted appearance to the <html> dark class on mount.
  useEffect(() => {
    if (dark) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [dark]);

  // Drive icon-style + window-tint appearance from the root element so CSS
  // can react globally (matches the dark-class pattern above).
  useEffect(() => {
    document.documentElement.dataset.iconStyle = iconStyle;
  }, [iconStyle]);

  useEffect(() => {
    document.documentElement.dataset.tintWindows = tintWindows ? "on" : "off";
  }, [tintWindows]);

  const shutMac = (e: React.MouseEvent): void => {
    e.stopPropagation();
    setRestart(false);
    setSleep(false);
    setLogin(false);
    setBooting(true);
  };

  const restartMac = (e: React.MouseEvent): void => {
    e.stopPropagation();
    setRestart(true);
    setSleep(false);
    setLogin(false);
    setBooting(true);
  };

  const sleepMac = (e: React.MouseEvent): void => {
    e.stopPropagation();
    setRestart(false);
    setSleep(true);
    setLogin(false);
    setBooting(true);
  };

  const getPage = () => {
    if (booting) return "boot";
    if (login) return "desktop";
    return "login";
  };

  const page = getPage();

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", background: "transparent" }}>
      {/* Persistent wallpaper — always visible, never absent during transitions */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${dark ? activeWallpaper.night : activeWallpaper.day})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          zIndex: 0,
        }}
      />

      <AnimatePresence mode="popLayout">
        {page === "boot" && (
          <motion.div
            key="boot"
            className="size-full"
            variants={bootVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{ position: "absolute", inset: 0, zIndex: 1 }}
          >
            <Boot restart={restart} sleep={sleep} setBooting={setBooting} />
          </motion.div>
        )}

        {page === "desktop" && (
          <motion.div
            key="desktop"
            className="size-full"
            variants={isMobile ? { initial: { opacity: 1 }, animate: { opacity: 1 } } : desktopEnterVariants}
            initial="initial"
            animate="animate"
            style={{ position: "absolute", inset: 0, zIndex: 1 }}
          >
            {isMobile ? (
              <Suspense
                fallback={
                  <div className="fixed inset-0 grid place-items-center bg-black text-white">
                    Starting iOS…
                  </div>
                }
              >
                <IPhoneView />
              </Suspense>
            ) : (
              <Desktop
                setLogin={setLogin}
                shutMac={shutMac}
                sleepMac={sleepMac}
                restartMac={restartMac}
              />
            )}
          </motion.div>
        )}

        {page === "login" && (
          <motion.div
            key="login"
            className="size-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.4 } }}
            exit={loginExitVariants.exit}
            style={{ position: "absolute", inset: 0, zIndex: 1 }}
          >
            <Login
              setLogin={setLogin}
              shutMac={shutMac}
              sleepMac={sleepMac}
              restartMac={restartMac}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* White bloom flash — gentler fade-out on login→desktop (desktop only) */}
      <AnimatePresence>
        {login && !isMobile && (
          <motion.div
            key="flash"
            style={{
              position: "absolute",
              inset: 0,
              background: "white",
              pointerEvents: "none",
              zIndex: 9999,
            }}
            initial={{ opacity: 1 }}
            animate={{ opacity: 0, transition: { duration: 0.8, delay: 0 } }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}


