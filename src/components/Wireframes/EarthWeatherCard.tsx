import React from 'react';

interface EarthWeatherCardProps {
    temp: number | null;
    precip: number | null;
    wind: number | null;
}

export const EarthWeatherCard: React.FC<EarthWeatherCardProps> = ({ temp, precip, wind }) => {
    return (
        <div className="border-2 border-black p-4 m-2 max-w-sm font-mono">
            <h2 className="text-xl font-bold border-b-2 border-black mb-2">LOCAL OBSERVATORY</h2>

            <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                    <span className="text-xs">TEMP</span>
                    <span className="text-3xl font-bold">{temp !== null ? `${temp}°C` : '--'}</span>
                </div>

                <div className="flex flex-col">
                    <span className="text-xs">PRECIP</span>
                    <span className="text-3xl font-bold">{precip !== null ? `${precip}mm` : '--'}</span>
                </div>

                <div className="flex flex-col col-span-2">
                    <span className="text-xs">WIND</span>
                    <span className="text-xl">{wind !== null ? `${wind} m/s` : '--'}</span>
                </div>
            </div>
        </div>
    );
};
