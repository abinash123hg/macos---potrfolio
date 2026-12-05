import { lazy, Suspense, useEffect, useState } from "react";
import Landing from "./pendulum/Landing";
import PortfolioLanding from "./pages/PortfolioLanding";
import { AudioProvider } from "@aakash/context/AudioContext";
import { useGlobalHaptics } from "@aakash/hooks/useHaptics";

const AbinashApp = lazy(() => import("@aakash/index").then(m => ({ default: m.default })));

// The OS shells are the biggest chunks in the app. While the landing page is
// on screen we download them in the background, so clicking "Enter Portfolio"
// mounts immediately instead of showing "Starting portfolio…" while the
// bundle streams in.
function warmShell() {
  const isPhone = window.matchMedia("(max-width: 767px)").matches;
  void import("@aakash/index");
  if (isPhone) void import("./iphone/IPhoneView");
}

function useWarmedShell() {
  useEffect(() => {
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(() => warmShell(), { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(warmShell, 150);
    return () => window.clearTimeout(id);
  }, []);
}

export default function App() {
  // The landing page gets the same interface sounds as the desktop and its apps.
  useGlobalHaptics();
  useWarmedShell();

  const [osOpen, setOsOpen] = useState(false);
  const enterPortfolio = () => setOsOpen(true);

  if (osOpen) {
    return (
      <Suspense fallback={<div className="fixed inset-0 grid place-items-center bg-neutral-950 text-white">Starting portfolio…</div>}>
        <AudioProvider>
          <AbinashApp />
        </AudioProvider>
      </Suspense>
    );
  }

  return (
    <Landing onEnterPortfolio={enterPortfolio}>
      <PortfolioLanding contentOnly onEnterPortfolio={enterPortfolio} />
    </Landing>
  );
}
