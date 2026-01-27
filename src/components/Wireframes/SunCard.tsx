import React from 'react';

interface SunCardProps {
    maxTempC: number | null;
}

export const SunCard: React.FC<SunCardProps> = ({ maxTempC }) => {
    // Convert C to F
    const maxTempF = maxTempC !== null ? Math.round((maxTempC * 9 / 5) + 32) : '--';

    return (
        <div
            className="relative w-full mb-4 rounded-2xl overflow-hidden"
            style={{
                boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.1)',
            }}
        >
            <img
                src="/sun_card.png"
                alt="Sun Activity"
                className="w-full h-auto block"
            />

            {/* Data Text - Bottom Right */}
            <div
                className="absolute flex flex-col items-center justify-center text-center"
                style={{
                    bottom: '5%', // Adjusted to center in the box
                    right: '6%',  // Tuned to match design
                    width: '32%', // Approximate width of the rounded box in design
                    height: '24%', // Approximate height
                }}
            >
                <div className="text-white text-3xl font-bold font-body leading-none mb-1">{maxTempF}°F</div>
                <div className="text-white/90 text-xs font-body font-normal">Max</div>
            </div>
        </div>
    );
};
