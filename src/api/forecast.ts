import type { EventRecord } from '../types';

// Data from standard astronomical calendars (AMS, NASA)
// This serves as our "Live" deterministic source.

const METEOR_SHOWERS = [
    { name: 'Quadrantids', peak: '01-03', zhr: 110, visibility: 'Northern Hemisphere' },
    { name: 'Lyrids', peak: '04-22', zhr: 18, visibility: 'Global (Best N)' },
    { name: 'Eta Aquariids', peak: '05-06', zhr: 50, visibility: 'Southern Hemisphere (Best)' },
    { name: 'Delta Aquariids', peak: '07-30', zhr: 25, visibility: 'Southern Hemisphere' },
    { name: 'Perseids', peak: '08-12', zhr: 100, visibility: 'Northern Hemisphere' },
    { name: 'Orionids', peak: '10-21', zhr: 20, visibility: 'Global' },
    { name: 'Leonids', peak: '11-17', zhr: 15, visibility: 'Global' },
    { name: 'Geminids', peak: '12-14', zhr: 120, visibility: 'Global' },
    { name: 'Ursids', peak: '12-22', zhr: 10, visibility: 'Northern Hemisphere' }
];

const ECLIPSES = [
    { name: 'Total Lunar Eclipse', date: '2025-03-14T06:54:00Z', loc: 'Americas, Europe, Africa' },
    { name: 'Partial Solar Eclipse', date: '2025-03-29T10:48:00Z', loc: 'Europe, Asia, Africa' },
    { name: 'Total Lunar Eclipse', date: '2025-09-07T18:12:00Z', loc: 'Asia, Australia, Pacific' },
    { name: 'Partial Solar Eclipse', date: '2025-09-21T19:43:00Z', loc: 'Australia, Antarctica' },
    { name: 'Annular Solar Eclipse', date: '2026-02-17T12:13:00Z', loc: 'Antarctica' },
    { name: 'Total Solar Eclipse', date: '2026-08-12T17:47:00Z', loc: 'Arctic, Greenland, Iceland, Spain' }
];

export const fetchNextMeteorShower = async (): Promise<EventRecord | null> => {
    // Simulate API delay
    await new Promise(r => setTimeout(r, 100));

    const now = new Date();
    const showers = await fetchUpcomingMeteorShowers(); // Re-use the list logic
    return showers.length > 0 ? showers[0] : null;
};

export const fetchUpcomingMeteorShowers = async (): Promise<EventRecord[]> => {
    // Simulate API delay
    await new Promise(r => setTimeout(r, 100));

    const now = new Date();
    const currentYear = now.getFullYear();

    // Collect all future showers for this and next year
    let upcoming: any[] = [];

    // Check this year and next year to handle Dec -> Jan transition
    for (const year of [currentYear, currentYear + 1]) {
        for (const shower of METEOR_SHOWERS) {
            const [month, day] = shower.peak.split('-').map(Number);
            const peakDate = new Date(year, month - 1, day); // month is 0-indexed

            // Only future events
            if (peakDate.getTime() > now.getTime()) {
                upcoming.push({ ...shower, peakDate });
            }
        }
    }

    // Sort by date
    upcoming.sort((a, b) => a.peakDate.getTime() - b.peakDate.getTime());

    // Map to EventRecord
    return upcoming.map(s => ({
        type: 'meteor_peak',
        name: s.name,
        start_utc: s.peakDate.toISOString(),
        end_utc: s.peakDate.toISOString(),
        meta: {
            zhr: s.zhr,
            visibility_band: s.visibility
        }
    }));
};


export const fetchNextEclipse = async (): Promise<EventRecord | null> => {
    await new Promise(r => setTimeout(r, 100));

    const now = new Date();

    const nextEclipse = ECLIPSES.find(e => new Date(e.date).getTime() > now.getTime());

    if (!nextEclipse) return null;

    return {
        type: 'eclipse',
        name: nextEclipse.name,
        start_utc: new Date(nextEclipse.date).toISOString(),
        end_utc: new Date(nextEclipse.date).toISOString(),
        meta: {
            visibility_band: nextEclipse.loc
        }
    };
};

export const fetchUpcomingEclipses = async (): Promise<EventRecord[]> => {
    await new Promise(r => setTimeout(r, 100));

    const now = new Date();

    // Filter future eclipses
    const future = ECLIPSES.filter(e => new Date(e.date).getTime() > now.getTime());

    return future.map(e => ({
        type: 'eclipse',
        name: e.name,
        start_utc: new Date(e.date).toISOString(),
        end_utc: new Date(e.date).toISOString(),
        meta: {
            visibility_band: e.loc
        }
    }));
};
