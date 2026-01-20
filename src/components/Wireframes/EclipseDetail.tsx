// Detail View based on eclipse (1).png
import React from 'react';
import type { EventRecord } from '../../types';

interface EclipseDetailProps {
    nextEvent: EventRecord;
    upcomingEvents: EventRecord[];
    onBack: () => void;
}

export const EclipseDetail: React.FC<EclipseDetailProps> = ({ nextEvent, upcomingEvents, onBack }) => {

    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        // "Monday, April 22, 2026"
        return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    };

    const formatTime = (dateStr: string) => {
        const d = new Date(dateStr);
        // "03:00 UTC" - Mocking time
        return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });
    };

    return (
        <div className="bg-white text-black min-h-full font-mono animate-slide-in">
            {/* Header / Nav */}
            <div className="flex items-center p-4 border-b-2 border-black sticky top-0 bg-white z-10">
                <button onClick={onBack} className="mr-4 font-bold text-xl hover:bg-gray-100 p-1">
                    ←
                </button>
                <h1 className="text-xl font-black italic tracking-tighter uppercase">ECLIPSE</h1>
            </div>

            <div className="p-4">
                {/* 1. Next Forecast Card */}
                <div className="border-2 border-black p-4 mb-6 text-black">
                    <div className="flex justify-between items-start mb-4">
                        <div className="font-bold text-lg">NEXT FORECAST</div>
                        <div className="bg-black text-white px-2 py-1 text-xs font-bold">LIVE</div>
                    </div>

                    <div className="mb-4">
                        <div className="text-3xl font-bold uppercase leading-none mb-2">{nextEvent.name}</div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 text-sm">
                        <div className="border-b border-black pb-1">
                            <span className="font-bold block text-xs text-gray-500">TYPE</span>
                            <span className="font-bold text-lg uppercase">{nextEvent.name.includes('Lunar') ? 'LUNAR' : 'SOLAR'}</span>
                        </div>
                        <div className="border-b border-black pb-1">
                            <span className="font-bold block text-xs text-gray-500">DATE</span>
                            <span className="font-bold text-lg">{formatDate(nextEvent.start_utc)}</span>
                        </div>
                        <div className="border-b border-black pb-1">
                            <span className="font-bold block text-xs text-gray-500">TIME</span>
                            <span className="font-bold text-lg">{formatTime(nextEvent.start_utc)}</span>
                        </div>
                        <div className="border-b border-black pb-1">
                            <span className="font-bold block text-xs text-gray-500">LOCATION</span>
                            <span className="font-bold text-lg truncate">{nextEvent.meta?.visibility_band}</span>
                        </div>
                    </div>
                </div>

                {/* 2. Upcoming Forecasts List */}
                <div className="border-2 border-black p-4">
                    <div className="font-bold text-lg mb-4 text-center border-b-2 border-black pb-2">UPCOMING FORECASTS</div>

                    <div className="space-y-4">
                        {upcomingEvents.slice(1).map((event, idx) => (
                            <div key={idx} className="flex flex-col border-b border-gray-300 pb-4 last:border-0 last:pb-0">
                                <div className="flex justify-between items-baseline mb-1">
                                    <div className="font-bold text-md uppercase">{event.name}</div>
                                    <div className="text-xs font-bold bg-black text-white px-1">
                                        {event.name.includes('Lunar') ? 'LUNAR' : 'SOLAR'}
                                    </div>
                                </div>
                                <div className="text-sm font-bold mb-1">{formatDate(event.start_utc)}</div>
                                <div className="text-xs grid grid-cols-2 gap-2 text-gray-600">
                                    <div className="truncate">LOC: {event.meta?.visibility_band}</div>
                                    <div className="text-right">TIME: {formatTime(event.start_utc)}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
