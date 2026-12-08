"use client"

import {GeoCoordinates, useMap} from "@/src/hooks/use_map";
import InfoCard from "@/src/components/info/info_card";

const stations: GeoCoordinates[] = [
    { stationName: "Tarnów - Północ 1", latitude: 50.0300, longitude: 20.9850 },
    { stationName: "Tarnów - Północ 2", latitude: 50.0220, longitude: 20.9950 },
    { stationName: "Tarnów - Północ 3", latitude: 50.0121, longitude: 20.9858 },
];

type MeshViewProps = {
    meshId: string;
}

const MeshView = ({meshId}: MeshViewProps) => {
    const { mapContainerRef, error, loading } = useMap({stations});

    return (
        <section className="flex-1 p-6" data-mesh-id={meshId}>
            <div className="w-full text-center text-black border-b border-gray-200 pb-4 mb-6">
                <h1 className="text-2xl font-semibold">Tarnów - Północ</h1>
            </div>

            {error && <p className="text-red-500 text-center mb-4">{error}</p>}
            {loading && <p className="text-gray-500 text-center mb-4">Ładowanie mapy...</p>}

            <div className="w-full max-w-4xl mx-auto mb-6">
                <div className="w-full text-center text-black border-b border-gray-200 pb-2 mb-4">
                    <h2 className="text-lg font-semibold">Mapa stacji pogodowych</h2>
                </div>
                <div
                    ref={mapContainerRef}
                    className="w-full h-[420px] rounded-lg overflow-hidden z-0"
                />
            </div>

            <div className="w-full max-w-4xl mx-auto">
                <div className="w-full text-center text-black border-y border-gray-200 py-2 mb-5">
                    <h2 className="text-lg font-semibold">Informacje na temat mesh</h2>
                </div>

                <div className="w-full flex flex-col gap-3 border border-gray-200 p-4 rounded-xl">
                    <InfoCard
                        title="Opis"
                        val="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cras ultricies scelerisque dictum. Proin condimentum nisl sed sapien feugiat vehicula. Etiam vel pellentesque urna, in laoreet felis. Donec sit amet nunc blandit, rutrum lectus vitae, ornare est. Donec elementum nibh elementum neque eleifend luctus. Mauris malesuada elementum leo in interdum."
                        isDescription={true}
                    />
                    <div className="w-full md:w-1/2">
                        <InfoCard
                            title="Właściciel stacji"
                            val="Jan Kowalski"
                            aboutUser={true}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}

export default MeshView;
