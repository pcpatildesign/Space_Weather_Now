# Changelog

All notable changes to this project will be documented in this file.

## [1.1.0] - 2026-01-27 - Final UI Half Reskinned

### 🚀 Milestone: Home Screens Reskinned
Successfully reskinned Home Screen 2 (Space) and Home Screen 3 (Earth) with the final UI design assets.

### Changes
- **Home Screen 2 (Live Space)**:
  - New `SolarCard` with "Solar Class" and "Activity %" overlay.
  - New `AuroraCard` with "Aurora Probability" overlay.
  - Full-screen starfield background.
  - Removed wireframe headers.

- **Home Screen 3 (Live Earth)**:
  - New `SunCard` with "Max Temp" in Fahrenheit.
  - New `MoonCard` with "Min Temp" in Fahrenheit.
  - Center alignment refinement for Sun Card text.
  - Consistent space theme layout.

- **Assets**: Added `solar_card.png`, `aurora_card.png`, `sun_card.png`, `moon_card.png`, `bg.png`.

## [1.0.0] - 2026-01-22 - Fully Functional Wireframe

### 🎉 Milestone: Complete Functional Wireframe Release

This version represents the first fully functional wireframe of the Space Weather Now app, with all pages working, live data integrated, and iPhone 16 Pro viewport constraints applied.

### Features

#### Navigation & Layout
- **Three-tab navigation**: FORECAST, SPACE, EARTH tabs with sticky bottom navigation
- **iPhone 16 Pro viewport**: 440px max-width × 956px max-height constraints
- **Centered layout**: Phone-sized container centered on screen with gray background on sides
- **Responsive scrolling**: Content scrolls within the phone container

#### FORECAST Tab (Home 1)
- **Meteor Shower Card**: Shows next upcoming meteor shower with peak date, ZHR, and visibility
- **Eclipse Card**: Shows next upcoming eclipse with date, type, and visibility region
- **Meteor Detail Page**: Full list of upcoming meteor showers with dates and locations
- **Eclipse Detail Page**: Full list of upcoming eclipses with dates and visibility regions

#### SPACE Tab (Home 2)
- **Solar Activity Card**: Live solar flare class (e.g., C1.9) with percentage indicator
- **Aurora Activity Card**: Aurora viewing chance based on Kp index and user latitude
- **Solar Detail Page**: Flare class, CME speed chart, 24h solar wind speed series
- **Aurora Detail Page**: Kp index, viewing status, visibility information

#### EARTH Tab (Home 3)
- **Sun Card**: Today's maximum temperature with live indicator
- **Moon Card**: Today's minimum temperature with live indicator
- **Sun Detail Page**: Current temp, sunrise/sunset, wind, rain, UV index, 5-day forecast
- **Moon Detail Page**: Moon phases for 7 days, illumination %, weather data, 5-day forecast

### Live Data Sources
- **NOAA SWPC**: Solar wind (magnetic/plasma), X-ray flux, Kp index
- **NASA DONKI**: Coronal Mass Ejection (CME) data
- **Open-Meteo**: Current weather, daily forecasts, sunrise/sunset, UV index
- **Astronomical Calendars**: Meteor showers (AMS), Eclipses (NASA)

### Technical Implementation
- React + TypeScript + Vite
- Tailwind CSS v4 for styling
- Axios for API requests
- Monospace font (font-mono) for retro-futuristic aesthetic
- All data normalized to `NormalizedRecord` and `EventRecord` types

### Component Files
- `App.tsx` - Main app with routing and state management
- `Splash.tsx` - Launch screen with geolocation
- `SolarCard.tsx`, `SolarDetail.tsx` - Solar flare components
- `AuroraCard.tsx`, `AuroraDetail.tsx` - Aurora components
- `MeteorCard.tsx`, `MeteorDetail.tsx` - Meteor shower components
- `EclipseCard.tsx`, `EclipseDetail.tsx` - Eclipse components
- `SunCard.tsx`, `EarthSunDetail.tsx` - Sun/Day weather components
- `MoonCard.tsx`, `EarthMoonDetail.tsx` - Moon/Night weather components

### API Files
- `api/spaceWeather.ts` - NOAA SWPC & NASA DONKI integration
- `api/earthWeather.ts` - Open-Meteo weather integration
- `api/forecast.ts` - Astronomical event calendars

---

## [Unreleased]

