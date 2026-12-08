"use client"

import WeatherList from "@/src/components/weather/weather_list";

type StationReadingsProps = {
    stationId: string;
}

const StationReadingsView = ({stationId}: StationReadingsProps) => {
    return (
        <section className="flex flex-col flex-1 gap-4 p-6">
            <div className="w-full text-center text-black border-b border-gray-200 pb-4">
                <h1 className="text-2xl font-semibold">Tarnów - Traugutta</h1>
            </div>
            <WeatherList stationId={stationId} />
        </section>
    );
}

export default StationReadingsView;