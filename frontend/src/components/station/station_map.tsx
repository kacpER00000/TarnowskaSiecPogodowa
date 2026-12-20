"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { type StationDTO, stationsApi } from "@/src/api";
import LoadingFallback from "@/src/components/feedback/loading_fallback";
import MeshMap from "../mesh/mesh_map";
import StationInfo from "./station_info";

const StationMap = () => {
    const {
        data: stations = [],
        isLoading,
        isError,
    } = useQuery({
        queryKey: ["mapOfStations"],
        queryFn: () => stationsApi.getStations(),
    });

    const [selectedStationId, setSelectedStationId] = useState<
        string | undefined
    >(undefined);

    const selectedStation = useMemo<StationDTO | null>(
        () => stations.find((s) => s.id === selectedStationId) ?? null,
        [stations, selectedStationId]
    );

    return (
        <section className="flex-1 p-6">
            <div className="w-full text-center text-black border-b border-gray-200 pb-4 mb-6">
                <h1
                    data-testid="station-map-default-text"
                    className="text-2xl font-semibold"
                >
                    Mapa wszystkich stacji pogodowych
                </h1>
            </div>
            {isLoading ? (
                <LoadingFallback message="Ładowanie mapy stacji..." />
            ) : isError ? (
                <p className="text-center text-sm text-red-600">
                    Nie udało się pobrać listy stacji.
                </p>
            ) : (
                <>
                    <MeshMap
                        stations={stations}
                        onSelectStation={setSelectedStationId}
                    />
                    <StationInfo station={selectedStation} />
                </>
            )}
        </section>
    );
};

export default StationMap;
