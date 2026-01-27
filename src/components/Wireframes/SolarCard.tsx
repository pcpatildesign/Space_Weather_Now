import React from 'react';

interface SolarCardProps {
    classLabel: string;
    percentage: number;
}

export const SolarCard: React.FC<SolarCardProps> = ({ classLabel, percentage }) => {
    return (
        <div
            className="relative w-full mb-4 rounded-2xl overflow-hidden"
            style={{
                boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.1)', // Subtle border for dark theme
            }}
        >
            {/* Card Background Image */}
            <img
                src="/solar_card.png"
                alt="Solar Activity"
                className="w-full h-auto block"
            />

            {/* Data Text - centered in the card's built-in rectangle */}
            <div
                className="absolute flex flex-col items-center justify-center text-center"
                style={{
                    bottom: '7%', // Approximate position based on design
                    right: '8%',  // Approximate position based on design
                    width: '28%', // Approximate width of the box
                    height: '22%', // Approximate height of the box
                }}
            >
                <div className="text-white text-3xl font-bold font-body leading-none mb-1">{percentage}%</div>
                <div className="text-white/90 text-xs font-body uppercase tracking-wider">{classLabel} CLASS</div>
            </div>
        </div>
    );
};
