import React from 'react';

interface MoonCardProps {
    minTempC: number | null;
}

export const MoonCard: React.FC<MoonCardProps> = ({ minTempC }) => {
    // Convert C to F
    const tempF = minTempC !== null ? (minTempC * 9 / 5) + 32 : null;
    const displayTemp = tempF !== null ? Math.round(tempF) : '--';

    return (
        <div className="border-2 border-black p-4 mb-4 font-mono bg-black text-white">
            <div className="flex justify-between items-start mb-6">
                <h3 className="text-xl font-black italic tracking-tighter">MOON</h3>
                <div className="bg-white text-black px-2 py-1 text-xs font-bold">LIVE</div>
            </div>

            <div className="flex flex-col items-center justify-center py-6">
                <div className="text-6xl font-bold mb-2">{displayTemp}°F</div>
                <div className="text-sm font-bold uppercase">Minimum temp for today</div>
            </div>
        </div>
    );
};
