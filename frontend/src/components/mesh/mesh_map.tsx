"use client"
import { StationDTO } from "@/src/api";
import { useMap } from "@/src/hooks/use_map"

type MeshMapProps = {
    stations: StationDTO[];
    onSelectStation?: (stationid: string) => void
}

const MeshMap = ({stations, onSelectStation}: MeshMapProps) => {
    const { mapContainerRef, error, loading } = useMap({stations, clickMarkerAction: onSelectStation});
    return(
        <div className="w-full max-w-4xl mx-auto mb-6">
            {error && <p className="text-red-500 text-center mb-4">{error}</p>}
            {loading && <p className="text-gray-500 text-center mb-4">Ładowanie mapy...</p>}
            <div className="w-full text-center text-black border-b border-gray-200 pb-2 mb-4">
                <h2 className="text-lg font-semibold">Mapa stacji pogodowych</h2>
            </div>
            <div
                ref={mapContainerRef}
                className="w-full h-[420px] rounded-lg overflow-hidden z-0"
            />
        </div>
    )
}

export default MeshMap;