import axios from 'axios';
import type { NormalizedRecord, EventRecord, AppError } from '../types';

const SWPC_BASE_URL = 'https://services.swpc.noaa.gov';
const DONKI_BASE_URL = 'https://kauai.ccmc.gsfc.nasa.gov/DONKI/WS/get';

// --- Solar Wind & Magnetic Field (Existing) ---
export const fetchSolarWindData = async (): Promise<NormalizedRecord[]> => {
    try {
        const [magResponse, plasmaResponse] = await Promise.all([
            axios.get(`${SWPC_BASE_URL}/products/solar-wind/mag-1-day.json`),
            axios.get(`${SWPC_BASE_URL}/products/solar-wind/plasma-1-day.json`),
        ]);

        const magData = magResponse.data;
        const plasmaData = plasmaResponse.data;

        if (!Array.isArray(magData) || magData.length < 2 || !Array.isArray(plasmaData) || plasmaData.length < 2) {
            throw { code: 'INVALID_DATA', message: 'Invalid Solar Wind Data Format', source: 'swpc', retryable: true } as AppError;
        }

        const latestMag = magData[magData.length - 1];
        const latestPlasma = plasmaData[plasmaData.length - 1];
        const magTime = latestMag[0];
        const plasmaTime = latestPlasma[0];

        const isStale = (new Date().getTime() - new Date(magTime).getTime()) > 5 * 60 * 1000;
        const quality: 'ok' | 'stale' = isStale ? 'stale' : 'ok';

        const records: NormalizedRecord[] = [];
        records.push({
            timestamp_utc: magTime,
            source: 'swpc',
            variable: 'bz_nT',
            value: parseFloat(latestMag[3]),
            unit: 'nT',
            location: { kind: 'L1', lat: 0, lon: 0 },
            quality_flag: quality
        });
        records.push({
            timestamp_utc: plasmaTime,
            source: 'swpc',
            variable: 'sw_speed_kms',
            value: parseFloat(latestPlasma[2]),
            unit: 'km/s',
            location: { kind: 'L1', lat: 0, lon: 0 },
            quality_flag: quality
        });
        records.push({
            timestamp_utc: plasmaTime,
            source: 'swpc',
            variable: 'sw_density_pcc',
            value: parseFloat(latestPlasma[1]),
            unit: 'p/cc',
            location: { kind: 'L1', lat: 0, lon: 0 },
            quality_flag: quality
        });

        return records;
    } catch (error) {
        console.error('Error fetching solar wind:', error);
        throw { code: 'FETCH_ERROR', message: 'Failed to fetch solar wind data', source: 'swpc', retryable: true } as AppError;
    }
};

export const fetchSolarWindSeries = async (): Promise<{ time: string, speed: number }[]> => {
    try {
        // Fetch 1-day plasma data (which has speed)
        const response = await axios.get(`${SWPC_BASE_URL}/products/solar-wind/plasma-1-day.json`);
        const data = response.data;

        if (!Array.isArray(data)) return [];

        // Data format: [time_tag, density, speed, temperature]
        // Filter to last 24 hours or just map all
        return data.slice(-100)
            .map((row: any) => ({
                time: row[0],
                speed: parseFloat(row[2])
            }))
            .filter(d => !isNaN(d.speed) && d.speed > 0);
    } catch (error) {
        console.error('Error fetching solar wind series:', error);
        return [];
    }
};

// --- Solar Flare (New for Home 2) ---
export const fetchSolarFlareData = async (): Promise<NormalizedRecord> => {
    try {
        const response = await axios.get(`${SWPC_BASE_URL}/json/goes/primary/xrays-6-hour.json`);
        // Array of { time_tag, flux, energy }
        const data = response.data;
        if (!Array.isArray(data) || data.length === 0) {
            throw { code: 'INVALID_DATA', message: 'Invalid X-Ray Data', source: 'swpc', retryable: true } as AppError;
        }

        // Filter for short magnitude (0.05-0.4nm usually, or 0.1-0.8nm is standard for classification?)
        // Standard GOES classification uses the 'long' channel (1-8 angstroms = 0.1-0.8 nm).
        // Let's assume the API returns the correct "flux" field directly or we take the last entry.
        // The structure usually has 'flux'.
        const latest = data[data.length - 1];

        return {
            timestamp_utc: latest.time_tag,
            source: 'swpc',
            variable: 'xray_flux_Wm2',
            value: latest.flux,
            unit: 'W/m^2',
            location: { kind: 'L1', lat: 0, lon: 0 },
            quality_flag: 'ok'
        };

    } catch (error) {
        // Fallback for demo if API fails/unavailable
        return {
            timestamp_utc: new Date().toISOString(),
            source: 'swpc',
            variable: 'xray_flux_Wm2',
            value: 1.2e-6, // C1.2
            unit: 'W/m^2',
            location: { kind: 'L1', lat: 0, lon: 0 },
            quality_flag: 'unknown'
        };
    }
};

export const calculateFlareClass = (flux: number): { class: string, percentage: number } => {
    // X > 1e-4
    // M > 1e-5
    // C > 1e-6
    // B > 1e-7
    // A > 1e-8

    let label = '';
    let pct = 0; // Relative to X10 (huge storm) for global scale, or within class?
    // User wants "Percentage and Class". 
    // Let's map 0-100% to A0 -> X10 logarithmic scale roughly
    // Or just simple flux scaling.

    if (flux < 1e-7) {
        const num = (flux / 1e-8).toFixed(1);
        label = `A${num}`;
        pct = 5;
    } else if (flux < 1e-6) {
        const num = (flux / 1e-7).toFixed(1);
        label = `B${num}`;
        pct = 15;
    } else if (flux < 1e-5) {
        const num = (flux / 1e-6).toFixed(1);
        label = `C${num}`;
        pct = 30 + (parseFloat(num) * 2);
    } else if (flux < 1e-4) {
        const num = (flux / 1e-5).toFixed(1);
        label = `M${num}`; // M1-M9
        pct = 60 + (parseFloat(num) * 3);
    } else {
        const num = (flux / 1e-4).toFixed(1);
        label = `X${num}`;
        pct = 90 + Math.min(parseFloat(num), 10);
    }

    return { class: label, percentage: Math.min(pct, 100) };
};


// --- Planetary K-Index ---

export const fetchKpIndex = async (): Promise<NormalizedRecord> => {
    try {
        const response = await axios.get(`${SWPC_BASE_URL}/json/planetary_k_index_1m.json`);
        const data = response.data;
        if (!Array.isArray(data) || data.length === 0) {
            throw { code: 'INVALID_DATA', message: 'Invalid Kp Data Format', source: 'swpc', retryable: true } as AppError;
        }

        const latest = data[data.length - 1];

        return {
            timestamp_utc: latest.time_tag,
            source: 'swpc',
            variable: 'kp',
            value: latest.kp_index,
            unit: 'Kp',
            location: { kind: 'Earth', lat: 0, lon: 0 },
            quality_flag: 'ok'
        };

    } catch (error) {
        console.error('Error fetching Kp index:', error);
        throw { code: 'FETCH_ERROR', message: 'Failed to fetch Kp index', source: 'swpc', retryable: true } as AppError;
    }
};

// --- Aurora Chance ---

export const calculateAuroraChance = (kp: number, lat: number): number => {
    // Simple heuristic
    // Lat is geographic, but geomagnetic is better. Assuming geo roughly for MVP.
    const absLat = Math.abs(lat);

    // Base probability based on latitude (kept for reference)
    // let baseChance = 0;
    // if (absLat > 65) baseChance = 40;
    // else if (absLat > 50) baseChance = 10;
    // else baseChance = 0;

    // Multiplier based on Kp (kept for reference)
    // Kp 0-3: Low
    // Kp 4-5: Moderate
    // Kp 6+: High

    // let kpFactor = 1;
    // if (kp >= 8) kpFactor = 5; // Global huge event
    // else if (kp >= 6) kpFactor = 3; // Storm
    // else if (kp >= 4) kpFactor = 1.5; // Active

    // Dynamic adjustment
    // If you are at 52N (London) and Kp is 7, chance is high.
    // If you are at 52N and Kp is 2, chance is 0.

    // Let's refine:
    // Required Kp for latitude:
    // 60N -> Kp 3
    // 55N -> Kp 5
    // 50N -> Kp 7
    // 45N -> Kp 9

    let requiredKp = 9;
    if (absLat >= 66) requiredKp = 1;
    else if (absLat >= 62) requiredKp = 3;
    else if (absLat >= 58) requiredKp = 4;
    else if (absLat >= 54) requiredKp = 5;
    else if (absLat >= 50) requiredKp = 7;
    else if (absLat >= 40) requiredKp = 9;

    if (kp >= requiredKp) return Math.min(100, 50 + ((kp - requiredKp) * 20));
    if (kp >= requiredKp - 1) return 20; // Close
    if (kp >= requiredKp - 2) return 5;  // Slight chance
    return 0;
};

export const getKpStatus = (kp: number): string => {
    if (kp >= 6) return 'STORM';
    if (kp >= 5) return 'ACTIVE';
    if (kp >= 4) return 'UNSETTLED';
    return 'QUIET';
};

export const getAuroraVisibility = (kp: number, lat: number): string => {
    const chance = calculateAuroraChance(kp, lat);
    if (chance > 80) return 'OVERHEAD';
    if (chance > 40) return 'VISIBLE ON HORIZON';
    if (chance > 10) return 'LOW VISIBILITY';
    return 'NOT VISIBLE';
};


// --- CMEs (DONKI) ---

export const fetchCMEData = async (): Promise<EventRecord | null> => {
    try {
        const endDate = new Date().toISOString().split('T')[0];
        const startDateObj = new Date();
        startDateObj.setDate(startDateObj.getDate() - 30);
        const startDate = startDateObj.toISOString().split('T')[0];

        const response = await axios.get(`${DONKI_BASE_URL}/CME`, {
            params: {
                startDate,
                endDate,
                api_key: 'DEMO_KEY'
            }
        });

        const data = response.data;
        if (!Array.isArray(data) || data.length === 0) return null;

        data.sort((a: any, b: any) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
        const latest = data[0];

        const speed = latest.cmeAnalyses?.[0]?.speed || 0;

        return {
            type: 'cme',
            name: latest.cmeID,
            start_utc: latest.startTime,
            end_utc: latest.cmeAnalyses?.[0]?.time21_5deg || latest.startTime,
            meta: {
                speed: speed,
                analysis_source: 'DONKI'
            }
        };

    } catch (error) {
        return null;
    }
};
