import React from 'react';
import { WidgetSize } from '../../data/widgetsRegistry';
import { Wind, Droplets } from 'lucide-react';
import { useWeather } from '../../../utils/weather';

interface WeatherWidgetProps {
  size: WidgetSize;
}

/** Apple's Weather card: one blue, no border, no gloss, white type. */
const WEATHER_BG = 'linear-gradient(180deg, #4A9DE8 0%, #2F7AD1 58%, #1F5FB4 100%)';

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({ size }) => {
  const w = useWeather();
  const CondIcon = w.cond.icon;
  const temp = w.temp === null ? '--' : `${w.temp}°`;
  const hi = w.high === null ? '--' : `${w.high}°`;
  const lo = w.low === null ? '--' : `${w.low}°`;
  const condition =
    w.status === 'ready' ? w.cond.label : w.status === 'loading' ? 'Loading' : 'Unavailable';

  if (size === 'medium') {
    return (
      <div
        data-testid="weather-widget"
        className="flex h-full w-full select-none flex-col justify-between text-white"
        style={{ background: WEATHER_BG, padding: '14px 16px' }}
      >
        <div className="flex items-start justify-between">
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold tracking-[-0.01em]">{w.place}</div>
            <div className="text-[11px] font-medium" style={{ opacity: 0.82 }}>
              {condition}
              {w.feels === null ? '' : `, feels ${w.feels}°`}
            </div>
          </div>
          <div className="flex shrink-0 items-start gap-1.5">
            <CondIcon size={18} className="mt-1" style={{ opacity: 0.9 }} aria-hidden="true" />
            <span className="text-[30px] font-light leading-none tracking-[-0.04em]">{temp}</span>
          </div>
        </div>

        <div
          className="grid grid-cols-4 gap-1 text-center"
          style={{ borderTop: '1px solid rgba(255,255,255,0.22)', borderBottom: '1px solid rgba(255,255,255,0.22)', padding: '7px 0' }}
        >
          {w.hourly.length > 0
            ? w.hourly.map((hour, index) => {
                const Icon = hour.icon;
                return (
                  <div key={index} className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-semibold" style={{ opacity: 0.85 }}>
                      {hour.label}
                    </span>
                    <Icon size={14} aria-hidden="true" />
                    <span className="text-[12px] font-semibold">{hour.temp}°</span>
                  </div>
                );
              })
            : [0, 1, 2, 3].map((index) => (
                <div key={index} className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-semibold" style={{ opacity: 0.6 }}>
                    --
                  </span>
                  <span style={{ height: 14 }} />
                  <span className="text-[12px] font-semibold">--</span>
                </div>
              ))}
        </div>

        <div className="flex items-center justify-between text-[11px] font-medium" style={{ opacity: 0.9 }}>
          <span className="flex items-center gap-1">
            <Droplets size={11} aria-hidden="true" />
            {w.humidity === null ? '--' : `${w.humidity}%`}
          </span>
          <span className="flex items-center gap-1">
            <Wind size={11} aria-hidden="true" />
            {w.wind === null ? '--' : `${w.wind} km/h`}
          </span>
          <span>
            H:{hi} L:{lo}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="weather-widget"
      className="flex h-full w-full select-none flex-col justify-between text-white"
      style={{ background: WEATHER_BG, padding: '13px 14px' }}
    >
      <div className="flex items-start justify-between gap-1">
        <span className="truncate text-[12px] font-semibold tracking-[-0.01em]">{w.place}</span>
        <CondIcon size={16} aria-hidden="true" style={{ opacity: 0.9 }} />
      </div>

      <div>
        <span className="block text-[32px] font-light leading-none tracking-[-0.04em]">{temp}</span>
        <span className="mt-1 block text-[11px] font-semibold" style={{ opacity: 0.9 }}>
          {condition}
        </span>
      </div>

      <div
        className="flex items-center justify-between text-[11px] font-semibold"
        style={{ borderTop: '1px solid rgba(255,255,255,0.22)', paddingTop: 6 }}
      >
        <span>H:{hi}</span>
        <span>L:{lo}</span>
      </div>
    </div>
  );
};
