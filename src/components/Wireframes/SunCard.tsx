import React from 'react';

interface SunCardProps {
    maxTempC: number | null;
}

export const SunCard: React.FC<SunCardProps> = ({ maxTempC }) => {
    // Convert C to F
    const tempF = maxTempC !== null ? (maxTempC * 9 / 5) + 32 : null;
    const displayTemp = tempF !== null ? Math.round(tempF) : '--';

    return (
        <div className="border-2 border-black p-4 mb-4 font-mono bg-white text-black">
            <div className="flex justify-between items-start mb-6">
                <h3 className="text-xl font-black italic tracking-tighter">SUN</h3>
                <div className="bg-black text-white px-2 py-1 text-xs font-bold">LIVE</div>
            </div>

            <div className="flex flex-col items-center justify-center py-6">
                <div className="text-6xl font-bold mb-2">{displayTemp}°F</div>
                <div className="text-sm font-bold uppercase">Maximum temp for today</div>
            </div>
        </div>
    );
};
