# SkyCast Weather

Real-time, installable weather app for **Web**, **Android PWA**, and **Native Android (Capacitor)**.

## Features
- **Real Live Data**: Powered by [Open-Meteo](https://open-meteo.com/) (current conditions, 24-hour hourly forecast with temperature trend curve, 7-day daily forecast, and US Air Quality Index + PM2.5 / PM10 / O₃). No API key required.
- **City Search & GPS**: Worldwide city search + one-tap GPS location detection with reverse geocoding and saved favorite cities.
- **Dynamic Atmospheric UI**: Adaptive sky gradients, custom animated SVG weather icons, °C / °F toggle, and expandable daily forecast details.
- **Offline Support**: Service Worker caches the app shell and `localStorage` caches your latest fetched forecast.
- **Installable on Android**:
  - **PWA**: Install directly from Chrome on Android ("Install app" / "Add to Home screen").
  - **Native Android (Capacitor)**: Configured with `@capacitor/android` (`com.skycast.weather`) to open and build an APK in Android Studio.

## Commands

```bash
# Run development server (accessible on your phone over local Wi-Fi too)
npm run dev

# Build production bundle
npm run build

# Preview production build
npm run preview

# Sync web build into native Android project
npm run cap:sync

# Open native Android project in Android Studio
npm run cap:open
```
