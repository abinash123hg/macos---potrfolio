import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home as HomeIcon, Lock, Music2, Power, Sun, Thermometer, Volume2, Lamp, DoorOpen, DoorClosed } from 'lucide-react';

const SCENES = [
  { id: 'living', name: 'Living Room', detail: '4 lights • 22.5°', gradient: 'from-amber-400/80 via-orange-500/60 to-rose-500/40', icon: Lamp },
  { id: 'focus', name: 'Focus Scene', detail: 'Lights 30% • Do Not Disturb', gradient: 'from-indigo-500/70 via-violet-600/50 to-slate-800/60', icon: Sun },
  { id: 'away', name: 'Away', detail: 'Cameras on • Climate eco', gradient: 'from-emerald-500/60 via-teal-600/50 to-slate-900/70', icon: Lock },
  { id: 'music', name: 'Dinner', detail: 'Kitchen speaker • Playlist', gradient: 'from-rose-500/60 via-pink-600/50 to-slate-900/70', icon: Music2 }
];

export const ControlCenterHomePage: React.FC = () => {
  const [activeScene, setActiveScene] = React.useState('living');
  const [lights, setLights] = React.useState(true);
  const [speaker, setSpeaker] = React.useState(false);
  const [doorLocked, setDoorLocked] = React.useState(true);
  const [temperature, setTemperature] = React.useState(22);

  return (
    <div className="w-full max-w-[340px] mx-auto flex flex-col gap-3 pb-6">
      <div className="flex items-center justify-between px-1">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-white/50">Home</p>
          <h3 className="text-[15px] font-semibold text-white leading-tight">Bhubaneswar Apartment</h3>
        </div>
        <span className="text-[10px] font-medium text-white/60">{activeScene === 'away' ? 'Away' : 'Home'}</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {SCENES.map((scene) => {
          const SceneIcon = scene.icon;
          const active = activeScene === scene.id;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => setActiveScene(scene.id)}
              className={`relative overflow-hidden rounded-[24px] p-3 h-[92px] text-left border transition-all active:scale-[0.97] ${
                active ? 'border-white/40' : 'border-white/10'
              }`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${scene.gradient}`} />
              <div className="relative flex flex-col justify-between h-full text-white">
                <SceneIcon className="w-4 h-4" />
                <div>
                  <div className="text-[11px] font-semibold leading-tight">{scene.name}</div>
                  <div className="text-[9px] text-white/70 leading-tight">{scene.detail}</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setLights((value) => !value)}
          className={`rounded-[24px] border border-white/12 p-3 flex flex-col gap-2 text-left active:scale-[0.97] transition-colors ${
            lights ? 'bg-[#ffd60a]/25 text-white' : 'bg-[#1c1c1e]/75 text-white/80'
          }`}
        >
          <Lamp className="w-4 h-4" />
          <div>
            <div className="text-[11px] font-semibold">Ceiling Lights</div>
            <div className="text-[9px] text-white/60">{lights ? 'On • 80%' : 'Off'}</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSpeaker((value) => !value)}
          className={`rounded-[24px] border border-white/12 p-3 flex flex-col gap-2 text-left active:scale-[0.97] transition-colors ${
            speaker ? 'bg-[#0a84ff]/30 text-white' : 'bg-[#1c1c1e]/75 text-white/80'
          }`}
        >
          <Volume2 className="w-4 h-4" />
          <div>
            <div className="text-[11px] font-semibold">Kitchen Speaker</div>
            <div className="text-[9px] text-white/60">{speaker ? 'Playing' : 'Idle'}</div>
          </div>
        </button>

        <div className="rounded-[24px] border border-white/12 bg-[#1c1c1e]/75 p-3 text-white">
          <div className="flex items-center justify-between">
            <Thermometer className="w-4 h-4 text-[#ff9f0a]" />
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Cooler"
                onClick={() => setTemperature((value) => Math.max(16, value - 1))}
                className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs"
              >
                −
              </button>
              <span className="text-[12px] font-semibold tabular-nums">{temperature}°</span>
              <button
                type="button"
                aria-label="Warmer"
                onClick={() => setTemperature((value) => Math.min(30, value + 1))}
                className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs"
              >
                +
              </button>
            </div>
          </div>
          <div className="text-[9px] text-white/60 mt-1">Thermostat • {temperature < 21 ? 'Heating' : 'Cooling'}</div>
        </div>

        <button
          type="button"
          onClick={() => setDoorLocked((value) => !value)}
          className={`rounded-[24px] border border-white/12 p-3 flex flex-col gap-2 text-left active:scale-[0.97] transition-colors ${
            doorLocked ? 'bg-emerald-500/20 text-white' : 'bg-[#ff453a]/20 text-white'
          }`}
        >
          {doorLocked ? <DoorClosed className="w-4 h-4" /> : <DoorOpen className="w-4 h-4" />}
          <div>
            <div className="text-[11px] font-semibold">Front Door</div>
            <div className="text-[9px] text-white/60">{doorLocked ? 'Locked' : 'Unlocked'}</div>
          </div>
        </button>
      </div>

      <div className="rounded-[24px] border border-white/12 bg-[#1c1c1e]/75 p-3 flex items-center justify-between text-white">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
            <HomeIcon className="w-4 h-4" />
          </span>
          <div>
            <div className="text-[11px] font-semibold">Everyone is home</div>
            <div className="text-[9px] text-white/60">3 people • 2 devices</div>
          </div>
        </div>
        <Power className="w-4 h-4 text-white/50" />
      </div>
    </div>
  );
};
