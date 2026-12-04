import React from 'react';
import { WidgetSize } from '../../data/widgetsRegistry';
import { Wind, Droplets, MapPin } from 'lucide-react';
import { useOSStore } from '../../store/useOSStore';
import { useWeather } from '../../../utils/weather';

interface WeatherWidgetProps {
  size: WidgetSize;
}

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({ size }) => {
  const { theme } = useOSStore();
  const w = useWeather();
  const isDark = theme === 'dark';
  const primary = isDark ? 'text-white' : 'text-zinc-900';
  const muted = isDark ? 'text-zinc-400' : 'text-zinc-600';

  const CondIcon = w.cond.icon;
  const temp = w.temp === null ? '—' : `${w.temp}°`;
  const hi = w.high === null ? '—' : `${w.high}°`;
  const lo = w.low === null ? '—' : `${w.low}°`;

  if (size === 'medium') {
    return (
      <div data-testid="weather-widget" className="w-full h-full p-4 flex flex-col justify-between select-none">
        <div className="flex items-start justify-between">
          <div>
            <div className={`flex items-center gap-1 text-xs font-bold ${primary}`}>
              <MapPin className="w-3 h-3 text-sky-500" aria-hidden="true" />
              <span>{w.place}</span>
            </div>
            <div className={`text-xs ${muted}`}>
              {w.status === 'ready' ? `${w.cond.label} • Feels ${w.feels === null ? '—' : w.feels + '°'}` : w.status === 'loading' ? 'Loading…' : 'Unavailable'}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CondIcon className={`w-6 h-6 ${w.isDay ? 'text-amber-500' : 'text-indigo-300'}`} aria-hidden="true" />
            <span className={`text-2xl font-light ${primary}`}>{temp}</span>
          </div>
        </div>

        <div className={`grid grid-cols-4 gap-2 text-center py-2 border-y my-1 ${isDark ? 'border-white/10' : 'border-zinc-200'}`}>
          {w.hourly.length > 0 ? (
            w.hourly.map((h, i) => {
              const Icon = h.icon;
              return (
                <div key={i}>
                  <span className={`text-[11px] block ${muted}`}>{h.label}</span>
                  <Icon className="w-3.5 h-3.5 mx-auto my-0.5 text-amber-500" aria-hidden="true" />
                  <span className={`text-xs font-semibold ${primary}`}>{h.temp}°</span>
                </div>
              );
            })
          ) : (
            [0, 1, 2, 3].map(i => (
              <div key={i}>
                <span className={`text-[11px] block ${muted}`}>·</span>
                <span className="w-3.5 h-3.5 mx-auto my-0.5 block" />
                <span className={`text-xs font-semibold ${primary}`}>—</span>
              </div>
            ))
          )}
        </div>

        <div className={`flex items-center justify-between text-xs ${muted}`}>
          <div className="flex items-center gap-1">
            <Droplets className="w-3 h-3 text-blue-500" aria-hidden="true" />
            <span>Humidity {w.humidity === null ? '—' : w.humidity + '%'}</span>
          </div>
          <div className="flex items-center gap-1">
            <Wind className="w-3 h-3 text-teal-500" aria-hidden="true" />
            <span>Wind {w.wind === null ? '—' : w.wind + ' km/h'}</span>
          </div>
          <span>H: {hi} L: {lo}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="weather-widget"
      className="w-full h-full p-3.5 flex flex-col justify-between select-none text-white"
      style={{ background: 'linear-gradient(180deg, #55aef0 0%, #3d8fe0 48%, #2568c4 100%)' }}
    >
      <div className="flex items-start justify-between">
        <span className="text-xs font-bold [text-shadow:0_1px_2px_rgba(0,0,0,0.25)]">{w.place}</span>
        <CondIcon className="w-5 h-5 text-amber-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.2)]" aria-hidden="true" />
      </div>

      <div>
        <span className="text-[34px] leading-none font-light tracking-tighter [text-shadow:0_1px_3px_rgba(0,0,0,0.3)]">{temp}</span>
        <span className="text-xs font-semibold mt-1 block opacity-95">
          {w.status === 'ready' ? w.cond.label : w.status === 'loading' ? 'Loading…' : 'Unavailable'}
        </span>
      </div>

      <div className="flex items-center justify-between text-[11px] font-semibold pt-1.5 border-t border-white/30">
        <span>H: {hi}</span>
        <span>L: {lo}</span>
      </div>
    </div>
  );
};
