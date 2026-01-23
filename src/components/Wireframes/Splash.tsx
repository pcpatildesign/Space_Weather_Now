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
                // We could show an error, but "Up There" implies proceed anyway usually
                // But let's verify if we should block or fallback. 
                // User said "get current location... and render data accordingly".
                // Detailed error handling might be nice but fallback is safer for MVP.
                onLaunch(null);
            },
            { timeout: 10000, maximumAge: 60000 }
        );
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white font-mono p-4">
            <div className="mb-10 text-center">
                <h1 className="text-6xl font-black italic tracking-tighter mb-4">Up There</h1>
                <p className="text-gray-400">YOUR REAL-TIME SPACE & SKY DASHBOARD</p>
            </div>

            {loading ? (
                <div className="flex flex-col items-center animate-pulse">
                    <span className="text-xl">ACQUIRING TARGET...</span>
                    <span className="text-xs text-gray-500 mt-2">Checking sensors...</span>
                </div>
            ) : (
                <button
                    onClick={handleLaunch}
                    className="group relative px-8 py-4 bg-white text-black font-bold text-xl hover:bg-gray-200 transition-all border-2 border-transparent hover:border-white"
                >
                    LET'S LAUNCH
                    <div className="absolute inset-0 border-2 border-white translate-x-2 translate-y-2 -z-10 group-hover:translate-x-1 group-hover:translate-y-1 transition-transform" />
                </button>
            )}

            {error && <div className="mt-4 text-red-500 text-sm">{error}</div>}
        </div>
    );
};
