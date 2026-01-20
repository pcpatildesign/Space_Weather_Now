// Detail View based on solar activity (1).png
import React from 'react';
import type { EventRecord } from '../../types';

interface SolarDetailProps {
    classLabel: string;
    percentage: number;
    cmeEvent: EventRecord | null;
    windSeries: { time: string, speed: number }[];
    onBack: () => void;
}

export const SolarDetail: React.FC<SolarDetailProps> = ({ classLabel, percentage, cmeEvent, windSeries, onBack }) => {

    // Helper for simple SVG graph
    const renderGraph = () => {
        if (windSeries.length === 0) return <div className="text-center py-10">NO DATA</div>;

        const height = 100;
        const width = 300;
        const maxSpeed = Math.max(...windSeries.map(d => d.speed), 800);
        const minSpeed = Math.min(...windSeries.map(d => d.speed), 200);

        const points = windSeries.map((d, i) => {
            const x = (i / (windSeries.length - 1)) * width;
            const y = height - ((d.speed - minSpeed) / (maxSpeed - minSpeed)) * height;
            return `${x},${y}`;
        }).join(' ');

        return (
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-32 border border-black bg-gray-50">
                <polyline
                    fill="none"
                    stroke="black"
                    strokeWidth="2"
                    points={points}
                />
            </svg>
        );
    };

    return (
        <div className="bg-white text-black min-h-full font-mono animate-slide-in">
            {/* Header / Nav */}
            <div className="flex items-center p-4 border-b-2 border-black sticky top-0 bg-white z-10">
                <button onClick={onBack} className="mr-4 font-bold text-xl hover:bg-gray-100 p-1">
                    ←
                </button>
                <h1 className="text-xl font-black italic tracking-tighter uppercase">SOLAR ACTIVITY</h1>
            </div>

            <div className="p-4 space-y-6">

                {/* 1. Solar Flare (Prob + Class) */}
                <div className="border-2 border-black p-4">
                    <div className="flex justify-between items-start mb-4">
                        <div className="font-bold text-lg">SOLAR FLARE</div>
                        {/* Class chip */}
                        <div className="bg-black text-white px-2 py-1 text-xs font-bold">CLASS {classLabel}</div>
                    </div>

                    <div className="flex justify-between items-end mb-4">
                        <div>
                            <div className="text-sm font-bold text-gray-500 mb-1">PROBABILITY</div>
                            <div className="text-5xl font-bold">{percentage}%</div>
                        </div>
                        <div className="text-right">
                            <div className="text-sm font-bold text-gray-500 mb-1">CURRENT CLASS</div>
                            <div className="text-3xl font-bold">{classLabel}</div>
                        </div>
                    </div>
                </div>

                {/* 2. CME Data */}
                <div className="border-2 border-black p-4">
                    <div className="flex justify-between items-start mb-4">
                        <div className="font-bold text-lg">CME ACTIVITY</div>
                        <div className="bg-black text-white px-2 py-1 text-xs font-bold">LATEST</div>
                    </div>
                    {cmeEvent ? (
                        <>
                            <div className="mb-4">
                                <div className="text-sm font-bold text-gray-500">ID</div>
                                <div className="text-lg font-bold truncate">{cmeEvent.name}</div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <div className="text-sm font-bold text-gray-500">SPEED</div>
                                    <div className="text-xl font-bold">{cmeEvent.meta?.speed ? `${cmeEvent.meta.speed} km/s` : '--'}</div>
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-gray-500">DETECTED</div>
                                    <div className="text-xl font-bold">{new Date(cmeEvent.start_utc).toLocaleDateString()}</div>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="py-4 text-center font-bold text-gray-400">NO RECENT CMEs detected</div>
                    )}
                </div>

                {/* 3. Solar Wind Graph */}
                <div className="border-2 border-black p-4">
                    <div className="font-bold text-lg mb-4">SOLAR WIND SPEED</div>
                    {renderGraph()}
                    <div className="flex justify-between text-xs font-bold mt-2 text-gray-500">
                        <span>24H AGO</span>
                        <span>NOW</span>
                    </div>
                </div>

            </div>
        </div>
    );
};
