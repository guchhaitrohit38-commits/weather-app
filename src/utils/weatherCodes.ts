import type { TempUnit } from '../types/weather';

export type AtmosphereTheme =
  | 'clear-day'
  | 'clear-night'
  | 'partly-cloudy-day'
  | 'partly-cloudy-night'
  | 'cloudy'
  | 'fog'
  | 'rain'
  | 'snow'
  | 'storm';

export interface WeatherMeta {
  label: string;
  shortLabel: string;
  kind: 'clear' | 'partly-cloudy' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';
}

const WMO_MAP: Record<number, WeatherMeta> = {
  0: { label: 'Clear Sky', shortLabel: 'Clear', kind: 'clear' },
  1: { label: 'Mainly Clear', shortLabel: 'Mostly Clear', kind: 'partly-cloudy' },
  2: { label: 'Partly Cloudy', shortLabel: 'Partly Cloudy', kind: 'partly-cloudy' },
  3: { label: 'Overcast', shortLabel: 'Overcast', kind: 'cloudy' },
  45: { label: 'Foggy', shortLabel: 'Fog', kind: 'fog' },
  48: { label: 'Depositing Rime Fog', shortLabel: 'Rime Fog', kind: 'fog' },
  51: { label: 'Light Drizzle', shortLabel: 'Drizzle', kind: 'drizzle' },
  53: { label: 'Moderate Drizzle', shortLabel: 'Drizzle', kind: 'drizzle' },
  55: { label: 'Dense Drizzle', shortLabel: 'Heavy Drizzle', kind: 'drizzle' },
  56: { label: 'Light Freezing Drizzle', shortLabel: 'Freezing Drizzle', kind: 'drizzle' },
  57: { label: 'Dense Freezing Drizzle', shortLabel: 'Freezing Drizzle', kind: 'drizzle' },
  61: { label: 'Slight Rain', shortLabel: 'Light Rain', kind: 'rain' },
  63: { label: 'Moderate Rain', shortLabel: 'Rain', kind: 'rain' },
  65: { label: 'Heavy Rain', shortLabel: 'Heavy Rain', kind: 'rain' },
  66: { label: 'Light Freezing Rain', shortLabel: 'Freezing Rain', kind: 'rain' },
  67: { label: 'Heavy Freezing Rain', shortLabel: 'Freezing Rain', kind: 'rain' },
  71: { label: 'Slight Snowfall', shortLabel: 'Light Snow', kind: 'snow' },
  73: { label: 'Moderate Snowfall', shortLabel: 'Snow', kind: 'snow' },
  75: { label: 'Heavy Snowfall', shortLabel: 'Heavy Snow', kind: 'snow' },
  77: { label: 'Snow Grains', shortLabel: 'Snow Grains', kind: 'snow' },
  80: { label: 'Slight Rain Showers', shortLabel: 'Showers', kind: 'rain' },
  81: { label: 'Moderate Rain Showers', shortLabel: 'Showers', kind: 'rain' },
  82: { label: 'Violent Rain Showers', shortLabel: 'Heavy Showers', kind: 'rain' },
  85: { label: 'Slight Snow Showers', shortLabel: 'Snow Showers', kind: 'snow' },
  86: { label: 'Heavy Snow Showers', shortLabel: 'Snow Showers', kind: 'snow' },
  95: { label: 'Thunderstorm', shortLabel: 'Storm', kind: 'storm' },
  96: { label: 'Thunderstorm & Hail', shortLabel: 'Hail Storm', kind: 'storm' },
  99: { label: 'Severe Thunderstorm', shortLabel: 'Severe Storm', kind: 'storm' },
};

export function getWeatherMeta(code: number): WeatherMeta {
  return WMO_MAP[code] ?? { label: 'Variable Conditions', shortLabel: 'Cloudy', kind: 'cloudy' };
}

export function getAtmosphereTheme(code: number, isDay: boolean): AtmosphereTheme {
  const { kind } = getWeatherMeta(code);
  switch (kind) {
    case 'clear':
      return isDay ? 'clear-day' : 'clear-night';
    case 'partly-cloudy':
      return isDay ? 'partly-cloudy-day' : 'partly-cloudy-night';
    case 'cloudy':
      return 'cloudy';
    case 'fog':
      return 'fog';
    case 'drizzle':
    case 'rain':
      return 'rain';
    case 'snow':
      return 'snow';
    case 'storm':
      return 'storm';
  }
}

export function formatTemp(celsius: number, unit: TempUnit, withSymbol = true): string {
  const value = unit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
  const rounded = Math.round(value);
  return withSymbol ? `${rounded}°` : `${rounded}`;
}

export function convertTempNumber(celsius: number, unit: TempUnit): number {
  return unit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
}

export function formatWindSpeed(kmh: number, unit: TempUnit): string {
  if (unit === 'F') {
    return `${Math.round(kmh * 0.621371)} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

export function formatCompass(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

export function getUvCategory(uv: number): { label: string; color: string; advice: string } {
  if (uv < 3) return { label: 'Low', color: '#4ade80', advice: 'Minimal sun protection needed.' };
  if (uv < 6) return { label: 'Moderate', color: '#facc15', advice: 'Wear sunglasses & SPF 30+ outside.' };
  if (uv < 8) return { label: 'High', color: '#fb923c', advice: 'Seek shade during midday hours.' };
  if (uv < 11) return { label: 'Very High', color: '#f87171', advice: 'Extra sun protection essential.' };
  return { label: 'Extreme', color: '#e879f9', advice: 'Avoid direct midday sun exposure.' };
}

export function getAqiCategory(aqi: number | null): { label: string; color: string; advice: string } {
  if (aqi === null) {
    return { label: 'Unavailable', color: '#94a3b8', advice: 'Air quality reading unavailable.' };
  }
  if (aqi <= 50) return { label: 'Good', color: '#4ade80', advice: 'Clean air, great for outdoor activity.' };
  if (aqi <= 100) return { label: 'Moderate', color: '#facc15', advice: 'Acceptable for most people.' };
  if (aqi <= 150) return { label: 'Sensitive', color: '#fb923c', advice: 'Sensitive groups should limit exertion.' };
  if (aqi <= 200) return { label: 'Unhealthy', color: '#f87171', advice: 'Reduce prolonged outdoor exertion.' };
  if (aqi <= 300) return { label: 'Very Unhealthy', color: '#c084fc', advice: 'Avoid outdoor strenuous activity.' };
  return { label: 'Hazardous', color: '#fb7185', advice: 'Stay indoors with filtered air.' };
}

/**
 * Format an ISO local datetime string returned by Open-Meteo (e.g. "2026-12-16T14:00")
 * without shifting by the browser's local timezone.
 */
export function formatHourLabel(isoLocal: string): string {
  const timePart = isoLocal.split('T')[1] ?? '00:00';
  const [hhStr] = timePart.split(':');
  const hh = Number(hhStr);
  if (Number.isNaN(hh)) return timePart;
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12} ${suffix}`;
}

export function formatClockTime(isoLocal: string): string {
  const timePart = isoLocal.split('T')[1] ?? '00:00';
  const [hhStr, mmStr] = timePart.split(':');
  const hh = Number(hhStr);
  const mm = mmStr ?? '00';
  if (Number.isNaN(hh)) return timePart;
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${mm} ${suffix}`;
}

export function formatDayLabel(dateStr: string, index: number): string {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
}

export function formatDayShortDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export function formatCityLocalNow(timezone: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      weekday: 'short',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date());
  } catch {
    return '';
  }
}

export function getCityLocalDateTimeKey(timezone: string): string {
  try {
    const parts = new Intl.DateTimeFormat('sv-SE', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
    return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
  } catch {
    return '';
  }
}
