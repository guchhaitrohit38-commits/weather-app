import type {
  AirQuality,
  DailyPoint,
  GeoLocation,
  HourlyPoint,
  WeatherBundle,
} from '../types/weather';

const CACHE_PREFIX = 'skycast_weather_cache_v1_';

function cacheKey(lat: number, lon: number): string {
  return `${CACHE_PREFIX}${lat.toFixed(2)}_${lon.toFixed(2)}`;
}

export function saveCachedWeather(bundle: WeatherBundle): void {
  try {
    localStorage.setItem(cacheKey(bundle.location.latitude, bundle.location.longitude), JSON.stringify(bundle));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadCachedWeather(lat: number, lon: number): WeatherBundle | null {
  try {
    const raw = localStorage.getItem(cacheKey(lat, lon));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WeatherBundle;
    return { ...parsed, isCachedOffline: true };
  } catch {
    return null;
  }
}

interface OpenMeteoGeoResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
}

export async function searchCities(query: string, signal?: AbortSignal): Promise<GeoLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', trimmed);
  url.searchParams.set('count', '8');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const res = await fetch(url.toString(), { signal });
  if (!res.ok) {
    throw new Error(`City search failed (${res.status})`);
  }
  const data = (await res.json()) as { results?: OpenMeteoGeoResult[] };
  return (data.results ?? []).map((item) => ({
    id: `${item.latitude.toFixed(3)},${item.longitude.toFixed(3)}`,
    name: item.name,
    admin1: item.admin1,
    country: item.country,
    countryCode: item.country_code,
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone,
  }));
}

export async function reverseGeocode(lat: number, lon: number): Promise<GeoLocation> {
  const fallback: GeoLocation = {
    id: `gps_${lat.toFixed(3)},${lon.toFixed(3)}`,
    name: 'Current Location',
    country: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
    latitude: lat,
    longitude: lon,
    isCurrentLocation: true,
  };

  try {
    const url = new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');
    url.searchParams.set('latitude', String(lat));
    url.searchParams.set('longitude', String(lon));
    url.searchParams.set('localityLanguage', 'en');

    const res = await fetch(url.toString());
    if (!res.ok) return fallback;
    const data = (await res.json()) as {
      city?: string;
      locality?: string;
      principalSubdivision?: string;
      countryName?: string;
      countryCode?: string;
    };

    const name = data.city || data.locality || data.principalSubdivision || 'Current Location';
    return {
      id: `gps_${lat.toFixed(3)},${lon.toFixed(3)}`,
      name,
      admin1: data.principalSubdivision !== name ? data.principalSubdivision : undefined,
      country: data.countryName,
      countryCode: data.countryCode,
      latitude: lat,
      longitude: lon,
      isCurrentLocation: true,
    };
  } catch {
    return fallback;
  }
}

interface ForecastResponse {
  timezone: string;
  utc_offset_seconds: number;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    cloud_cover: number;
    pressure_msl: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    wind_gusts_10m: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    relative_humidity_2m: number[];
    dew_point_2m: number[];
    apparent_temperature: number[];
    precipitation_probability: number[];
    precipitation: number[];
    weather_code: number[];
    visibility: number[];
    wind_speed_10m: number[];
    uv_index: number[];
    is_day: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise: string[];
    sunset: string[];
    uv_index_max: number[];
    precipitation_sum: number[];
    precipitation_probability_max: number[];
    wind_speed_10m_max: number[];
  };
}

interface AirQualityResponse {
  current?: {
    us_aqi?: number | null;
    european_aqi?: number | null;
    pm10?: number | null;
    pm2_5?: number | null;
    ozone?: number | null;
    nitrogen_dioxide?: number | null;
  };
}

export async function fetchWeatherBundle(
  location: GeoLocation,
  signal?: AbortSignal
): Promise<WeatherBundle> {
  const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast');
  forecastUrl.searchParams.set('latitude', String(location.latitude));
  forecastUrl.searchParams.set('longitude', String(location.longitude));
  forecastUrl.searchParams.set(
    'current',
    [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(',')
  );
  forecastUrl.searchParams.set(
    'hourly',
    [
      'temperature_2m',
      'relative_humidity_2m',
      'dew_point_2m',
      'apparent_temperature',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'visibility',
      'wind_speed_10m',
      'uv_index',
      'is_day',
    ].join(',')
  );
  forecastUrl.searchParams.set(
    'daily',
    [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
    ].join(',')
  );
  forecastUrl.searchParams.set('timezone', 'auto');
  forecastUrl.searchParams.set('forecast_days', '7');

  const aqiUrl = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
  aqiUrl.searchParams.set('latitude', String(location.latitude));
  aqiUrl.searchParams.set('longitude', String(location.longitude));
  aqiUrl.searchParams.set(
    'current',
    ['us_aqi', 'european_aqi', 'pm10', 'pm2_5', 'ozone', 'nitrogen_dioxide'].join(',')
  );
  aqiUrl.searchParams.set('timezone', 'auto');

  try {
    const [forecastRes, aqiRes] = await Promise.all([
      fetch(forecastUrl.toString(), { signal }),
      fetch(aqiUrl.toString(), { signal }).catch(() => null),
    ]);

    if (!forecastRes.ok) {
      throw new Error(`Weather API error (${forecastRes.status})`);
    }

    const forecast = (await forecastRes.json()) as ForecastResponse;

    let airQuality: AirQuality = {
      usAqi: null,
      europeanAqi: null,
      pm25: null,
      pm10: null,
      ozone: null,
      no2: null,
    };

    if (aqiRes && aqiRes.ok) {
      const aqiData = (await aqiRes.json()) as AirQualityResponse;
      if (aqiData.current) {
        airQuality = {
          usAqi: aqiData.current.us_aqi ?? null,
          europeanAqi: aqiData.current.european_aqi ?? null,
          pm25: aqiData.current.pm2_5 ?? null,
          pm10: aqiData.current.pm10 ?? null,
          ozone: aqiData.current.ozone ?? null,
          no2: aqiData.current.nitrogen_dioxide ?? null,
        };
      }
    }

    const hourly: HourlyPoint[] = forecast.hourly.time.map((time, idx) => ({
      time,
      temperature: forecast.hourly.temperature_2m[idx] ?? 0,
      apparentTemperature: forecast.hourly.apparent_temperature[idx] ?? 0,
      humidity: forecast.hourly.relative_humidity_2m[idx] ?? 0,
      dewPoint: forecast.hourly.dew_point_2m[idx] ?? 0,
      precipitationProbability: forecast.hourly.precipitation_probability[idx] ?? 0,
      precipitation: forecast.hourly.precipitation[idx] ?? 0,
      weatherCode: forecast.hourly.weather_code[idx] ?? 0,
      visibility: forecast.hourly.visibility[idx] ?? 10000,
      windSpeed: forecast.hourly.wind_speed_10m[idx] ?? 0,
      uvIndex: forecast.hourly.uv_index[idx] ?? 0,
      isDay: Boolean(forecast.hourly.is_day[idx]),
    }));

    const daily: DailyPoint[] = forecast.daily.time.map((date, idx) => ({
      date,
      weatherCode: forecast.daily.weather_code[idx] ?? 0,
      tempMax: forecast.daily.temperature_2m_max[idx] ?? 0,
      tempMin: forecast.daily.temperature_2m_min[idx] ?? 0,
      sunrise: forecast.daily.sunrise[idx] ?? `${date}T06:00`,
      sunset: forecast.daily.sunset[idx] ?? `${date}T18:00`,
      uvIndexMax: forecast.daily.uv_index_max[idx] ?? 0,
      precipitationSum: forecast.daily.precipitation_sum[idx] ?? 0,
      precipitationProbabilityMax: forecast.daily.precipitation_probability_max[idx] ?? 0,
      windSpeedMax: forecast.daily.wind_speed_10m_max[idx] ?? 0,
    }));

    // Match current hour in hourly series for visibility, dew point, and UV index
    const currentHourPrefix = forecast.current.time.slice(0, 13);
    const currentHourMatch =
      hourly.find((h) => h.time.startsWith(currentHourPrefix)) ?? hourly[0];

    const bundle: WeatherBundle = {
      location: {
        ...location,
        timezone: forecast.timezone,
      },
      timezone: forecast.timezone,
      utcOffsetSeconds: forecast.utc_offset_seconds,
      fetchedAt: Date.now(),
      current: {
        time: forecast.current.time,
        temperature: forecast.current.temperature_2m,
        apparentTemperature: forecast.current.apparent_temperature,
        humidity: forecast.current.relative_humidity_2m,
        isDay: Boolean(forecast.current.is_day),
        precipitation: forecast.current.precipitation,
        weatherCode: forecast.current.weather_code,
        cloudCover: forecast.current.cloud_cover,
        pressure: forecast.current.pressure_msl,
        windSpeed: forecast.current.wind_speed_10m,
        windDirection: forecast.current.wind_direction_10m,
        windGusts: forecast.current.wind_gusts_10m,
        visibility: currentHourMatch?.visibility,
        dewPoint: currentHourMatch?.dewPoint,
        uvIndex: currentHourMatch?.uvIndex,
      },
      hourly,
      daily,
      airQuality,
      isCachedOffline: false,
    };

    saveCachedWeather(bundle);
    return bundle;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    const cached = loadCachedWeather(location.latitude, location.longitude);
    if (cached) {
      return cached;
    }
    throw err;
  }
}

export const POPULAR_CITIES: GeoLocation[] = [
  {
    id: '28.614,77.209',
    name: 'New Delhi',
    admin1: 'Delhi',
    country: 'India',
    countryCode: 'IN',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
  },
  {
    id: '40.713,-74.006',
    name: 'New York',
    admin1: 'New York',
    country: 'United States',
    countryCode: 'US',
    latitude: 40.7128,
    longitude: -74.006,
    timezone: 'America/New_York',
  },
  {
    id: '51.507,-0.128',
    name: 'London',
    admin1: 'England',
    country: 'United Kingdom',
    countryCode: 'GB',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
  },
  {
    id: '35.689,139.692',
    name: 'Tokyo',
    admin1: 'Tokyo',
    country: 'Japan',
    countryCode: 'JP',
    latitude: 35.6895,
    longitude: 139.6917,
    timezone: 'Asia/Tokyo',
  },
  {
    id: '19.076,72.878',
    name: 'Mumbai',
    admin1: 'Maharashtra',
    country: 'India',
    countryCode: 'IN',
    latitude: 19.076,
    longitude: 72.8777,
    timezone: 'Asia/Kolkata',
  },
];
