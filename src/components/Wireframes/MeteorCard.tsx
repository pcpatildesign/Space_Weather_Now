import React from 'react';
import type { EventRecord } from '../../types';

interface MeteorCardProps {
    event: EventRecord | null;
}

export const MeteorCard: React.FC<MeteorCardProps> = ({ event }) => {
    if (!event) return null;

    const date = new Date(event.start_utc);
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();

    // Get location: prefer first city from city_list, fallback to visibility_band
    const location = event.meta?.city_list?.[0] || event.meta?.visibility_band || 'Global';

    return (
        <div
            className="relative w-full mb-4 rounded-2xl overflow-hidden"
            style={{
                boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.8)',
            }}
        >
            {/* Card Background Image */}
            <img
                src="/meteor_card.png"
                alt="Meteor Shower"
                className="w-full h-auto block"
            />

            {/* Data Text - centered in the card's built-in gray rectangle */}
            <div
                className="absolute flex flex-col items-center justify-center text-center"
                style={{
                    bottom: '3%',
                    right: '8%',
                    width: '26%',
                    height: '42%',
                }}
            >
                <div className="text-white/90 text-sm font-body">{month}</div>
                <div className="text-white text-4xl font-bold font-body leading-none my-1">{day}</div>
                <div className="text-white/90 text-xs font-body truncate w-full px-1">{location}</div>
            </div>
        </div>
    );
};
