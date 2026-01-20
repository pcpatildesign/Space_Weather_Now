import React from 'react';

interface SolarCardProps {
    classLabel: string;
    percentage: number;
}

export const SolarCard: React.FC<SolarCardProps> = ({ classLabel, percentage }) => {
    // Style: White bold wireframe
    return (
        <div className="border-2 border-black p-4 mb-4 font-mono uppercase bg-white text-black">
            <div className="flex justify-between items-start mb-6">
                <h3 className="text-xl font-black italic tracking-tighter">SOLAR ACTIVITY</h3>
                <div className="bg-black text-white px-2 py-1 text-xs font-bold">LIVE</div>
            </div>

            <div className="flex flex-col items-center justify-center py-2">
                <div className="text-6xl font-bold mb-2">{percentage}%</div>
                <div className="text-lg font-bold mb-6">CLASS {classLabel}</div>
            </div>



        </div>
    );
};
