import { lazy, Suspense, useState } from "react";
import Landing from "./pendulum/Landing";
import PortfolioLanding from "./pages/PortfolioLanding";
import { AudioProvider } from "@aakash/context/AudioContext";
import { useGlobalHaptics } from "@aakash/hooks/useHaptics";

const AakashApp = lazy(() => import("@aakash/index").then(m => ({ default: m.default })));

export default function App() {
  // The landing page gets the same interface sounds as the desktop and its apps.
  useGlobalHaptics();

  const [osOpen, setOsOpen] = useState(false);
  const enterPortfolio = () => setOsOpen(true);

  if (osOpen) {
    return (
      <Suspense fallback={<div className="fixed inset-0 grid place-items-center bg-neutral-950 text-white">Starting portfolio…</div>}>
        <AudioProvider>
          <AakashApp />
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
