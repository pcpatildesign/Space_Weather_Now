export type Source = 'swpc' | 'donki' | 'usno' | 'gmn' | 'open-meteo';
export type Variable = 'kp' | 'bz_nT' | 'sw_speed_kms' | 'sw_density_pcc' | 'xray_flux_Wm2' | 'cme_speed_kms' | 'cme_eta_utc' | 'temp_C' | 'temp_max_C' | 'temp_min_C' | 'precip_mm' | 'precip_prob' | 'wind_ms' | 'clouds_pct' | 'uv_index' | 'aqi' | 'visibility_m' | 'moon_phase_pct' | 'sunrise' | 'sunset' | 'wind_gusts_ms' | 'wind_direction_deg' | 'forecast_weather_code' | 'forecast_temp_max_C' | 'forecast_temp_min_C' | 'uv_index_max' | 'daily_moon_phase';
export type QualityFlag = 'ok' | 'stale' | 'partial' | 'unknown';
export type LocationKind = 'L1' | 'Earth';

export interface NormalizedRecord {
    timestamp_utc: string;
    source: Source;
    variable: Variable;
    value: number | string;
    unit: string;
    location: {
        kind: LocationKind;
        lat: number;
        lon: number;
    };
    quality_flag: QualityFlag;
}

export type EventType = 'meteor_peak' | 'eclipse' | 'flare' | 'cme';

export interface EventRecord {
    type: EventType;
    name: string;
    start_utc: string;
    end_utc: string;
    meta: {
        zhr?: number;
        visibility_band?: string;
        eclipse_kind?: string;
        max_obscuration_pct?: number;
        city_list?: string[];
        speed?: number;
        width?: number;
        analysis_source?: string;
    };
}

export interface AppError {
    code: string;
    message: string;
    source?: Source;
    retryable: boolean;
}
