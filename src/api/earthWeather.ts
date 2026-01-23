import axios from 'axios';
import type { NormalizedRecord } from '../types';

export const fetchEarthWeather = async (lat: number, lon: number): Promise<NormalizedRecord[]> => {
    try {
        const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
            params: {
                latitude: lat,
                longitude: lon,
                current: 'temperature_2m,precipitation,cloud_cover,wind_speed_10m,wind_gusts_10m,wind_direction_10m',
                daily: 'temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,weather_code',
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

        // --- DAILY DATA ---
        if (daily && daily.time) {
            daily.time.forEach((t: string, i: number) => {
                const isToday = i === 0;

                // Max Temp
                if (daily.temperature_2m_max?.[i] !== undefined) {
                    records.push({
                        timestamp_utc: t,
                        source: 'open-meteo',
                        variable: isToday ? 'temp_max_C' : 'forecast_temp_max_C',
                        value: daily.temperature_2m_max[i],
                        unit: 'C',
                        location: { kind: 'Earth', lat, lon },
                        quality_flag: 'ok'
                    });
                }

                // Min Temp
                if (daily.temperature_2m_min?.[i] !== undefined) {
                    records.push({
                        timestamp_utc: t,
                        source: 'open-meteo',
                        variable: isToday ? 'temp_min_C' : 'forecast_temp_min_C',
                        value: daily.temperature_2m_min[i],
                        unit: 'C',
                        location: { kind: 'Earth', lat, lon },
                        quality_flag: 'ok'
                    });
                }

                // Weather Code (Forecast)
                if (daily.weather_code?.[i] !== undefined) {
                    records.push({
                        timestamp_utc: t,
                        source: 'open-meteo',
                        variable: 'forecast_weather_code',
                        value: daily.weather_code[i],
                        unit: 'code',
                        location: { kind: 'Earth', lat, lon },
                        quality_flag: 'ok'
                    });
                }

                if (isToday) {
                    // Sunrise
                    if (daily.sunrise?.[i]) {
                        records.push({
                            timestamp_utc: t,
                            source: 'open-meteo',
                            variable: 'sunrise',
                            value: daily.sunrise[i],
                            unit: 'iso8601',
                            location: { kind: 'Earth', lat, lon },
                            quality_flag: 'ok'
                        });
                    }
                    // Sunset
                    if (daily.sunset?.[i]) {
                        records.push({
                            timestamp_utc: t,
                            source: 'open-meteo',
                            variable: 'sunset',
                            value: daily.sunset[i],
                            unit: 'iso8601',
                            location: { kind: 'Earth', lat, lon },
                            quality_flag: 'ok'
                        });
                    }
                    // UV Index Max
                    if (daily.uv_index_max?.[i] !== undefined) {
                        records.push({
                            timestamp_utc: t,
                            source: 'open-meteo',
                            variable: 'uv_index_max',
                            value: daily.uv_index_max[i],
                            unit: 'index',
                            location: { kind: 'Earth', lat, lon },
                            quality_flag: 'ok'
                        });
                    }
                }


            });
        }


        // --- CURRENT CONDITIONS ---

        // Temp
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

        // Wind Gusts
        if (current.wind_gusts_10m !== undefined) {
            records.push({
                timestamp_utc: timestamp,
                source: 'open-meteo',
                variable: 'wind_gusts_ms',
                value: current.wind_gusts_10m,
                unit: 'm/s',
                location: { kind: 'Earth', lat, lon },
                quality_flag: 'ok'
            });
        }

        // Wind Direction
        if (current.wind_direction_10m !== undefined) {
            records.push({
                timestamp_utc: timestamp,
                source: 'open-meteo',
                variable: 'wind_direction_deg',
                value: current.wind_direction_10m,
                unit: 'deg',
                location: { kind: 'Earth', lat, lon },
                quality_flag: 'ok'
            });
        }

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

        return records;

    } catch (error) {
        console.error('Error fetching earth weather:', error);
        return [];
    }
};
