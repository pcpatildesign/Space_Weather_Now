import React from 'react';
import type { EventRecord } from '../../types';

interface EclipseCardProps {
    event: EventRecord | null;
}

export const EclipseCard: React.FC<EclipseCardProps> = ({ event }) => {
    if (!event) return null;

    const date = new Date(event.start_utc);
    const dateString = date.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <div className="border-2 border-black p-4 mb-4 font-mono uppercase bg-black text-white">
            <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-black italic tracking-tighter text-white">ECLIPSE</h3>
                <div className="bg-white text-black px-2 py-1 text-xs font-bold">NEXT EVENT</div>
            </div>

            <div className="mb-6">
                <div className="text-3xl font-bold leading-none mb-2">{event.name}</div>
                <div className="text-sm font-bold border-b border-white pb-2 inline-block">DATE: {dateString}</div>
            </div>

            <div>
                <div className="font-bold mb-1 text-xs">VISIBILITY REGION</div>
                <div className="text-lg leading-tight border-l-4 border-white pl-3">{event.meta?.visibility_band}</div>
            </div>
        </div>
    );
};
