import React from 'react';
import { MotionConfig } from 'motion/react';
import { DeviceFrame } from './components/shell/DeviceFrame';
import { AppContainer } from './components/shell/AppContainer';
import { useOSStore } from './store/useOSStore';

export const IPhoneView: React.FC = () => {
  const { reduceMotion } = useOSStore();

  return (
    <div className="relative w-full h-[100dvh] min-h-0 flex items-center justify-center">
      {/* One gate for every spring in the shell. The flag is authoritative —
          it already inherits the host preference on first run — so 'never'
          here means the visitor turned motion back on inside the phone. */}
      <MotionConfig reducedMotion={reduceMotion ? 'always' : 'never'}>
        <DeviceFrame>
          <AppContainer />
        </DeviceFrame>
      </MotionConfig>
    </div>
  );
};

export default IPhoneView;
