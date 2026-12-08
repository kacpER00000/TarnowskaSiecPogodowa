"use client"
import {GeoCoordinates, useMap} from "@/src/hooks/use_map";
import InfoCard from "@/src/components/info/info_card";

const stations: GeoCoordinates[] = [
    { stationName: "Tarnów - Północ", latitude: 50.0121, longitude: 20.9858 },
    { stationName: "Tarnów - Północ", latitude: 50.0185, longitude: 20.9820 },
    { stationName: "Tarnów - Północ", latitude: 50.0050, longitude: 20.9900 },
    { stationName: "Tarnów - Północ", latitude: 50.0220, longitude: 20.9950 },
    { stationName: "Tarnów - Północ", latitude: 50.0100, longitude: 20.9700 },
    { stationName: "Tarnów - Północ", latitude: 50.0000, longitude: 20.9780 },
    { stationName: "Tarnów - Północ", latitude: 50.0300, longitude: 20.9850 },
    { stationName: "Tarnów - Północ", latitude: 50.0150, longitude: 21.0050 },
    { stationName: "Tarnów - Północ", latitude: 50.0250, longitude: 20.9650 },
    { stationName: "Tarnów - Północ", latitude: 50.0050, longitude: 21.0100 },
    { stationName: "Tarnów - Północ", latitude: 50.0350, longitude: 20.9750 },
    { stationName: "Tarnów - Północ", latitude: 49.9950, longitude: 20.9950 },
];

const StationMap = () => {
    const { mapContainerRef, error, loading } = useMap({stations});
    return (
        <section className="flex-1 p-6">
            <div className="w-full text-center text-black border-b border-gray-200 pb-4 mb-6">
                <h1 className="text-2xl font-semibold">Mapa wszystkich stacji pogodowych</h1>
            </div>

            {error && <p className="text-red-500 text-center mb-4">{error}</p>}

            <div
                ref={mapContainerRef}
                className="w-full h-[420px] max-w-4xl mx-auto rounded-lg overflow-hidden z-0 mb-6"
            />

            <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-3 border border-gray-200 p-4 rounded-xl mx-auto">
                <InfoCard title="Nazwa" val="Tarnów - Północ"/>
                <InfoCard title="Mesh" val="Tarnów - Północ"/>
                <InfoCard title="Współrzędne geograficzne" val={`50°02'19.8"N 20°58'54.6"E`}/>
                <InfoCard title="Wysokość nad poziomem morza" val="209 m n.p.m"/>
                <InfoCard title="Właściciel stacji" val="Jan Kowalski" aboutUser={true}/>
                <InfoCard title="Aktywna" val="Tak"/>
            </div>
        </section>
    );
}

export default StationMap;