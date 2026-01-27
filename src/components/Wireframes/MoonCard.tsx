import React from 'react';

interface MoonCardProps {
    minTempC: number | null;
}

export const MoonCard: React.FC<MoonCardProps> = ({ minTempC }) => {
    // Convert C to F
    const minTempF = minTempC !== null ? Math.round((minTempC * 9 / 5) + 32) : '--';

    return (
        <div
            className="relative w-full mb-4 rounded-2xl overflow-hidden"
            style={{
                boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.1)',
            }}
        >
            <img
                src="/moon_card.png"
                alt="Moon Activity"
                className="w-full h-auto block"
            />

            {/* Data Text - Upper Left */}
            <div
                className="absolute flex flex-col items-center justify-center text-center"
                style={{
                    top: '8%',   // Tuned to match design
                    left: '6%',  // Tuned to match design
                    width: '32%', // Approximate width
                    height: '24%', // Approximate height
                }}
            >
                <div className="text-white text-3xl font-bold font-body leading-none mb-1">{minTempF}°F</div>
                <div className="text-white/90 text-xs font-body font-normal">Min</div>
            </div>
        </div>
    );
};
