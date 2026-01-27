import React, { useState } from 'react';

interface SplashProps {
    onLaunch: (location: { lat: number; lon: number } | null) => void;
}

export const Splash: React.FC<SplashProps> = ({ onLaunch }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleLaunch = () => {
        setLoading(true);
        setError(null);

        if (!navigator.geolocation) {
            console.warn("Geolocation not supported.");
            // Fallback to London/Default if geo not supported
            onLaunch(null);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                onLaunch({ lat: latitude, lon: longitude });
            },
            (err) => {
                console.error("Geo error:", err);
                // If denied or error, proceed with null (App determines fallback)
                onLaunch(null);
            },
            { timeout: 10000, maximumAge: 60000 }
        );
    };

    return (
        <div className="relative flex flex-col items-center min-h-screen bg-black text-white overflow-hidden">
            {/* Stars Background */}
            <div
                className="absolute inset-0 bg-repeat"
                style={{
                    backgroundImage: 'url(/bg.png)',
                    backgroundSize: '300px auto'
                }}
            />

            {/* Content Container */}
            <div className="relative z-10 flex flex-col items-center w-full pt-36 px-4">
                {/* Logo Image */}
                <div className="text-center mb-3">
                    <img
                        src="/logo.png"
                        alt="what's up.there*"
                        className="w-[300px] h-auto"
                    />
                </div>

                {/* Button */}
                {loading ? (
                    <div className="flex flex-col items-center animate-pulse mt-3">
                        <span className="text-base text-white">Acquiring location...</span>
                        <span className="text-xs text-gray-400 mt-2">Please wait...</span>
                    </div>
                ) : (
                    <button
                        onClick={handleLaunch}
                        className="mt-3 px-12 py-4 bg-transparent text-white text-base font-medium rounded-full border-2 border-white/90 hover:bg-white/10 transition-all min-h-[48px] min-w-[180px]"
                    >
                        Let's Launch
                    </button>
                )}

                {error && <div className="mt-4 text-red-500 text-sm">{error}</div>}
            </div>

            {/* Earth Image - positioned higher */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full flex justify-center pointer-events-none">
                <img
                    src="/earthpng.png"
                    alt="Earth"
                    className="w-[520px] max-w-none translate-y-[5%]"
                />
            </div>
        </div>
    );
};
