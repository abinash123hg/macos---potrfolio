import { useSyncExternalStore } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudFog,
  CloudLightning
} from 'lucide-react';

export type WeatherSource = 'gps' | 'ip' | 'default';
export type WeatherStatus = 'loading' | 'ready' | 'error';

export interface HourPoint {
  label: string;
  icon: LucideIcon;
  temp: number;
  code: number | null;
  isDay: boolean;
}

export interface WeatherSnapshot {
  status: WeatherStatus;
  source: WeatherSource | null;
  place: string;
  region: string;
  temp: number | null;
  feels: number | null;
  humidity: number | null;
  wind: number | null;
  code: number | null;
  isDay: boolean;
  high: number | null;
  low: number | null;
  hourly: HourPoint[];
  tzLabel: string;
  updatedAt: number | null;
}

const HOME = { lat: 20.2961, lon: 85.8245, place: 'Bhubaneswar', region: 'Odisha' };
const CACHE_KEY = 'weather_cache_v1';
const TTL_MS = 10 * 60 * 1000;

function initial(): WeatherSnapshot {
  return {
    status: 'loading',
    source: null,
    place: HOME.place,
    region: HOME.region,
    temp: null,
    feels: null,
    humidity: null,
    wind: null,
    code: null,
    isDay: true,
    high: null,
    low: null,
    hourly: [],
    tzLabel: '',
    updatedAt: null
  };
}

function wmo(code: number | null, isDay: boolean): { label: string; icon: LucideIcon } {
  if (code === null) return { label: '—', icon: isDay ? Sun : Moon };
  if (code === 0) return { label: isDay ? 'Sunny' : 'Clear', icon: isDay ? Sun : Moon };
  if (code === 1) return { label: 'Mainly Clear', icon: isDay ? CloudSun : CloudMoon };
  if (code === 2) return { label: 'Partly Cloudy', icon: isDay ? CloudSun : CloudMoon };
  if (code === 3) return { label: 'Overcast', icon: Cloud };
  if (code === 45 || code === 48) return { label: 'Fog', icon: CloudFog };
  if (code >= 51 && code <= 55) return { label: 'Drizzle', icon: CloudDrizzle };
  if (code === 56 || code === 57) return { label: 'Freezing Drizzle', icon: CloudDrizzle };
  if (code >= 61 && code <= 65) return { label: 'Rain', icon: CloudRain };
  if (code === 66 || code === 67) return { label: 'Freezing Rain', icon: CloudRain };
  if (code >= 71 && code <= 77) return { label: 'Snow', icon: CloudSnow };
  if (code >= 80 && code <= 82) return { label: 'Showers', icon: CloudRain };
  if (code === 85 || code === 86) return { label: 'Snow Showers', icon: CloudSnow };
  if (code >= 95) return { label: 'Thunderstorm', icon: CloudLightning };
  return { label: 'Cloudy', icon: isDay ? CloudSun : CloudMoon };
}

function roundTemp(v: number | null | undefined): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : null;
}

function hourLabel(hour: number, isNow: boolean): string {
  if (isNow) return 'Now';
  const suffix = hour < 12 ? 'AM' : 'PM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12} ${suffix}`;
}

function tzAbbr(timeZone: string, offsetSeconds: number): string {
  const sign = offsetSeconds < 0 ? '-' : '+';
  const abs = Math.abs(offsetSeconds);
  const hh = Math.floor(abs / 3600);
  const mm = Math.round((abs % 3600) / 60);
  const offset = `UTC${sign}${hh}${mm ? ':' + String(mm).padStart(2, '0') : ':00'}`;
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'short'
    }).formatToParts(new Date());
    const name = parts.find(p => p.type === 'timeZoneName')?.value;
    if (!name || name === timeZone || /^(GMT|UTC)/.test(name)) return offset;
    return `${name} (${offset})`;
  } catch {
    return offset;
  }
}

async function fetchJson(url: string): Promise<any> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

async function resolveByGps(): Promise<{ lat: number; lon: number; place: string; region: string; source: WeatherSource }> {
  if (!navigator.geolocation) throw new Error('Geolocation unavailable');
  const coords = await new Promise<GeolocationCoordinates>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      pos => resolve(pos.coords),
      err => reject(err),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 10 * 60 * 1000 }
    );
  });
  let place = '';
  let region = '';
  try {
    const rg = await fetchJson(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${coords.latitude}&longitude=${coords.longitude}&localityLanguage=en`
    );
    place = rg.city || rg.locality || rg.principalSubdivision || '';
    region = rg.principalSubdivision && rg.principalSubdivision !== place ? rg.principalSubdivision : rg.countryName || '';
  } catch {
    place = '';
  }
  if (!place) throw new Error('No place name resolved');
  return { lat: coords.latitude, lon: coords.longitude, place, region, source: 'gps' };
}

async function resolveByIp(): Promise<{ lat: number; lon: number; place: string; region: string; source: WeatherSource }> {
  const j = await fetchJson('https://ipwho.is/');
  if (!j || j.success !== true || !Number.isFinite(j.latitude) || !Number.isFinite(j.longitude)) {
    throw new Error('IP lookup failed');
  }
  const place = j.city || j.region || '';
  if (!place) throw new Error('No city from IP');
  return {
    lat: j.latitude,
    lon: j.longitude,
    place,
    region: j.region && j.region !== place ? j.region : j.country || '',
    source: 'ip'
  };
}

interface Location {
  lat: number;
  lon: number;
  place: string;
  region: string;
  source: WeatherSource;
}

async function fetchWeather(loc: Location): Promise<WeatherSnapshot> {
  const j = await fetchJson(
    `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat.toFixed(4)}&longitude=${loc.lon.toFixed(4)}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m` +
      `&hourly=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min` +
      `&timezone=auto&forecast_days=2`
  );

  const cur = j.current || {};
  const cond = wmo(typeof cur.weather_code === 'number' ? cur.weather_code : null, cur.is_day !== 0);

  const hourlyTimes: string[] = j.hourly?.time || [];
  const hourlyTemps: number[] = j.hourly?.temperature_2m || [];
  const hourlyCodes: number[] = j.hourly?.weather_code || [];
  const hourlyDay: number[] = j.hourly?.is_day || [];

  const offset = Number(j.utc_offset_seconds) || 0;
  const localNow = new Date(Date.now() + offset * 1000);
  const startHour = Math.floor(localNow.getUTCHours() / 3) * 3;
  const startDay = `${String(localNow.getUTCFullYear()).padStart(4, '0')}-${String(localNow.getUTCMonth() + 1).padStart(2, '0')}-${String(localNow.getUTCDate()).padStart(2, '0')}`;

  const points: HourPoint[] = [];
  for (let i = 0; i < hourlyTimes.length && points.length < 4; i++) {
    const [day, hm] = hourlyTimes[i].split('T');
    if (day !== startDay) continue;
    const h = Number(hm.slice(0, 2));
    if (h < startHour) continue;
    const temp = roundTemp(hourlyTemps[i]);
    if (temp === null) continue;
    const isDay = hourlyDay[i] !== 0;
    const code = typeof hourlyCodes[i] === 'number' ? hourlyCodes[i] : null;
    points.push({ label: hourLabel(h, points.length === 0), icon: wmo(code, isDay).icon, temp, code, isDay });
  }

  const snap: WeatherSnapshot = {
    status: 'ready',
    source: loc.source,
    place: loc.place,
    region: loc.region,
    temp: roundTemp(cur.temperature_2m),
    feels: roundTemp(cur.apparent_temperature),
    humidity: typeof cur.relative_humidity_2m === 'number' ? Math.round(cur.relative_humidity_2m) : null,
    wind: typeof cur.wind_speed_10m === 'number' ? Math.round(cur.wind_speed_10m) : null,
    code: typeof cur.weather_code === 'number' ? cur.weather_code : null,
    isDay: cur.is_day !== 0,
    high: roundTemp(j.daily?.temperature_2m_max?.[0]),
    low: roundTemp(j.daily?.temperature_2m_min?.[0]),
    hourly: points,
    tzLabel: tzAbbr(j.timezone || 'UTC', offset),
    updatedAt: Date.now()
  };
  return snap;
}

// Attach condition label as a separate field on the widget-facing type via this helper.
export function weatherCondition(code: number | null, isDay: boolean) {
  return wmo(code, isDay);
}

export type WeatherState = WeatherSnapshot & { cond: { label: string; icon: LucideIcon } };

let snapshot: WeatherState = { ...initial(), cond: wmo(null, true) };
let loading = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach(fn => fn());
}

function set(patch: Partial<WeatherSnapshot>) {
  const next = { ...snapshot, ...patch };
  snapshot = { ...next, cond: wmo(next.code, next.isDay) };
  emit();
}

function readCache(): WeatherSnapshot | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw);
    if (!c || typeof c.updatedAt !== 'number' || Date.now() - c.updatedAt > TTL_MS) return null;
    if (c.status !== 'ready') return null;
    if (Array.isArray(c.hourly)) {
      c.hourly = c.hourly.map((h: any) => ({ ...h, icon: wmo(h.code ?? null, h.isDay !== false).icon }));
    }
    return c as WeatherSnapshot;
  } catch {
    return null;
  }
}

function writeCache(snap: WeatherSnapshot) {
  try {
    const serializable = {
      ...snap,
      hourly: snap.hourly.map(h => ({ label: h.label, temp: h.temp, code: h.code, isDay: h.isDay }))
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(serializable));
  } catch {
    /* storage unavailable */
  }
}

async function refresh() {
  if (loading) return;
  loading = true;
  try {
    let loc: Location;
    try {
      loc = await resolveByGps();
    } catch {
      try {
        loc = await resolveByIp();
      } catch {
        loc = { ...HOME, source: 'default' };
      }
    }
    set({ source: loc.source, place: loc.place, region: loc.region });
    const snap = await fetchWeather(loc);
    writeCache(snap);
    set(snap);
  } catch {
    if (snapshot.temp === null) set({ status: 'error', updatedAt: Date.now() });
  } finally {
    loading = false;
  }
}

export function initWeather() {
  if (typeof window === 'undefined') return;
  const cached = readCache();
  if (cached) {
    set(cached);
    return;
  }
  void refresh();
}

let timer: number | undefined;
function startBackgroundRefresh() {
  if (timer !== undefined) return;
  timer = window.setInterval(() => {
    const age = snapshot.updatedAt ? Date.now() - snapshot.updatedAt : TTL_MS + 1;
    if (age > TTL_MS) void refresh();
  }, 60 * 1000);
}

export function subscribeWeather(fn: () => void) {
  listeners.add(fn);
  initWeather();
  startBackgroundRefresh();
  return () => listeners.delete(fn);
}

export function getWeatherSnapshot(): WeatherState {
  return snapshot;
}

export function useWeather(): WeatherState {
  return useSyncExternalStore(subscribeWeather, getWeatherSnapshot, getWeatherSnapshot);
}
