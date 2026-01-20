import React from 'react';
import type { EventRecord } from '../../types';

interface MeteorCardProps {
    event: EventRecord | null;
}

export const MeteorCard: React.FC<MeteorCardProps> = ({ event }) => {
    if (!event) return null;

    const date = new Date(event.start_utc);
    const dateString = date.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    // const timeString = date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

    return (
        <div className="border-2 border-black p-4 mb-4 font-mono uppercase bg-white">
            <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-black italic tracking-tighter">METEOR SHOWER</h3>
                <div className="bg-black text-white px-2 py-1 text-xs font-bold">NEXT EVENT</div>
            </div>

            <div className="mb-6">
                <div className="text-4xl font-bold leading-none mb-2">{event.name}</div>
                <div className="text-sm font-bold border-b border-black pb-2 inline-block">PEAK: {dateString}</div>
            </div>

            <div className="mt-4">
                <div className="font-bold mb-1 text-xs">BEST VISIBILITY</div>
                <div className="text-xl font-bold border-l-4 border-black pl-3 leading-tight">{event.meta?.visibility_band}</div>
            </div>
        </div>
    );
};
