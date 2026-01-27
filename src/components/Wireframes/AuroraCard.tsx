import React from 'react';

interface AuroraCardProps {
    chance: number;
}

export const AuroraCard: React.FC<AuroraCardProps> = ({ chance }) => {
    return (
        <div
            className="relative w-full mb-4 rounded-2xl overflow-hidden"
            style={{
                boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.1)',
            }}
        >
            {/* Card Background Image */}
            <img
                src="/aurora_card.png"
                alt="Aurora Activity"
                className="w-full h-auto block"
            />

            {/* Data Text - centered in the card's built-in rectangle */}
            <div
                className="absolute flex flex-col items-center justify-center text-center"
                style={{
                    bottom: '7%',
                    right: '8%',
                    width: '28%',
                    height: '22%',
                }}
            >
                <div className="text-white text-3xl font-bold font-body leading-none mb-1">{chance}%</div>
                <div className="text-white/90 text-xs font-body font-normal">Probability</div>
            </div>
        </div>
    );
};
