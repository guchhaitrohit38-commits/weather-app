import React, { useMemo } from 'react';
import {
  Wind,
  Droplets,
  Gauge,
  Eye,
  Sun,
  Activity,
  Navigation,
  Sunrise,
  Sunset,
} from 'lucide-react';
import type { AirQuality, CurrentWeather, DailyPoint, TempUnit } from '../types/weather';
import {
  formatClockTime,
  formatCompass,
  formatTemp,
  formatWindSpeed,
  getAqiCategory,
  getCityLocalDateTimeKey,
  getUvCategory,
} from '../utils/weatherCodes';

interface MetricsGridProps {
  current: CurrentWeather;
  today?: DailyPoint;
  airQuality: AirQuality;
  timezone: string;
  unit: TempUnit;
}

function parseMinutesOfDay(isoLocal: string): number {
  const timePart = isoLocal.split('T')[1] ?? '00:00';
  const [h, m] = timePart.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export const MetricsGrid: React.FC<MetricsGridProps> = ({
  current,
  today,
  airQuality,
  timezone,
  unit,
}) => {
  const uv = current.uvIndex ?? 0;
  const uvMeta = getUvCategory(uv);
  const aqiMeta = getAqiCategory(airQuality.usAqi);

  const sunArc = useMemo(() => {
    if (!today) return null;
    const riseMin = parseMinutesOfDay(today.sunrise);
    const setMin = parseMinutesOfDay(today.sunset);
    const nowKey = getCityLocalDateTimeKey(timezone);
    const nowMin = nowKey ? parseMinutesOfDay(nowKey) : parseMinutesOfDay(current.time);

    const span = Math.max(60, setMin - riseMin);
    const progress = Math.max(0, Math.min(1, (nowMin - riseMin) / span));
    const isSunUp = nowMin >= riseMin && nowMin <= setMin;

    // Quadratic bezier from (16, 62) -> control (100, -10) -> (184, 62)
    const t = progress;
    const x = (1 - t) * (1 - t) * 16 + 2 * (1 - t) * t * 100 + t * t * 184;
    const y = (1 - t) * (1 - t) * 62 + 2 * (1 - t) * t * -8 + t * t * 62;

    return {
      sunriseLabel: formatClockTime(today.sunrise),
      sunsetLabel: formatClockTime(today.sunset),
      x,
      y,
      isSunUp,
      progressPct: Math.round(progress * 100),
    };
  }, [today, timezone, current.time]);

  const visibilityKm =
    current.visibility !== undefined ? (current.visibility / 1000).toFixed(1) : '—';

  return (
    <section className="metrics-grid" aria-label="Weather details">
      {/* Air Quality */}
      <div className="glass-card metric-card">
        <div className="metric-head">
          <Activity size={16} />
          <span>Air Quality</span>
        </div>
        <div className="metric-main-row">
          <span className="metric-value">
            {airQuality.usAqi !== null ? Math.round(airQuality.usAqi) : '—'}
          </span>
          <span
            className="metric-badge"
            style={{
              backgroundColor: `${aqiMeta.color}22`,
              color: aqiMeta.color,
              borderColor: `${aqiMeta.color}55`,
            }}
          >
            {aqiMeta.label}
          </span>
        </div>
        <div className="scale-bar" aria-hidden="true">
          <div
            className="scale-fill aqi-gradient"
            style={{
              width: `${Math.min(100, Math.max(4, ((airQuality.usAqi ?? 0) / 250) * 100))}%`,
            }}
          />
        </div>
        <p className="metric-note">{aqiMeta.advice}</p>
        <div className="metric-sub-row">
          <span>PM2.5: {airQuality.pm25 !== null ? airQuality.pm25.toFixed(1) : '—'}</span>
          <span>PM10: {airQuality.pm10 !== null ? airQuality.pm10.toFixed(1) : '—'}</span>
          <span>O₃: {airQuality.ozone !== null ? Math.round(airQuality.ozone) : '—'}</span>
        </div>
      </div>

      {/* UV Index */}
      <div className="glass-card metric-card">
        <div className="metric-head">
          <Sun size={16} />
          <span>UV Index</span>
        </div>
        <div className="metric-main-row">
          <span className="metric-value">{uv.toFixed(1)}</span>
          <span
            className="metric-badge"
            style={{
              backgroundColor: `${uvMeta.color}22`,
              color: uvMeta.color,
              borderColor: `${uvMeta.color}55`,
            }}
          >
            {uvMeta.label}
          </span>
        </div>
        <div className="scale-bar" aria-hidden="true">
          <div
            className="scale-fill uv-gradient"
            style={{ width: `${Math.min(100, Math.max(5, (uv / 11) * 100))}%` }}
          />
        </div>
        <p className="metric-note">{uvMeta.advice}</p>
        {today && (
          <div className="metric-sub-row">
            <span>Today&apos;s Peak UV: {today.uvIndexMax.toFixed(1)}</span>
          </div>
        )}
      </div>

      {/* Wind & Compass */}
      <div className="glass-card metric-card">
        <div className="metric-head">
          <Wind size={16} />
          <span>Wind</span>
        </div>
        <div className="wind-body">
          <div>
            <div className="metric-value-sm">{formatWindSpeed(current.windSpeed, unit)}</div>
            <div className="metric-note">
              Direction: {formatCompass(current.windDirection)} ({Math.round(current.windDirection)}°)
            </div>
            <div className="metric-note">
              Gusts up to {formatWindSpeed(current.windGusts, unit)}
            </div>
          </div>
          <div className="compass-ring" aria-hidden="true">
            <span className="compass-n">N</span>
            <Navigation
              size={22}
              className="compass-arrow"
              style={{ transform: `rotate(${current.windDirection}deg)` }}
            />
          </div>
        </div>
      </div>

      {/* Sun Cycle */}
      {sunArc && (
        <div className="glass-card metric-card">
          <div className="metric-head">
            <Sunrise size={16} />
            <span>Sun Cycle</span>
          </div>
          <svg viewBox="0 0 200 76" className="sun-arc-svg" aria-hidden="true">
            <line
              x1="10"
              y1="62"
              x2="190"
              y2="62"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <path
              d="M 16 62 Q 100 -8 184 62"
              fill="none"
              stroke="rgba(253, 224, 71, 0.45)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle
              cx={sunArc.x}
              cy={sunArc.y}
              r="6"
              fill={sunArc.isSunUp ? '#fde047' : '#94a3b8'}
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="2"
            />
          </svg>
          <div className="sun-times-row">
            <span>
              <Sunrise size={13} /> {sunArc.sunriseLabel}
            </span>
            <span>
              <Sunset size={13} /> {sunArc.sunsetLabel}
            </span>
          </div>
        </div>
      )}

      {/* Humidity & Dew Point */}
      <div className="glass-card metric-card">
        <div className="metric-head">
          <Droplets size={16} />
          <span>Humidity</span>
        </div>
        <div className="metric-value">{Math.round(current.humidity)}%</div>
        <p className="metric-note">
          {current.dewPoint !== undefined
            ? `Dew point is ${formatTemp(current.dewPoint, unit)} right now.`
            : 'Relative atmospheric moisture.'}
        </p>
        <div className="metric-sub-row">
          <span>Cloud cover: {Math.round(current.cloudCover)}%</span>
        </div>
      </div>

      {/* Pressure & Visibility */}
      <div className="glass-card metric-card">
        <div className="metric-head">
          <Gauge size={16} />
          <span>Pressure & Visibility</span>
        </div>
        <div className="metric-value-sm">{Math.round(current.pressure)} hPa</div>
        <div className="metric-sub-row" style={{ marginTop: '10px' }}>
          <span className="inline-icon-label">
            <Eye size={14} /> Visibility: {visibilityKm} km
          </span>
        </div>
        <p className="metric-note" style={{ marginTop: '6px' }}>
          {current.pressure >= 1016
            ? 'High pressure — generally settled conditions.'
            : current.pressure <= 1006
              ? 'Low pressure — unsettled weather possible.'
              : 'Normal atmospheric pressure.'}
        </p>
      </div>
    </section>
  );
};
