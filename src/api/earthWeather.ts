import axios from 'axios';
import type { NormalizedRecord } from '../types';

export const fetchEarthWeather = async (lat: number, lon: number): Promise<NormalizedRecord[]> => {
    try {
        // current_weather=true is simpler for "now", but specific req asks for hourly/daily
        const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
            params: {
                latitude: lat,
                longitude: lon,
                current: 'temperature_2m,precipitation,cloud_cover,wind_speed_10m',
                daily: 'temperature_2m_max,temperature_2m_min',
                timezone: 'auto'
            }
        });

        const data = response.data;
        if (!data || !data.current) {
            console.warn('Open-Meteo returned invalid data structure');
            return [];
        }
        const current = data.current;
        const daily = data.daily || {};

        const records: NormalizedRecord[] = [];
        const timestamp = current.time;

        // Daily Max Temp (Today)
        if (daily && daily.time && daily.time.length > 0 && daily.temperature_2m_max && daily.temperature_2m_max.length > 0) {
            records.push({
                timestamp_utc: daily.time[0], // Today
                source: 'open-meteo',
                variable: 'temp_max_C',
                value: daily.temperature_2m_max[0],
                unit: 'C',
                location: { kind: 'Earth', lat, lon },
                quality_flag: 'ok'
            });
        }

        // Daily Min Temp (Today)
        if (daily && daily.time && daily.time.length > 0 && daily.temperature_2m_min && daily.temperature_2m_min.length > 0) {
            records.push({
                timestamp_utc: daily.time[0],
                source: 'open-meteo',
                variable: 'temp_min_C',
                value: daily.temperature_2m_min[0],
                unit: 'C',
                location: { kind: 'Earth', lat, lon },
                quality_flag: 'ok'
            });
        }

        // Current Temperature
        records.push({
            timestamp_utc: timestamp,
            source: 'open-meteo',
            variable: 'temp_C',
            value: current.temperature_2m,
            unit: 'C',
            location: { kind: 'Earth', lat, lon },
            quality_flag: 'ok'
        });

        // Precip
        records.push({
            timestamp_utc: timestamp,
            source: 'open-meteo',
            variable: 'precip_mm',
            value: current.precipitation,
            unit: 'mm',
            location: { kind: 'Earth', lat, lon },
            quality_flag: 'ok'
        });

        // Wind Speed
        records.push({
            timestamp_utc: timestamp,
            source: 'open-meteo',
            variable: 'wind_ms',
            value: current.wind_speed_10m,
            unit: 'm/s',
            location: { kind: 'Earth', lat, lon },
            quality_flag: 'ok'
        });

        // Clouds
        records.push({
            timestamp_utc: timestamp,
            source: 'open-meteo',
            variable: 'clouds_pct',
            value: current.cloud_cover,
            unit: '%',
            location: { kind: 'Earth', lat, lon },
            quality_flag: 'ok'
        });

        // We can add logic here for "Clearest Hour" based on hourly if needed for specific cards,
        // but for now mapping the basic current conditions to NormalizedRecords.

        return records;

    } catch (error) {
        console.error('Error fetching earth weather:', error);
        // Return empty or throw depending on strictness. Let's return empty to allow partial rendering.
        return [];
    }
};
