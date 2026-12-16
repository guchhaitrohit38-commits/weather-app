import React, { useMemo } from 'react';
import { Droplets } from 'lucide-react';
import type { HourlyPoint, TempUnit } from '../types/weather';
import {
  convertTempNumber,
  formatHourLabel,
  formatTemp,
  getCityLocalDateTimeKey,
} from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecastProps {
  hourly: HourlyPoint[];
  timezone: string;
  unit: TempUnit;
}

export const HourlyForecast: React.FC<HourlyForecastProps> = ({
  hourly,
  timezone,
  unit,
}) => {
  const next24 = useMemo(() => {
    const nowKey = getCityLocalDateTimeKey(timezone);
    const nowHourPrefix = nowKey.slice(0, 13);
    const startIdx = hourly.findIndex((h) => h.time.slice(0, 13) >= nowHourPrefix);
    const safeStart = startIdx >= 0 ? startIdx : 0;
    return hourly.slice(safeStart, safeStart + 24);
  }, [hourly, timezone]);

  const sparkline = useMemo(() => {
    if (next24.length < 2) return null;
    const temps = next24.map((p) => convertTempNumber(p.temperature, unit));
    const min = Math.min(...temps);
    const max = Math.max(...temps);
    const span = Math.max(1, max - min);
    const width = next24.length * 64;
    const height = 44;
    const padY = 8;

    const points = temps.map((t, idx) => {
      const x = idx * 64 + 32;
      const y = height - padY - ((t - min) / span) * (height - padY * 2);
      return { x, y };
    });

    const linePath = points
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height} L ${points[0].x.toFixed(1)} ${height} Z`;

    return { width, height, linePath, areaPath, points };
  }, [next24, unit]);

  if (next24.length === 0) return null;

  return (
    <section className="glass-card" aria-label="24-hour forecast">
      <div className="card-header">
        <h2 className="card-title">24-Hour Forecast</h2>
        <span className="card-subtitle">Hourly trend</span>
      </div>

      <div className="hourly-scroll" role="list">
        <div className="hourly-track" style={{ minWidth: `${next24.length * 64}px` }}>
          {sparkline && (
            <svg
              className="hourly-sparkline"
              width={sparkline.width}
              height={sparkline.height}
              viewBox={`0 0 ${sparkline.width} ${sparkline.height}`}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(125, 211, 252, 0.35)" />
                  <stop offset="100%" stopColor="rgba(125, 211, 252, 0)" />
                </linearGradient>
              </defs>
              <path d={sparkline.areaPath} fill="url(#sparkFill)" />
              <path
                d={sparkline.linePath}
                fill="none"
                stroke="rgba(186, 230, 253, 0.85)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {sparkline.points.map((pt, i) => (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r={i === 0 ? 3.5 : 2.2}
                  fill={i === 0 ? '#fde047' : '#e0f2fe'}
                />
              ))}
            </svg>
          )}

          <div className="hourly-items">
            {next24.map((point, idx) => (
              <div
                key={point.time}
                role="listitem"
                className={`hourly-item ${idx === 0 ? 'hourly-item-now' : ''}`}
              >
                <span className="hourly-time">
                  {idx === 0 ? 'Now' : formatHourLabel(point.time)}
                </span>
                <WeatherIcon
                  code={point.weatherCode}
                  isDay={point.isDay}
                  size={30}
                  animated={false}
                />
                <span className="hourly-precip">
                  {point.precipitationProbability >= 15 ? (
                    <>
                      <Droplets size={11} />
                      {Math.round(point.precipitationProbability)}%
                    </>
                  ) : (
                    <span className="hourly-precip-empty">·</span>
                  )}
                </span>
                <span className="hourly-temp">{formatTemp(point.temperature, unit)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
