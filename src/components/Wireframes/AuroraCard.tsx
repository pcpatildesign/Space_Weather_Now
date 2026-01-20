import React from 'react';

interface AuroraCardProps {
    chance: number;
}

export const AuroraCard: React.FC<AuroraCardProps> = ({ chance }) => {
    return (
        <div className="border-2 border-black p-4 mb-4 font-mono uppercase bg-black text-white">
            <div className="flex justify-between items-start mb-6">
                <h3 className="text-xl font-black italic tracking-tighter">AURORA ACTIVITY</h3>
                <div className="bg-white text-black px-2 py-1 text-xs font-bold">LOCAL</div>
            </div>

            <div className="flex flex-col items-center justify-center py-2">
                <div className="text-6xl font-bold mb-2">{chance}%</div>
                <div className="text-lg font-bold mb-6">CHANCE OF VIEWING</div>
            </div>



        </div>
    );
};
