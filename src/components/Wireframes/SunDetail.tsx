// Detail View based on sun (1).png
import React from 'react';

interface ForecastDay {
    date: string;       // YYYY-MM-DD
    weatherCode: number;
    minTempC: number;
    maxTempC: number;
}

interface SunDetailProps {
    currentTempC: number;
    sunrise: string | null; // ISO
    sunset: string | null;  // ISO
    windSpeed: number; // m/s
    windGusts: number; // m/s
    windDirection: number; // deg
    precip: number; // mm
    uvIndex: number; // max for day
    forecast: ForecastDay[];
    onBack: () => void;
}

const getWeatherLabel = (code: number): string => {
    // Open-Meteo WMO Codes
    if (code === 0) return 'SUNNY';
    if (code >= 1 && code <= 3) return 'CLOUDY';
    if (code >= 45 && code <= 48) return 'FOG';
    if (code >= 51 && code <= 67) return 'RAINY';
    if (code >= 71 && code <= 77) return 'SNOWY';
    if (code >= 80 && code <= 82) return 'SHOWER';
    if (code >= 95) return 'STORM';
    return 'UNKNOWN';
};

const getUVLabel = (uv: number): string => {
    if (uv <= 2) return 'LOW';
    if (uv <= 5) return 'MED';
    if (uv <= 7) return 'HIGH';
    if (uv <= 10) return 'V. HIGH';
    return 'EXTREME';
};

const formatTime = (isoString: string | null): string => {
    if (!isoString) return '--:--';
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const SunDetail: React.FC<SunDetailProps> = ({
    currentTempC, sunrise, sunset, windSpeed, windGusts, windDirection, precip, uvIndex, forecast, onBack
}) => {

    const currentTempF = Math.round((currentTempC * 9 / 5) + 32);

    return (
        <div className="bg-white text-black min-h-full font-mono animate-slide-in">
            {/* Header / Nav */}
            <div className="flex items-center p-4 border-b-2 border-black sticky top-0 bg-white z-10">
                <button onClick={onBack} className="mr-4 font-bold text-xl hover:bg-gray-100 p-1">
                    ←
                </button>
                <h1 className="text-xl font-black italic tracking-tighter uppercase">SUN</h1>
            </div>

            <div className="p-4 space-y-6">

                {/* 1. Sunrise / Sunset */}
                <div className="border-2 border-black p-4">
                    <div className="flex justify-between items-start mb-4">
                        <div className="font-bold text-lg">SUNRISE & SUNSET</div>
                        <div className="bg-black text-white px-2 py-1 text-xs font-bold">TODAY</div>
                    </div>
                    <div className="flex justify-between text-center">
                        <div className="flex flex-col items-center">
                            <div className="text-3xl font-bold mb-1">☀↑</div>
                            <div className="text-xl font-bold">{formatTime(sunrise)}</div>
                        </div>
                        <div className="flex flex-col items-center">
                            <div className="text-3xl font-bold mb-1">☀↓</div>
                            <div className="text-xl font-bold">{formatTime(sunset)}</div>
                        </div>
                    </div>
                </div>

                {/* 2. Temperature (Current) */}
                <div className="border-2 border-black p-4 text-center">
                    <div className="text-6xl font-bold mb-2">{currentTempF}°F</div>
                    <div className="text-sm font-bold text-gray-500 uppercase">Current Temperature</div>
                </div>

                {/* 3. Wind */}
                <div className="border-2 border-black p-4">
                    <div className="font-bold text-lg mb-4">WIND</div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                        <div>
                            <div className="text-xs text-gray-500 font-bold">SPEED</div>
                            <div className="text-xl font-bold">{(windSpeed * 3.6).toFixed(1)}</div>
                            <div className="text-[10px] font-bold">km/h</div>
                        </div>
                        <div>
                            <div className="text-xs text-gray-500 font-bold">GUSTS</div>
                            <div className="text-xl font-bold">{(windGusts * 3.6).toFixed(1)}</div>
                            <div className="text-[10px] font-bold">km/h</div>
                        </div>
                        <div>
                            <div className="text-xs text-gray-500 font-bold">DIR</div>
                            <div className="text-xl font-bold">{windDirection}°</div>
                        </div>
                    </div>
                </div>

                {/* 4. Rain */}
                <div className="border-2 border-black p-4 flex justify-between items-center">
                    <div>
                        <div className="font-bold text-lg mb-1">RAIN</div>
                        <div className="text-xs font-bold text-gray-500">PRECIPITATION</div>
                    </div>
                    <div className="text-3xl font-bold">{precip} mm</div>
                </div>

                {/* 5. UV Index */}
                <div className="border-2 border-black p-4 flex justify-between items-center">
                    <div>
                        <div className="font-bold text-lg mb-1">UV INDEX</div>
                    </div>
                    <div className="text-right">
                        <div className="text-3xl font-bold">{uvIndex.toFixed(1)}</div>
                        <div className="text-xs font-bold text-gray-500 bg-gray-200 px-2 py-0.5 rounded inline-block mt-1">
                            {getUVLabel(uvIndex)}
                        </div>
                    </div>
                </div>

                {/* 6. Forecast (Next Days) */}
                <div className="border-2 border-black p-4">
                    <div className="font-bold text-lg mb-4">FORECAST</div>
                    <div className="space-y-3">
                        {forecast.slice(1, 4).map((day, i) => (
                            <div key={i} className="flex justify-between items-center border-b border-gray-200 pb-2 last:border-0 last:pb-0">
                                <div className="font-bold w-12">
                                    {new Date(day.date).toLocaleDateString(undefined, { weekday: 'short' }).toUpperCase()}
                                </div>
                                <div className="text-sm font-bold bg-gray-100 px-2 py-1 rounded w-24 text-center">
                                    {getWeatherLabel(day.weatherCode)}
                                </div>
                                <div className="font-bold text-right w-24">
                                    {Math.round((day.minTempC * 9 / 5) + 32)}° - {Math.round((day.maxTempC * 9 / 5) + 32)}°F
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
};
