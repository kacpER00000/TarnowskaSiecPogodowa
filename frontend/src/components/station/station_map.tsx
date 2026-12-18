"use client"
import MeshMap from "../mesh/mesh_map";
import { useQuery } from "@tanstack/react-query";
import { StationDTO, stationsApi } from "@/src/api";
import { useMemo, useState } from "react";
import StationInfo from "./station_info";
import { Link } from "lucide-react";

const StationMap = () => {
    const {data: stations = [], isLoading, error} = useQuery({
        queryKey: ["mapOfStations"],
        queryFn: () => stationsApi.getStations()
    })

    const [selectedStationId, setSelectedStationId] = useState<string | undefined>(undefined);
    
    const selectedStation = useMemo<StationDTO | null>(() => stations.find((s) => s.id === selectedStationId) ?? null, [stations, selectedStationId]);


    return (
        <section className="flex-1 p-6">
            <div className="w-full text-center text-black border-b border-gray-200 pb-4 mb-6">
                <h1 data-testid="station-map-default-text" className="text-2xl font-semibold">Mapa wszystkich stacji pogodowych</h1>
            </div>
            <MeshMap stations={stations} onSelectStation={setSelectedStationId}/>
            <StationInfo station={selectedStation}/>
        </section>
    );
}

export default StationMap;