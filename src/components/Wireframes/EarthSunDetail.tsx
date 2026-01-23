import React from 'react';
import type { NormalizedRecord } from '../../types';
import { ArrowLeft } from 'lucide-react';

interface EarthSunDetailProps {
    records: NormalizedRecord[];
    onBack: () => void;
}

// Helper to get value
const getValue = (records: NormalizedRecord[], variable: string, date?: string): number | null => {
    const r = records.find(r => r.variable === variable && (!date || r.timestamp_utc === date));
    return r ? Number(r.value) : null;
};

const getStringValue = (records: NormalizedRecord[], variable: string, date?: string): string | null => {
    const r = records.find(r => r.variable === variable && (!date || r.timestamp_utc === date));
    return r ? String(r.value) : null;
};

// Wind direction helper
const getWindDir = (deg: number | null): string => {
    if (deg === null) return '--';
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(deg / 45) % 8;
    return directions[index];
};

// Time helper
const formatTime = (iso: string | null): string => {
    if (!iso) return '--:--';
    const date = new Date(iso);
    if (isNaN(date.getTime())) return '--:--';
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

// Weather code helper
const getWeatherDesc = (code: number | null): string => {
    if (code === null) return 'Unknown';
    if (code === 0) return 'Sunny';
    if (code < 3) return 'Partly Cloudy';
    if (code < 50) return 'Foggy';
    if (code < 60) return 'Drizzle';
    if (code < 70) return 'Rainy';
    if (code < 80) return 'Snowy';
    return 'Stormy';
};

export const EarthSunDetail: React.FC<EarthSunDetailProps> = ({ records, onBack }) => {
    // Extract current day (assuming first in daily list or "today")
    // For simplicity, we filter "today" by current date string matching or just take first found for daily stats
    // The API returns daily forecast starting from today.

    // Group records by day for forecast
    const dailyMap: Record<string, any> = {};
    records.forEach(r => {
        if (r.variable.startsWith('forecast_') || r.variable === 'temp_max_C' || r.variable === 'temp_min_C') {
            if (!dailyMap[r.timestamp_utc]) dailyMap[r.timestamp_utc] = { date: r.timestamp_utc };
            if (r.variable === 'temp_max_C' || r.variable === 'forecast_temp_max_C') dailyMap[r.timestamp_utc].max = r.value;
            if (r.variable === 'temp_min_C' || r.variable === 'forecast_temp_min_C') dailyMap[r.timestamp_utc].min = r.value;
            if (r.variable === 'forecast_weather_code') dailyMap[r.timestamp_utc].code = r.value;
        }
    });

    // Convert to array and sort
    const forecastDays = Object.values(dailyMap)
        .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, 5); // Show upcoming days

    // LIVE / TODAY Data
    const temp = getValue(records, 'temp_C');
    const sunrise = getStringValue(records, 'sunrise');
    const sunset = getStringValue(records, 'sunset');
    const precip = getValue(records, 'precip_mm');
    const windSpeed = getValue(records, 'wind_ms');
    const windGusts = getValue(records, 'wind_gusts_ms');
    const windDir = getValue(records, 'wind_direction_deg');
    const uvIndex = getValue(records, 'uv_index_max');

    // UV Risk Level
    let uvLevel = 'LOW';
    if (uvIndex !== null) {
        if (uvIndex > 2) uvLevel = 'MED';
        if (uvIndex > 5) uvLevel = 'HIGH';
        if (uvIndex > 7) uvLevel = 'V.HIGH';
    }

    return (
        <div className="animate-fade-in font-mono pb-20">
            {/* Header */}
            <div className="flex items-center mb-6">
                <button onClick={onBack} className="mr-4 hover:bg-gray-200 p-1 rounded">
                    <ArrowLeft size={24} />
                </button>
                <h2 className="text-2xl font-bold">SUN TRACKER</h2>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* 1. Sunrise/Sunset */}
                <div className="col-span-2 border-2 border-black p-4 bg-yellow-50">
                    <h3 className="text-sm font-bold border-b-2 border-black mb-2 uppercase">Daylight</h3>
                    <div className="flex justify-between items-center px-4 py-2">
                        <div className="text-center">
                            <div className="text-xs text-gray-500">SUNRISE</div>
                            <div className="text-2xl font-bold">{formatTime(sunrise)}</div>
                        </div>
                        <div className="text-xl">☀️</div>
                        <div className="text-center">
                            <div className="text-xs text-gray-500">SUNSET</div>
                            <div className="text-2xl font-bold">{formatTime(sunset)}</div>
                        </div>
                    </div>
                </div>

                {/* 2. Current Temp */}
                <div className="border-2 border-black p-4 flex flex-col items-center justify-center">
                    <div className="text-xs font-bold mb-1">TEMP</div>
                    <div className="text-4xl font-bold">{temp !== null ? Math.round(temp * 9 / 5 + 32) : '--'}°F</div>
                    <div className="text-[10px] text-gray-500">CURRENT</div>
                </div>

                {/* 3. Wind */}
                <div className="border-2 border-black p-4">
                    <div className="text-xs font-bold border-b border-black mb-1">WIND</div>
                    <div className="grid grid-cols-2 gap-1 text-sm">
                        <span>SPD:</span> <span className="font-bold">{windSpeed ?? '--'} m/s</span>
                        <span>GST:</span> <span className="font-bold">{windGusts ?? '--'} m/s</span>
                        <span>DIR:</span> <span className="font-bold">{getWindDir(windDir)}</span>
                    </div>
                </div>

                {/* 4. Rain */}
                <div className="border-2 border-black p-4 flex flex-col items-center justify-center">
                    <div className="text-xs font-bold mb-1">RAIN</div>
                    <div className="text-3xl font-bold">{precip ?? 0}</div>
                    <div className="text-[10px]">MM (LIVE)</div>
                </div>

                {/* 5. UV Index */}
                <div className="border-2 border-black p-4 flex flex-col items-center justify-center bg-black text-white">
                    <div className="text-xs font-bold mb-1 text-white">UV INDEX</div>
                    <div className="text-3xl font-bold">{uvIndex ?? '--'}</div>
                    <div className={`text-xs font-bold px-2 py-0.5 mt-1 bg-white text-black`}>{uvLevel}</div>
                </div>

                {/* 6. Forecast List */}
                <div className="col-span-2 border-2 border-black p-4">
                    <h3 className="text-sm font-bold border-b-2 border-black mb-2 uppercase">5-Day Outlook</h3>
                    <div className="space-y-2">
                        {forecastDays.map((day: any) => {
                            const dateObj = new Date(day.date);
                            // Safety check
                            if (isNaN(dateObj.getTime())) return null;

                            const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
                            const maxF = day.max ? Math.round(day.max * 9 / 5 + 32) : '-';
                            const minF = day.min ? Math.round(day.min * 9 / 5 + 32) : '-';
                            return (
                                <div key={day.date} className="flex justify-between items-center text-sm border-b border-gray-200 last:border-0 pb-1">
                                    <div className="font-bold w-12">{dayName}</div>
                                    <div className="flex-1 text-center text-xs text-gray-600 truncate px-2">{getWeatherDesc(day.code)}</div>
                                    <div className="font-mono text-xs">
                                        <span className="text-red-600 font-bold">{maxF}°</span> / <span className="text-blue-600">{minF}°</span>
                                    </div>
                                </div>
                            );
                        })}
                        {forecastDays.length === 0 && <div className="text-center text-gray-500 py-4">No Forecast Data</div>}
                    </div>
                </div>
            </div>
        </div>
    );
};
