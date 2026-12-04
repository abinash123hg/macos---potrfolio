import { motion, useMotionValue } from "framer-motion";
import { apps } from "@aakash/configs";
import { useWindowSize } from "@aakash/hooks";
import { useState } from "react";
import { useStore } from "@aakash/stores";
import DockItem from "./DockItem";

interface DockProps {
  open: (id: string) => void;
  showApps: {
    [key: string]: boolean;
  };
  showLaunchpad: boolean;
  toggleLaunchpad: (target: boolean) => void;
  hide: boolean;
}

export default function Dock({
  open,
  showApps,
  showLaunchpad,
  toggleLaunchpad,
  hide
}: DockProps) {
  const { dockSize, dockMag } = useStore((state) => ({
    dockSize: state.dockSize,
    dockMag: state.dockMag
  }));

  const [bouncingApp, setBouncingApp] = useState<string | null>(null);

  const launch = (id: string) => {
    if (id === "launchpad") {
      toggleLaunchpad(!showLaunchpad);
      return;
    }

    toggleLaunchpad(false);

    // Downloads and Trash open Finder, so the bounce and the running dot follow
    // the app that actually opens.
    const definition = apps.find((app) => app.id === id);
    const target = definition?.launchAs ?? id;

    if (!showApps[target]) {
      setBouncingApp(id);
      setTimeout(() => setBouncingApp(null), 700);
    }
    open(target);
  };

  const mouseX = useMotionValue<number | null>(null);
  const { winWidth } = useWindowSize();
  const isMobile = winWidth < 768;

  const visible = apps.filter((app) => {
    if (app.hideFromDock) return false;
    if (isMobile) return !!app.dockOnMobile;
    return true;
  });

  const desktopApps = visible.filter((app) => app.desktop || app.id === "launchpad");
  const externalApps = visible.filter((app) => !app.desktop && app.id !== "launchpad");

  const mainApps = desktopApps.filter((app) => !app.dockTail);
  // Downloads and Trash live after the divider, as they do on a real Mac.
  const tailApps = desktopApps.filter((app) => app.dockTail);
  const rightSideApps = [...tailApps, ...externalApps];

  const isRunning = (app: (typeof apps)[number]) =>
    !!(app.desktop && showApps[app.launchAs ?? app.id]);

  return (
    <motion.div
      className={`dock fixed inset-x-0 mx-auto bottom-2 w-max max-w-[calc(100vw-16px)] overflow-x-auto sm:overflow-visible flex justify-center ${hide ? "z-0" : "z-50"}`}
      initial={false}
      animate={{
        opacity: hide ? 0 : 1,
        y: hide ? 20 : 0
      }}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 35,
        mass: 0.8
      }}
    >
      <ul
        className="flex items-end gap-[6px] rounded-[22px] px-2"
        onMouseMove={(e) => mouseX.set(e.nativeEvent.x)}
        onMouseLeave={() => mouseX.set(null)}
        style={{
          // Icon + 4px padding + 6px indicator row + 4px padding: the icons fill
          // the shelf the way they do on macOS, instead of floating in it.
          height: dockSize + 14,
          paddingTop: 4,
          paddingBottom: 4
        }}
      >
        {mainApps.map((app) => (
          <DockItem
            key={`dock-${app.id}`}
            id={app.id}
            title={isMobile && app.mobileTitle ? app.mobileTitle : app.title}
            img={isMobile && app.mobileImg ? app.mobileImg : app.img}
            mouseX={mouseX}
            desktop={app.desktop}
            openApp={launch}
            isOpen={isRunning(app)}
            link={app.link}
            dockSize={dockSize}
            dockMag={dockMag}
            isBouncing={bouncingApp === app.id}
          />
        ))}

        {rightSideApps.length > 0 && (
          <li className="flex items-center px-1" style={{ height: `${dockSize / 16}rem` }} aria-hidden>
            <span className="dock-divider" />
          </li>
        )}

        {rightSideApps.map((app) => (
          <DockItem
            key={`dock-${app.id}`}
            id={app.id}
            title={isMobile && app.mobileTitle ? app.mobileTitle : app.title}
            img={isMobile && app.mobileImg ? app.mobileImg : app.img}
            mouseX={mouseX}
            desktop={app.desktop}
            openApp={launch}
            isOpen={isRunning(app)}
            link={app.link}
            dockSize={dockSize}
            dockMag={dockMag}
            isBouncing={bouncingApp === app.id}
          />
        ))}
      </ul>
    </motion.div>
  );
}
