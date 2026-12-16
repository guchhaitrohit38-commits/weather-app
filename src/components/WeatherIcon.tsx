import React, { useId } from 'react';
import { getWeatherMeta } from '../utils/weatherCodes';

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  size?: number;
  animated?: boolean;
  className?: string;
}

const CLOUD_PATH =
  'M17 44h28.5a8.5 8.5 0 0 0 1-16.9A11.5 11.5 0 0 0 24.4 24.4 8.5 8.5 0 0 0 17 44Z';

const SMALL_PUFF_PATH =
  'M37 45h12.5a4.5 4.5 0 0 0 .5-8.95A6.2 6.2 0 0 0 38 35.2 4.5 4.5 0 0 0 37 45Z';

function Snowflake({
  cx,
  cy,
  r,
  color,
  className = '',
}: {
  cx: number;
  cy: number;
  r: number;
  color: string;
  className?: string;
}) {
  const arms = [0, 60, 120];
  return (
    <g
      transform={`translate(${cx} ${cy})`}
      stroke={color}
      strokeWidth={Math.max(1.2, r * 0.22)}
      strokeLinecap="round"
      className={className}
    >
      {arms.map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <line x1={0} y1={-r} x2={0} y2={r} />
          <line x1={-r * 0.34} y1={-r * 0.62} x2={0} y2={-r * 0.36} />
          <line x1={r * 0.34} y1={-r * 0.62} x2={0} y2={-r * 0.36} />
          <line x1={-r * 0.34} y1={r * 0.62} x2={0} y2={r * 0.36} />
          <line x1={r * 0.34} y1={r * 0.62} x2={0} y2={r * 0.36} />
        </g>
      ))}
    </g>
  );
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({
  code,
  isDay = true,
  size = 48,
  animated = true,
  className = '',
}) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const { kind } = getWeatherMeta(code);
  const animClass = animated ? 'weather-svg-animated' : '';

  const sunGradId = `sun-${uid}`;
  const sunGlowId = `sunglow-${uid}`;
  const moonGradId = `moon-${uid}`;
  const cloudGradId = `cloud-${uid}`;
  const cloudBackId = `cloudb-${uid}`;
  const rainGradId = `rain-${uid}`;
  const boltGradId = `bolt-${uid}`;
  const fogGradId = `fog-${uid}`;

  const sharedDefs = (
    <defs>
      <radialGradient id={sunGradId} cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFE27A" />
        <stop offset="52%" stopColor="#FF9F1C" />
        <stop offset="100%" stopColor="#EA580C" />
      </radialGradient>
      <radialGradient id={sunGlowId} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FF9F1C" stopOpacity="0.65" />
        <stop offset="65%" stopColor="#F97316" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={moonGradId} cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FEF9C3" />
        <stop offset="65%" stopColor="#CBD5E1" />
        <stop offset="100%" stopColor="#94A3B8" />
      </radialGradient>
      <linearGradient id={cloudGradId} x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.78" />
        <stop offset="50%" stopColor="#CBD5E1" stopOpacity="0.54" />
        <stop offset="100%" stopColor="#64748B" stopOpacity="0.48" />
      </linearGradient>
      <linearGradient id={cloudBackId} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.52" />
        <stop offset="100%" stopColor="#475569" stopOpacity="0.4" />
      </linearGradient>
      <linearGradient id={rainGradId} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.95" />
        <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.35" />
      </linearGradient>
      <linearGradient id={boltGradId} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="55%" stopColor="#FACC15" />
        <stop offset="100%" stopColor="#EA580C" />
      </linearGradient>
      <linearGradient id={fogGradId} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F1F5F9" stopOpacity="0.72" />
        <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.38" />
      </linearGradient>
    </defs>
  );

  // 1. Clear Sky (3D glowing orange orb / glowing crescent moon)
  if (kind === 'clear') {
    if (isDay) {
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className={`${animClass} ${className}`}
          aria-hidden="true"
        >
          {sharedDefs}
          <circle cx="32" cy="32" r="26" fill={`url(#${sunGlowId})`} />
          <circle
            cx="32"
            cy="32"
            r="16.5"
            fill={`url(#${sunGradId})`}
            className={animated ? 'wx-float-subtle' : ''}
          />
        </svg>
      );
    }

    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        className={`${animClass} ${className}`}
        aria-hidden="true"
      >
        {sharedDefs}
        <circle cx="32" cy="32" r="23" fill="#93C5FD" opacity="0.16" />
        <path
          d="M38.5 16.5A15.5 15.5 0 1 0 49.5 41.5A13 13 0 0 1 38.5 16.5Z"
          fill={`url(#${moonGradId})`}
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="0.9"
        />
        <circle cx="46" cy="20" r="1.6" fill="#FEF08A" className={animated ? 'wx-twinkle' : ''} />
        <circle cx="51" cy="29" r="1.1" fill="#E2E8F0" className={animated ? 'wx-twinkle-delay' : ''} />
      </svg>
    );
  }

  // 2. Partly Cloudy (glowing orb peeking behind translucent frosted cloud)
  if (kind === 'partly-cloudy') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        className={`${animClass} ${className}`}
        aria-hidden="true"
      >
        {sharedDefs}
        {isDay ? (
          <g className={animated ? 'wx-float-subtle' : ''}>
            <circle cx="43" cy="23" r="16" fill={`url(#${sunGlowId})`} />
            <circle cx="43" cy="23" r="10.2" fill={`url(#${sunGradId})`} />
          </g>
        ) : (
          <path
            d="M44 13A9.5 9.5 0 1 0 51.5 28A8 8 0 0 1 44 13Z"
            fill={`url(#${moonGradId})`}
          />
        )}
        <path
          d={CLOUD_PATH}
          fill={`url(#${cloudGradId})`}
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="1"
        />
        <path
          d={SMALL_PUFF_PATH}
          fill={`url(#${cloudGradId})`}
          stroke="rgba(255,255,255,0.42)"
          strokeWidth="0.8"
          opacity="0.88"
        />
      </svg>
    );
  }

  // 3. Cloudy / Overcast (layered frosted glass clouds)
  if (kind === 'cloudy') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        className={`${animClass} ${className}`}
        aria-hidden="true"
      >
        {sharedDefs}
        <path
          d="M15 35h16a5.5 5.5 0 0 0 .6-10.95A7.4 7.4 0 0 0 16.5 22.8 5.5 5.5 0 0 0 15 35Z"
          fill={`url(#${cloudBackId})`}
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="0.8"
        />
        <path
          d={CLOUD_PATH}
          fill={`url(#${cloudGradId})`}
          stroke="rgba(255,255,255,0.52)"
          strokeWidth="1"
          className={animated ? 'wx-float-subtle' : ''}
        />
        <path
          d={SMALL_PUFF_PATH}
          fill={`url(#${cloudGradId})`}
          stroke="rgba(255,255,255,0.42)"
          strokeWidth="0.8"
          opacity="0.85"
        />
      </svg>
    );
  }

  // 4. Fog / Mist (3 stacked frosted glass pills)
  if (kind === 'fog') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        className={`${animClass} ${className}`}
        aria-hidden="true"
      >
        {sharedDefs}
        <rect
          x="13"
          y="20"
          width="17"
          height="6.2"
          rx="3.1"
          fill={`url(#${fogGradId})`}
          stroke="rgba(255,255,255,0.48)"
          strokeWidth="0.9"
        />
        <rect
          x="33"
          y="20"
          width="16"
          height="6.2"
          rx="3.1"
          fill={`url(#${fogGradId})`}
          stroke="rgba(255,255,255,0.48)"
          strokeWidth="0.9"
        />
        <rect
          x="10"
          y="30"
          width="42"
          height="6.2"
          rx="3.1"
          fill={`url(#${fogGradId})`}
          stroke="rgba(255,255,255,0.52)"
          strokeWidth="0.9"
          className={animated ? 'wx-float-subtle' : ''}
        />
        <rect
          x="14"
          y="40"
          width="36"
          height="6.2"
          rx="3.1"
          fill={`url(#${fogGradId})`}
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="0.9"
        />
      </svg>
    );
  }

  // 5. Drizzle / Rain (frosted cloud + angled glowing blue streaks)
  if (kind === 'drizzle' || kind === 'rain') {
    const heavy = kind === 'rain';
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        className={`${animClass} ${className}`}
        aria-hidden="true"
      >
        {sharedDefs}
        {isDay && code >= 80 && (
          <g>
            <circle cx="44" cy="20" r="13" fill={`url(#${sunGlowId})`} />
            <circle cx="44" cy="20" r="8.5" fill={`url(#${sunGradId})`} />
          </g>
        )}
        <path
          d="M17 40h28.5a8.5 8.5 0 0 0 1-16.9A11.5 11.5 0 0 0 24.4 20.4 8.5 8.5 0 0 0 17 40Z"
          fill={`url(#${cloudGradId})`}
          stroke="rgba(255,255,255,0.52)"
          strokeWidth="1"
        />
        <g stroke={`url(#${rainGradId})`} strokeWidth="2.6" strokeLinecap="round" strokeDasharray="4 4">
          <line x1="23" y1="43" x2="19" y2="55" className={animated ? 'wx-rain-1' : ''} />
          <line x1="31" y1="43" x2="27" y2="56" className={animated ? 'wx-rain-2' : ''} />
          <line x1="39" y1="43" x2="35" y2="55" className={animated ? 'wx-rain-3' : ''} />
          {heavy && (
            <line x1="46" y1="43" x2="42" y2="54" className={animated ? 'wx-rain-1' : ''} />
          )}
        </g>
      </svg>
    );
  }

  // 6. Snow (frosted cloud + glowing periwinkle snowflakes)
  if (kind === 'snow') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        className={`${animClass} ${className}`}
        aria-hidden="true"
      >
        {sharedDefs}
        <path
          d="M17 40h28.5a8.5 8.5 0 0 0 1-16.9A11.5 11.5 0 0 0 24.4 20.4 8.5 8.5 0 0 0 17 40Z"
          fill={`url(#${cloudGradId})`}
          stroke="rgba(255,255,255,0.52)"
          strokeWidth="1"
        />
        <Snowflake cx={24} cy={49} r={5.2} color="#93C5FD" className={animated ? 'wx-snow-1' : ''} />
        <Snowflake cx={36} cy={51} r={6} color="#A5B4FC" className={animated ? 'wx-snow-2' : ''} />
        <Snowflake cx={46} cy={45} r={4.2} color="#BFDBFE" className={animated ? 'wx-snow-3' : ''} />
      </svg>
    );
  }

  // 7. Thunderstorm (frosted cloud + glowing amber lightning bolt + rain streaks)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`${animClass} ${className}`}
      aria-hidden="true"
    >
      {sharedDefs}
      <path
        d="M17 39h28.5a8.5 8.5 0 0 0 1-16.9A11.5 11.5 0 0 0 24.4 19.4 8.5 8.5 0 0 0 17 39Z"
        fill={`url(#${cloudGradId})`}
        stroke="rgba(255,255,255,0.52)"
        strokeWidth="1"
      />
      <g stroke={`url(#${rainGradId})`} strokeWidth="2.4" strokeLinecap="round" strokeDasharray="3.5 3.5">
        <line x1="21" y1="43" x2="18" y2="53" className={animated ? 'wx-rain-1' : ''} />
        <line x1="43" y1="43" x2="40" y2="53" className={animated ? 'wx-rain-2' : ''} />
      </g>
      <polygon
        points="34,35 26,47 32,47 28,58 41,44 35,44"
        fill={`url(#${boltGradId})`}
        className={animated ? 'wx-bolt' : ''}
      />
    </svg>
  );
};
