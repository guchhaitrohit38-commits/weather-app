import React from 'react';
import { getAtmosphereTheme, type AtmosphereTheme } from '../utils/weatherCodes';

export type BackgroundScene = 'auto' | 'sunny' | 'rainy' | 'snowy-night';

interface AtmosphericBackgroundProps {
  weatherCode: number;
  isDay: boolean;
  scene?: BackgroundScene;
}

const THEME_OVERLAYS: Record<AtmosphereTheme, string> = {
  'clear-day':
    'linear-gradient(180deg, rgba(12, 24, 48, 0.24) 0%, rgba(15, 23, 42, 0.36) 100%)',
  'clear-night':
    'linear-gradient(180deg, rgba(6, 10, 24, 0.34) 0%, rgba(10, 15, 34, 0.48) 100%)',
  'partly-cloudy-day':
    'linear-gradient(180deg, rgba(12, 24, 48, 0.26) 0%, rgba(15, 23, 42, 0.38) 100%)',
  'partly-cloudy-night':
    'linear-gradient(180deg, rgba(8, 12, 28, 0.36) 0%, rgba(15, 23, 42, 0.5) 100%)',
  cloudy:
    'linear-gradient(180deg, rgba(15, 23, 42, 0.32) 0%, rgba(15, 23, 42, 0.45) 100%)',
  fog:
    'linear-gradient(180deg, rgba(20, 28, 42, 0.3) 0%, rgba(15, 23, 42, 0.46) 100%)',
  rain:
    'linear-gradient(180deg, rgba(10, 18, 34, 0.3) 0%, rgba(8, 14, 28, 0.46) 100%)',
  snow:
    'linear-gradient(180deg, rgba(10, 16, 30, 0.28) 0%, rgba(10, 16, 30, 0.44) 100%)',
  storm:
    'linear-gradient(180deg, rgba(8, 12, 26, 0.38) 0%, rgba(6, 10, 22, 0.54) 100%)',
};

const BG_ASSETS: Record<Exclude<BackgroundScene, 'auto'>, string> = {
  sunny: '/bg/sunny.jpg',
  rainy: '/bg/rainy.jpg',
  'snowy-night': '/bg/snowy-night.jpg',
};

function resolveScene(
  theme: AtmosphereTheme,
  scene: BackgroundScene
): Exclude<BackgroundScene, 'auto'> {
  if (scene !== 'auto') return scene;
  switch (theme) {
    case 'clear-day':
    case 'partly-cloudy-day':
      return 'sunny';
    case 'rain':
    case 'storm':
    case 'cloudy':
      return 'rainy';
    case 'snow':
    case 'fog':
    case 'clear-night':
    case 'partly-cloudy-night':
      return 'snowy-night';
  }
}

export const AtmosphericBackground: React.FC<AtmosphericBackgroundProps> = ({
  weatherCode,
  isDay,
  scene = 'auto',
}) => {
  const theme = getAtmosphereTheme(weatherCode, isDay);
  const activeKey = resolveScene(theme, scene);

  return (
    <div className="atmosphere-bg" aria-hidden="true">
      {(Object.keys(BG_ASSETS) as Array<Exclude<BackgroundScene, 'auto'>>).map((key) => (
        <div
          key={key}
          className={`atmosphere-photo ${activeKey === key ? 'atmosphere-photo-active' : ''}`}
          style={{ backgroundImage: `url(${BG_ASSETS[key]})` }}
        />
      ))}
      <div
        className="atmosphere-veil"
        style={{ background: THEME_OVERLAYS[theme] }}
      />
    </div>
  );
};
