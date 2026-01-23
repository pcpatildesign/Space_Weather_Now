import React from 'react';
import type { NormalizedRecord } from '../../types';
import { ArrowLeft } from 'lucide-react';

interface EarthMoonDetailProps {
    records: NormalizedRecord[];
    onBack: () => void;
}

// ---- HELPERS ----

const getValue = (records: NormalizedRecord[], variable: string): number | null => {
    if (!Array.isArray(records)) return null;
    const r = records.find(r => r.variable === variable);
    return r && r.value != null ? Number(r.value) : null;
};

const calcMoonPhase = (date: Date): number => {
    try {
        const knownNewMoon = new Date('2023-01-21T20:53:00Z').getTime();
        const now = date.getTime();
        if (isNaN(now)) return 0;
        const diffDays = (now - knownNewMoon) / 86400000;
        const cycle = diffDays / 29.53058867;
        let phase = cycle - Math.floor(cycle);
        if (phase < 0) phase += 1;
        return phase;
    } catch { return 0; }
};

const getWindDir = (deg: number | null): string => {
    if (deg === null) return '--';
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(deg / 45) % 8;
    return directions[index] || '--';
};

const getWeatherDesc = (code: number | null): string => {
    if (code === null) return 'Unknown';
    if (code === 0) return 'Sunny';
    if (code < 3) return 'Partly Cloudy';
    if (code < 48) return 'Foggy';
    if (code < 60) return 'Drizzle';
    if (code < 80) return 'Rain';
    return 'Stormy';
};

const PhaseIcon = ({ phase }: { phase: number }) => {
    const p = phase || 0;
    let icon = '🌑';
    if (p < 0.12) icon = '🌑';
    else if (p < 0.25) icon = '🌒';
    else if (p < 0.37) icon = '🌓';
    else if (p < 0.50) icon = '🌔';
    else if (p < 0.62) icon = '🌕';
    else if (p < 0.75) icon = '🌖';
    else if (p < 0.87) icon = '🌗';
    else icon = '🌘';
    return <span className="text-xl">{icon}</span>;
}

// ---- COMPONENT ----

export const EarthMoonDetail: React.FC<EarthMoonDetailProps> = ({ records = [], onBack }) => {

    // 1. Process Daily Data
    const dailyMap: Record<string, any> = {};
    if (Array.isArray(records)) {
        records.forEach(r => {
            if (!r || !r.variable) return;
            if (r.variable.startsWith('forecast_') || r.variable.includes('temp_max') || r.variable.includes('temp_min')) {
                if (!dailyMap[r.timestamp_utc]) dailyMap[r.timestamp_utc] = { date: r.timestamp_utc };
                const val = Number(r.value);
                if (r.variable.includes('temp_max')) dailyMap[r.timestamp_utc].max = val;
                if (r.variable.includes('temp_min')) dailyMap[r.timestamp_utc].min = val;
                if (r.variable.includes('weather_code')) dailyMap[r.timestamp_utc].code = val;
            }
        });
    }

    const days = Object.values(dailyMap)
        .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .map(d => ({ ...d, phase: calcMoonPhase(new Date(d.date)) }));

    const forecast = days.slice(0, 5);
    const timeline = days.slice(0, 7);

    // 2. Current Conditions
    const temp = getValue(records, 'temp_C');
    const precip = getValue(records, 'precip_mm');
    const windSpeed = getValue(records, 'wind_ms');
    const windGust = getValue(records, 'wind_gusts_ms');
    const windDir = getValue(records, 'wind_direction_deg');

    // 3. Current Phase (First in timeline or Now)
    let curPhase = 0;
    if (timeline.length > 0) curPhase = timeline[0].phase;
    else curPhase = calcMoonPhase(new Date());

    const illumination = Math.round((0.5 - Math.abs(curPhase - 0.5)) * 2 * 100);

    return (
        <div className="bg-black text-white min-h-screen font-mono pb-20">
            {/* Header */}
            <div className="flex items-center mb-6 p-4">
                <button onClick={onBack} className="mr-4 hover:bg-gray-800 p-1 rounded">
                    <ArrowLeft size={24} />
                </button>
                <h2 className="text-2xl font-bold">MOON TRACKER</h2>
            </div>

            <div className="grid grid-cols-2 gap-4 px-4">

                {/* 1. Fortnight Diagram */}
                <div className="col-span-2 border-2 border-white p-4">
                    <h3 className="text-sm font-bold border-b border-white mb-4 uppercase">Next 7 Days</h3>
                    <div className="flex justify-between items-center overflow-x-auto">
                        {timeline.length > 0 ? timeline.map((day, i) => (
                            <div key={i} className="flex flex-col items-center min-w-[30px]">
                                <PhaseIcon phase={day.phase} />
                                <div className="text-[9px] mt-1 text-gray-400">{new Date(day.date).getDate()}</div>
                            </div>
                        )) : <div className="text-xs text-gray-500">Loading...</div>}
                    </div>
                </div>

                {/* 2. Current Temp */}
                <div className="border-2 border-white p-4 flex flex-col items-center justify-center">
                    <div className="text-xs font-bold mb-1 text-gray-400">TEMP</div>
                    <div className="text-4xl font-bold">{temp !== null ? Math.round(temp * 9 / 5 + 32) : '--'}°F</div>
                    <div className="text-[10px] text-gray-500">CURRENT</div>
                </div>

                {/* 3. Wind */}
                <div className="border-2 border-white p-4 bg-gray-900">
                    <div className="text-xs font-bold border-b border-white mb-1 text-gray-400">WIND</div>
                    <div className="grid grid-cols-2 gap-1 text-sm">
                        <span>SPD:</span> <span className="font-bold">{windSpeed ?? '--'} m/s</span>
                        <span>GST:</span> <span className="font-bold">{windGust ?? '--'} m/s</span>
                        <span>DIR:</span> <span className="font-bold">{getWindDir(windDir)}</span>
                    </div>
                </div>

                {/* 4. Rain */}
                <div className="border-2 border-white p-4 flex flex-col items-center justify-center">
                    <div className="text-xs font-bold mb-1 text-gray-400">RAIN</div>
                    <div className="text-3xl font-bold">{precip ?? 0}</div>
                    <div className="text-[10px] text-gray-500">MM (LIVE)</div>
                </div>

                {/* 5. Illumination */}
                <div className="border-2 border-white p-4 flex flex-col items-center justify-center bg-gray-800">
                    <div className="text-xs font-bold mb-1 text-gray-400">ILLUMINATION</div>
                    <div className="text-3xl font-bold">{illumination}%</div>
                    <div className="text-xs text-center font-bold text-yellow-300 uppercase mt-1">LIVE</div>
                </div>

                {/* 6. Forecast List */}
                <div className="col-span-2 border-2 border-white p-4">
                    <h3 className="text-sm font-bold border-b border-white mb-2 uppercase">5-Day Outlook</h3>
                    <div className="space-y-2">
                        {forecast.map((day, i) => {
                            const dateObj = new Date(day.date);
                            // Safety check for invalid dates
                            if (isNaN(dateObj.getTime())) return null;

                            const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
                            const maxF = day.max != null ? Math.round(day.max * 9 / 5 + 32) : '-';
                            const minF = day.min != null ? Math.round(day.min * 9 / 5 + 32) : '-';
                            return (
                                <div key={i} className="flex justify-between items-center text-sm border-b border-gray-700 last:border-0 pb-1">
                                    <div className="font-bold w-12 text-yellow-100">{dayName}</div>
                                    <div className="flex-1 text-center text-xs text-gray-400 truncate px-2">{getWeatherDesc(day.code)}</div>
                                    <div className="font-mono text-xs">
                                        <span className="text-red-400 font-bold">{maxF}°</span> / <span className="text-blue-300">{minF}°</span>
                                    </div>
                                </div>
                            );
                        })}
                        {forecast.length === 0 && <div className="text-center text-gray-500 py-4">No Forecast Data</div>}
                    </div>
                </div>

            </div>
        </div>
    );
};
