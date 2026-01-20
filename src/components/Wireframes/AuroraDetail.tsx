// Detail View based on aurora (1).png
import React from 'react';

interface AuroraDetailProps {
    kp: number;
    chance: number;
    location: { lat: number; lon: number } | null;
    status: string;
    visibility: string;
    onBack: () => void;
}

export const AuroraDetail: React.FC<AuroraDetailProps> = ({ kp, chance, location, status, visibility, onBack }) => {

    return (
        <div className="bg-white text-black min-h-full font-mono animate-slide-in">
            {/* Header / Nav */}
            <div className="flex items-center p-4 border-b-2 border-black sticky top-0 bg-white z-10">
                <button onClick={onBack} className="mr-4 font-bold text-xl hover:bg-gray-100 p-1">
                    ←
                </button>
                <h1 className="text-xl font-black italic tracking-tighter uppercase">AURORA ACTIVITY</h1>
            </div>

            <div className="p-4 space-y-6">

                {/* 1. Probability & Location */}
                <div className="border-2 border-black p-4">
                    <div className="flex justify-between items-start mb-4">
                        <div className="font-bold text-lg">PROBABILITY</div>
                        <div className="bg-black text-white px-2 py-1 text-xs font-bold">LIVE</div>
                    </div>

                    <div className="flex justify-between items-end mb-4">
                        <div className="text-6xl font-bold">{chance}%</div>
                        <div className="text-right">
                            <div className="text-sm font-bold text-gray-500 mb-1">LOCATION</div>
                            <div className="text-lg font-bold">
                                {location ? `${location.lat.toFixed(1)}°N` : 'UNKNOWN'}
                            </div>
                        </div>
                    </div>
                    <div className="text-xs font-bold text-gray-400 uppercase">
                        CHANCE OF SEEING AURORA AT CURRENT LOCATION
                    </div>
                </div>

                {/* 2. Status */}
                <div className="border-2 border-black p-4 flex justify-between items-center">
                    <div>
                        <div className="font-bold text-lg mb-1">STATUS</div>
                        <div className="text-xs font-bold text-gray-500">GLOBAL ACTIVITY</div>
                    </div>
                    <div className="text-3xl font-bold">{status}</div>
                </div>

                {/* 3. Visibility */}
                <div className="border-2 border-black p-4">
                    <div className="font-bold text-lg mb-2">VISIBILITY</div>
                    <div className="text-2xl font-bold border-l-4 border-black pl-3 leading-tight uppercase">
                        {visibility}
                    </div>
                    <div className="mt-2 text-xs font-bold text-gray-500">
                        BASED ON KP {kp.toFixed(1)}
                    </div>
                </div>

            </div>
        </div>
    );
};
