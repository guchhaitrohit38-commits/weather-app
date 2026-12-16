import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  RefreshCw,
  Star,
  WifiOff,
  Navigation,
  AlertCircle,
  Image as ImageIcon,
} from 'lucide-react';
import type { GeoLocation, TempUnit, WeatherBundle } from './types/weather';
import {
  POPULAR_CITIES,
  fetchWeatherBundle,
  reverseGeocode,
} from './services/weatherApi';
import {
  formatCityLocalNow,
  formatTemp,
  getWeatherMeta,
} from './utils/weatherCodes';
import {
  AtmosphericBackground,
  type BackgroundScene,
} from './components/AtmosphericBackground';
import { WeatherIcon } from './components/WeatherIcon';
import { HourlyForecast } from './components/HourlyForecast';
import { DailyForecast } from './components/DailyForecast';
import { MetricsGrid } from './components/MetricsGrid';
import { SearchModal } from './components/SearchModal';
import {
  InstallBanner,
  type BeforeInstallPromptEvent,
} from './components/InstallBanner';
import { RexBadge } from './components/RexBadge';

const STORAGE_SAVED_KEY = 'skycast_saved_locations_v1';
const STORAGE_ACTIVE_KEY = 'skycast_active_location_v1';
const STORAGE_UNIT_KEY = 'skycast_temp_unit_v1';
const STORAGE_SCENE_KEY = 'skycast_bg_scene_v1';
const SCENE_ORDER: BackgroundScene[] = ['auto', 'sunny', 'rainy', 'snowy-night'];

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [unit, setUnit] = useState<TempUnit>(() => {
    const saved = localStorage.getItem(STORAGE_UNIT_KEY);
    return saved === 'F' ? 'F' : 'C';
  });

  const [bgScene, setBgScene] = useState<BackgroundScene>(() => {
    const saved = localStorage.getItem(STORAGE_SCENE_KEY) as BackgroundScene | null;
    return saved && SCENE_ORDER.includes(saved) ? saved : 'auto';
  });

  const [savedLocations, setSavedLocations] = useState<GeoLocation[]>(() =>
    readStoredJson<GeoLocation[]>(STORAGE_SAVED_KEY, [POPULAR_CITIES[0], POPULAR_CITIES[2]])
  );

  const [activeLocation, setActiveLocation] = useState<GeoLocation>(() =>
    readStoredJson<GeoLocation>(STORAGE_ACTIVE_KEY, POPULAR_CITIES[0])
  );

  const [weather, setWeather] = useState<WeatherBundle | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [locating, setLocating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);

  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
    );
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_UNIT_KEY, unit);
  }, [unit]);

  useEffect(() => {
    localStorage.setItem(STORAGE_SCENE_KEY, bgScene);
  }, [bgScene]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedLocations));
    } catch {
      // Ignore storage errors
    }
  }, [savedLocations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_KEY, JSON.stringify(activeLocation));
    } catch {
      // Ignore storage errors
    }
  }, [activeLocation]);

  useEffect(() => {
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const loadWeather = useCallback(async (loc: GeoLocation, isManualRefresh = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    const controller = new AbortController();
    try {
      const data = await fetchWeatherBundle(loc, controller.signal);
      setWeather(data);
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setError('Unable to load live weather. Please check your internet connection.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadWeather(activeLocation);
  }, [activeLocation, loadWeather]);

  const handleUseCurrentLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setError('Geolocation is not supported on this device/browser.');
      return;
    }

    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const loc = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
          setActiveLocation(loc);
        } finally {
          setLocating(false);
        }
      },
      (geoErr) => {
        setLocating(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setError('Location permission denied. Search and pick any city manually.');
        } else {
          setError('Could not determine GPS location. Try searching for your city.');
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }, []);

  const toggleSaveLocation = useCallback((loc: GeoLocation) => {
    setSavedLocations((prev) => {
      const exists = prev.some((item) => item.id === loc.id);
      if (exists) {
        return prev.filter((item) => item.id !== loc.id);
      }
      return [loc, ...prev];
    });
  }, []);

  const isActiveSaved = useMemo(
    () => savedLocations.some((s) => s.id === activeLocation.id),
    [savedLocations, activeLocation.id]
  );

  const weatherMeta = weather ? getWeatherMeta(weather.current.weatherCode) : null;
  const today = weather?.daily[0];
  const localClock = weather ? formatCityLocalNow(weather.timezone) : '';

  return (
    <div className="app-shell">
      <AtmosphericBackground
        weatherCode={weather?.current.weatherCode ?? 1}
        isDay={weather?.current.isDay ?? true}
        scene={bgScene}
      />

      <div className="app-container">
        <div className="rex-top-strip">
          <RexBadge />
        </div>

        {/* Top App Bar */}
        <header className="top-bar">
          <div className="brand-group">
            <img src="/icon.svg" alt="" className="brand-logo" />
            <div>
              <div className="brand-title">SkyCast</div>
              <div className="brand-sub">Live Weather</div>
            </div>
          </div>

          <div className="top-actions">
            <InstallBanner
              deferredPrompt={deferredPrompt}
              isStandalone={isStandalone}
              onPromptHandled={() => setDeferredPrompt(null)}
            />

            <button
              type="button"
              className="unit-toggle"
              onClick={() => setUnit((u) => (u === 'C' ? 'F' : 'C'))}
              aria-label="Toggle temperature unit"
            >
              <span className={unit === 'C' ? 'unit-active' : ''}>°C</span>
              <span className="unit-sep">/</span>
              <span className={unit === 'F' ? 'unit-active' : ''}>°F</span>
            </button>

            <button
              type="button"
              className="icon-btn glass-btn"
              onClick={() =>
                setBgScene((prev) => {
                  const idx = SCENE_ORDER.indexOf(prev);
                  return SCENE_ORDER[(idx + 1) % SCENE_ORDER.length];
                })
              }
              aria-label={`Background theme: ${bgScene}`}
              title={`Background: ${bgScene} (tap to switch)`}
            >
              <ImageIcon size={18} />
            </button>

            <button
              type="button"
              className="icon-btn glass-btn"
              onClick={handleUseCurrentLocation}
              disabled={locating}
              aria-label="Use current location"
              title="Use current GPS location"
            >
              <Navigation size={18} className={locating ? 'spin' : ''} />
            </button>

            <button
              type="button"
              className="icon-btn glass-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Search city"
              title="Search & manage cities"
            >
              <Search size={18} />
            </button>
          </div>
        </header>

        {/* Saved Location Quick Switcher */}
        {savedLocations.length > 0 && (
          <nav className="saved-pills" aria-label="Saved locations">
            {savedLocations.map((loc) => (
              <button
                key={loc.id}
                type="button"
                className={`saved-pill ${loc.id === activeLocation.id ? 'saved-pill-active' : ''}`}
                onClick={() => setActiveLocation(loc)}
              >
                <MapPin size={12} />
                <span>{loc.name}</span>
              </button>
            ))}
            <button
              type="button"
              className="saved-pill saved-pill-add"
              onClick={() => setSearchOpen(true)}
            >
              + Add city
            </button>
          </nav>
        )}

        {/* Offline / Error Alerts */}
        {weather?.isCachedOffline && (
          <div className="status-banner status-offline" role="status">
            <WifiOff size={16} />
            <span>
              Offline mode — showing cached forecast from{' '}
              {new Date(weather.fetchedAt).toLocaleTimeString([], {
                hour: 'numeric',
                minute: '2-digit',
              })}
            </span>
          </div>
        )}

        {error && (
          <div className="status-banner status-error" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && !weather ? (
          <main className="loading-state" aria-busy="true">
            <div className="glass-card skeleton-hero" />
            <div className="glass-card skeleton-block" />
            <div className="glass-card skeleton-block" />
          </main>
        ) : weather ? (
          <main className="main-content">
            {/* Hero Current Weather */}
            <section className="hero-section glass-card" aria-label="Current weather">
              <div className="hero-top-row">
                <div>
                  <div className="hero-location-row">
                    <MapPin size={18} />
                    <h1 className="hero-city">{weather.location.name}</h1>
                    {weather.location.isCurrentLocation && (
                      <span className="gps-badge">GPS</span>
                    )}
                  </div>
                  <p className="hero-region">
                    {[weather.location.admin1, weather.location.country]
                      .filter(Boolean)
                      .join(', ')}
                    {localClock ? ` • ${localClock}` : ''}
                  </p>
                </div>

                <div className="hero-card-actions">
                  <button
                    type="button"
                    className={`icon-btn ${isActiveSaved ? 'star-active' : ''}`}
                    onClick={() => toggleSaveLocation(activeLocation)}
                    aria-label={isActiveSaved ? 'Unsave city' : 'Save city'}
                    title={isActiveSaved ? 'Remove from saved cities' : 'Save city'}
                  >
                    <Star size={19} fill={isActiveSaved ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => loadWeather(activeLocation, true)}
                    disabled={refreshing}
                    aria-label="Refresh weather"
                    title="Refresh forecast"
                  >
                    <RefreshCw size={18} className={refreshing ? 'spin' : ''} />
                  </button>
                </div>
              </div>

              <div className="hero-main">
                <div className="hero-temp-block">
                  <div className="hero-temp">
                    {formatTemp(weather.current.temperature, unit)}
                  </div>
                  <div className="hero-condition">{weatherMeta?.label}</div>
                  <div className="hero-hi-lo">
                    {today && (
                      <>
                        <span>H: {formatTemp(today.tempMax, unit)}</span>
                        <span>L: {formatTemp(today.tempMin, unit)}</span>
                      </>
                    )}
                    <span>Feels like {formatTemp(weather.current.apparentTemperature, unit)}</span>
                  </div>
                </div>

                <div className="hero-icon-wrap">
                  <WeatherIcon
                    code={weather.current.weatherCode}
                    isDay={weather.current.isDay}
                    size={112}
                    animated
                  />
                </div>
              </div>
            </section>

            {/* 24-Hour Forecast */}
            <HourlyForecast
              hourly={weather.hourly}
              timezone={weather.timezone}
              unit={unit}
            />

            {/* 7-Day Forecast + Detailed Metrics Layout */}
            <div className="dashboard-columns">
              <DailyForecast daily={weather.daily} unit={unit} />
              <MetricsGrid
                current={weather.current}
                today={today}
                airQuality={weather.airQuality}
                timezone={weather.timezone}
                unit={unit}
              />
            </div>

            <footer className="app-footer">
              <span>Live data via Open-Meteo • Updated {new Date(weather.fetchedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
            </footer>
          </main>
        ) : null}
      </div>

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectLocation={(loc) => setActiveLocation(loc)}
        onUseCurrentLocation={handleUseCurrentLocation}
        isLocating={locating}
        savedLocations={savedLocations}
        onToggleSaveLocation={toggleSaveLocation}
        activeLocationId={activeLocation.id}
      />
    </div>
  );
}

export default App;
