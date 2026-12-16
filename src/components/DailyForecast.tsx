import React, { useMemo, useState } from 'react';
import { ChevronDown, Droplets, Sunrise, Sunset, Wind, Sun } from 'lucide-react';
import type { DailyPoint, TempUnit } from '../types/weather';
import {
  convertTempNumber,
  formatClockTime,
  formatDayLabel,
  formatDayShortDate,
  formatTemp,
  formatWindSpeed,
  getWeatherMeta,
} from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastProps {
  daily: DailyPoint[];
  unit: TempUnit;
}

export const DailyForecast: React.FC<DailyForecastProps> = ({ daily, unit }) => {
  const [expandedDate, setExpandedDate] = useState<string | null>(null);

  const { weekMin, weekSpan } = useMemo(() => {
    if (daily.length === 0) return { weekMin: 0, weekSpan: 1 };
    const mins = daily.map((d) => convertTempNumber(d.tempMin, unit));
    const maxs = daily.map((d) => convertTempNumber(d.tempMax, unit));
    const lo = Math.min(...mins);
    const hi = Math.max(...maxs);
    return { weekMin: lo, weekSpan: Math.max(1, hi - lo) };
  }, [daily, unit]);

  if (daily.length === 0) return null;

  return (
    <section className="glass-card" aria-label="7-day forecast">
      <div className="card-header">
        <h2 className="card-title">7-Day Forecast</h2>
        <span className="card-subtitle">Tap a day for details</span>
      </div>

      <div className="daily-list">
        {daily.map((day, idx) => {
          const lo = convertTempNumber(day.tempMin, unit);
          const hi = convertTempNumber(day.tempMax, unit);
          const leftPct = ((lo - weekMin) / weekSpan) * 100;
          const widthPct = Math.max(8, ((hi - lo) / weekSpan) * 100);
          const isExpanded = expandedDate === day.date;
          const meta = getWeatherMeta(day.weatherCode);

          return (
            <div key={day.date} className="daily-row-wrap">
              <button
                type="button"
                className="daily-row"
                aria-expanded={isExpanded}
                onClick={() => setExpandedDate(isExpanded ? null : day.date)}
              >
                <div className="daily-day">
                  <span className="daily-day-name">{formatDayLabel(day.date, idx)}</span>
                  <span className="daily-day-date">{formatDayShortDate(day.date)}</span>
                </div>

                <div className="daily-cond">
                  <WeatherIcon code={day.weatherCode} isDay size={28} animated={false} />
                  {day.precipitationProbabilityMax >= 15 && (
                    <span className="daily-rain-chance">
                      <Droplets size={11} />
                      {Math.round(day.precipitationProbabilityMax)}%
                    </span>
                  )}
                </div>

                <div className="daily-temps">
                  <span className="daily-min">{formatTemp(day.tempMin, unit)}</span>
                  <div className="temp-bar-track" aria-hidden="true">
                    <div
                      className="temp-bar-fill"
                      style={{
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                      }}
                    />
                  </div>
                  <span className="daily-max">{formatTemp(day.tempMax, unit)}</span>
                </div>

                <ChevronDown
                  size={16}
                  className={`daily-chevron ${isExpanded ? 'daily-chevron-open' : ''}`}
                />
              </button>

              {isExpanded && (
                <div className="daily-details">
                  <div className="daily-detail-summary">{meta.label}</div>
                  <div className="daily-detail-grid">
                    <div className="daily-detail-item">
                      <Sunrise size={14} />
                      <span>Sunrise {formatClockTime(day.sunrise)}</span>
                    </div>
                    <div className="daily-detail-item">
                      <Sunset size={14} />
                      <span>Sunset {formatClockTime(day.sunset)}</span>
                    </div>
                    <div className="daily-detail-item">
                      <Sun size={14} />
                      <span>UV Max {day.uvIndexMax.toFixed(1)}</span>
                    </div>
                    <div className="daily-detail-item">
                      <Wind size={14} />
                      <span>Max Wind {formatWindSpeed(day.windSpeedMax, unit)}</span>
                    </div>
                    <div className="daily-detail-item">
                      <Droplets size={14} />
                      <span>Precip {day.precipitationSum.toFixed(1)} mm</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
