
import React, { useState } from 'react';
import { fetchSolarWindData, fetchKpIndex, fetchCMEData, fetchSolarFlareData, calculateFlareClass, calculateAuroraChance, fetchSolarWindSeries, getKpStatus, getAuroraVisibility } from './api/spaceWeather';
import { fetchEarthWeather } from './api/earthWeather';
import { fetchNextMeteorShower, fetchNextEclipse, fetchUpcomingMeteorShowers, fetchUpcomingEclipses } from './api/forecast';
import type { NormalizedRecord, EventRecord } from './types';
import { SolarCard } from './components/Wireframes/SolarCard';
import { AuroraCard } from './components/Wireframes/AuroraCard';
import { EarthWeatherCard } from './components/Wireframes/EarthWeatherCard';
import { MeteorCard } from './components/Wireframes/MeteorCard';
import { MeteorDetail } from './components/Wireframes/MeteorDetail';
import { EclipseCard } from './components/Wireframes/EclipseCard';
import { EclipseDetail } from './components/Wireframes/EclipseDetail';
import { SolarDetail } from './components/Wireframes/SolarDetail';
import { AuroraDetail } from './components/Wireframes/AuroraDetail';
import { SunDetail } from './components/Wireframes/SunDetail';
import { SunCard } from './components/Wireframes/SunCard';
import { MoonCard } from './components/Wireframes/MoonCard';
import { EarthSunDetail } from './components/Wireframes/EarthSunDetail';
import { EarthMoonDetail } from './components/Wireframes/EarthMoonDetail';
import { Splash } from './components/Wireframes/Splash';

// Helper to extract value (returns single or first found)
const getValue = (records: NormalizedRecord[], variable: string): number | null => {
  const record = records.find(r => r.variable === variable);
  return record ? Number(record.value) : null;
};

// Helper to extract string value
const getStringValue = (records: NormalizedRecord[], variable: string): string | null => {
  const record = records.find(r => r.variable === variable);
  return record ? String(record.value) : null;
};

// Helper for forecast
const getForecast = (records: NormalizedRecord[]) => {
  // Group by timestamp
  const days: Record<string, any> = {};
  records.forEach(r => {
    if (r.variable.startsWith('forecast_')) {
      if (!days[r.timestamp_utc]) days[r.timestamp_utc] = { date: r.timestamp_utc };
      if (r.variable === 'forecast_temp_max_C') days[r.timestamp_utc].maxTempC = Number(r.value);
      if (r.variable === 'forecast_temp_min_C') days[r.timestamp_utc].minTempC = Number(r.value);
      if (r.variable === 'forecast_weather_code') days[r.timestamp_utc].weatherCode = Number(r.value);
    }
  });
  return Object.values(days).sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
};

function App() {
  const [appState, setAppState] = useState<'SPLASH' | 'LOADING' | 'READY' | 'ERROR'>('SPLASH');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Added 'sun_detail' to view state
  const [view, setView] = useState<'home1' | 'home2' | 'home3' | 'meteor_detail' | 'eclipse_detail' | 'solar_detail' | 'aurora_detail' | 'sun_detail' | 'earth_sun_detail' | 'earth_moon_detail'>('home1');

  // Data State
  const [solarRecords, setSolarRecords] = useState<NormalizedRecord[]>([]);
  const [kpRecord, setKpRecord] = useState<NormalizedRecord | null>(null);
  const [cmeRecord, setCmeRecord] = useState<EventRecord | null>(null);
  const [solarWindSeries, setSolarWindSeries] = useState<{ time: string, speed: number }[]>([]);
  const [weatherRecords, setWeatherRecords] = useState<NormalizedRecord[]>([]);

  // New Home 2 State
  const [solarFlare, setSolarFlare] = useState<{ class: string, percentage: number } | null>(null);
  const [auroraChance, setAuroraChance] = useState<number>(0);

  // Forecast Data
  const [meteorRecord, setMeteorRecord] = useState<EventRecord | null>(null);
  const [upcomingMeteors, setUpcomingMeteors] = useState<EventRecord[]>([]);

  const [eclipseRecord, setEclipseRecord] = useState<EventRecord | null>(null);
  const [upcomingEclipses, setUpcomingEclipses] = useState<EventRecord[]>([]);

  // Location State
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);

  const handleLaunch = async (location: { lat: number; lon: number } | null) => {
    setAppState('LOADING');
    setUserLocation(location);

    const lat = location?.lat ?? 51.5074; // Default London
    const lon = location?.lon ?? -0.1278;

    try {
      // Fetch in parallel
      const [solar, kp, cme, weather, meteor, upcomingMetersList, eclipse, upcomingEclipsesList, flare, windSeries] = await Promise.all([
        fetchSolarWindData(),
        fetchKpIndex(),
        fetchCMEData(),
        fetchEarthWeather(lat, lon),
        fetchNextMeteorShower(),
        fetchUpcomingMeteorShowers(),
        fetchNextEclipse(),
        fetchUpcomingEclipses(),
        fetchSolarFlareData(),
        fetchSolarWindSeries()
      ]);

      setSolarRecords(solar);
      setKpRecord(kp);
      setCmeRecord(cme);
      setWeatherRecords(weather);
      setMeteorRecord(meteor);
      setUpcomingMeteors(upcomingMetersList);
      setEclipseRecord(eclipse);
      setUpcomingEclipses(upcomingEclipsesList);
      setSolarWindSeries(windSeries);

      // Process new data
      if (flare) {
        setSolarFlare(calculateFlareClass(Number(flare.value)));
      }

      const kpVal = kp ? Number(kp.value) : 0;
      setAuroraChance(calculateAuroraChance(kpVal, lat));

      setAppState('READY');

    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to acquire signal.");
      setAppState('ERROR');
    }
  };


  if (appState === 'SPLASH') {
    return (
      <div className="min-h-screen bg-black flex justify-center items-center">
        <div className="w-full max-w-[440px] h-screen max-h-[956px]">
          <Splash onLaunch={handleLaunch} />
        </div>
      </div>
    );
  }

  if (appState === 'LOADING') {
    return (
      <div className="min-h-screen bg-gray-200 flex justify-center items-center">
        <div className="w-full max-w-[440px] h-screen max-h-[956px] flex items-center justify-center bg-white text-black font-mono">
          <div className="flex flex-col items-center">
            <div className="animate-bounce text-2xl font-bold mb-2">INITIALIZING...</div>
            <div className="text-sm text-gray-500">{userLocation ? `LOCKED: ${userLocation.lat.toFixed(2)}, ${userLocation.lon.toFixed(2)} ` : 'TARGETING DEFAULT OBSERVATORY'}</div>
          </div>
        </div>
      </div>
    );
  }

  if (appState === 'ERROR') {
    return (
      <div className="min-h-screen bg-gray-200 flex justify-center items-center">
        <div className="w-full max-w-[440px] h-screen max-h-[956px] flex items-center justify-center bg-red-100 text-red-900 font-mono p-4 text-center">
          <div>
            <h1 className="text-2xl font-bold mb-2">SYSTEM ERROR</h1>
            <p>{errorMsg}</p>
            <button onClick={() => window.location.reload()} className="mt-4 border-2 border-red-900 px-4 py-2 hover:bg-red-200">
              RETRY CONNECTION
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Extract Values
  const bz = getValue(solarRecords, 'bz_nT');
  const speed = getValue(solarRecords, 'sw_speed_kms');
  const density = getValue(solarRecords, 'sw_density_pcc');
  const kp = kpRecord ? Number(kpRecord.value) : 0;

  const temp = getValue(weatherRecords, 'temp_C');
  const precip = getValue(weatherRecords, 'precip_mm');
  const wind = getValue(weatherRecords, 'wind_ms');

  return (
    <div className="min-h-screen bg-gray-200 flex justify-center items-center">
      <div className="w-full max-w-[440px] h-screen max-h-[956px] bg-white text-black font-mono flex flex-col overflow-hidden">
        {/* Header */}
        <header className="p-4 border-b-2 border-black flex justify-between items-center bg-gray-100 flex-shrink-0">
          <h1 className="font-bold tracking-tighter text-lg">UP THERE</h1>
          <div className="text-right">
            <div className="text-xs">{new Date().toLocaleTimeString()} UTC</div>
            {userLocation && <div className="text-[10px] text-gray-500">LAT: {userLocation.lat.toFixed(1)}</div>}
          </div>
        </header>

        {/* Main Content Area */}
        <main className="p-4 flex-1 overflow-y-auto">

          {view === 'home1' && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-bold mb-4">FORECAST</h2>

              {/* Updated Forecast UI */}
              <div onClick={() => setView('meteor_detail')} className="cursor-pointer transition-transform active:scale-95">
                <MeteorCard event={meteorRecord} />
              </div>

              <div onClick={() => setView('eclipse_detail')} className="cursor-pointer transition-transform active:scale-95">
                <EclipseCard event={eclipseRecord} />
              </div>

              {/* KEEP CME AS BACKUP/EXTRA */}
              {/* CME Alert Removed by Request */}
            </div>
          )}

          {view === 'meteor_detail' && meteorRecord && (
            <MeteorDetail
              nextEvent={meteorRecord}
              upcomingEvents={upcomingMeteors}
              onBack={() => setView('home1')}
            />
          )}

          {view === 'eclipse_detail' && eclipseRecord && (
            <EclipseDetail
              nextEvent={eclipseRecord}
              upcomingEvents={upcomingEclipses}
              onBack={() => setView('home1')}
            />
          )}

          {view === 'home2' && (
            <div className="animate-fade-in space-y-4">
              <h2 className="text-2xl font-bold mb-4">LIVE SPACE</h2>

              {/* Updated Live Space UI */}
              <div onClick={() => setView('solar_detail')} className="cursor-pointer transition-transform active:scale-95">
                <SolarCard
                  classLabel={solarFlare?.class || '--'}
                  percentage={solarFlare?.percentage || 0}
                />
              </div>

              <div onClick={() => setView('aurora_detail')} className="cursor-pointer transition-transform active:scale-95">
                <AuroraCard chance={auroraChance} />
              </div>
            </div>
          )}

          {view === 'solar_detail' && (
            <SolarDetail
              classLabel={solarFlare?.class || '--'}
              percentage={solarFlare?.percentage || 0}
              cmeEvent={cmeRecord}
              windSeries={solarWindSeries}
              onBack={() => setView('home2')}
            />
          )}

          {view === 'aurora_detail' && (
            <AuroraDetail
              kp={kp}
              chance={auroraChance}
              location={userLocation}
              status={getKpStatus(kp)}
              visibility={getAuroraVisibility(kp, userLocation?.lat || 51.5)}
              onBack={() => setView('home2')}
            />
          )}

          {view === 'home3' && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-bold mb-4">LIVE EARTH</h2>

              {/* Reverted to non-clickable cards for stability */}
              {/* Made Sun Card clickable for detail view */}
              <div onClick={() => setView('earth_sun_detail')} className="cursor-pointer transition-transform active:scale-95">
                <SunCard maxTempC={getValue(weatherRecords, 'temp_max_C')} />
              </div>

              <div onClick={() => setView('earth_moon_detail')} className="cursor-pointer transition-transform active:scale-95">
                <MoonCard minTempC={getValue(weatherRecords, 'temp_min_C')} />
              </div>
            </div>
          )}

          {view === 'earth_sun_detail' && (
            <EarthSunDetail
              records={weatherRecords}
              onBack={() => setView('home3')}
            />
          )}

          {view === 'earth_moon_detail' && (
            <EarthMoonDetail
              records={weatherRecords}
              onBack={() => setView('home3')}
            />
          )}

        </main>

        {/* Bottom Nav */}
        <nav className="bg-white border-t-2 border-black flex justify-around p-4 flex-shrink-0">
          <button
            onClick={() => setView('home1')}
            className={`font-bold ${view === 'home1' ? 'underline' : ''}`}
          >
            FORECAST
          </button>
          <button
            onClick={() => setView('home2')}
            className={`font-bold ${view === 'home2' ? 'underline' : ''}`}
          >
            SPACE
          </button>
          <button
            onClick={() => setView('home3')}
            className={`font-bold ${view === 'home3' ? 'underline' : ''}`}
          >
            EARTH
          </button>
        </nav>
      </div>
    </div>
  );
}

export default App;
