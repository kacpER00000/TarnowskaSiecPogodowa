"use client";

import { useState } from "react";
import { Input } from "@base-ui/react";
import { Search } from "lucide-react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import StationCard from "@/src/components/cards/station_card";
import LoadingFallback from "@/src/components/feedback/loading_fallback";
import AddStationDialog from "@/src/components/modals/add_station_dialog";
import { useSession } from "@/src/providers/session_provider";
import { meshesApi, stationsApi } from "@/src/api";
import { useDebounce } from "@/src/hooks/use_debounce";

const AccountStationsView = () => {
    const { user } = useSession();
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearch = useDebounce(searchQuery.trim(), 350);

    const {
        data: stations = [],
        isLoading: isStationsLoading,
        isError,
    } = useQuery({
        queryKey: ["userStations", user?.userId, debouncedSearch],
        queryFn: () =>
            stationsApi.getStations({
                ownerId: user?.userId,
                search: debouncedSearch || undefined,
            }),
        enabled: !!user?.userId,
        placeholderData: keepPreviousData,
    });

    const { data: meshes = [], isLoading: isMeshesLoading } = useQuery({
        queryKey: ["meshes"],
        queryFn: () => meshesApi.getMeshes(),
    });

    if (isStationsLoading || isMeshesLoading)
        return <LoadingFallback message="Ładowanie stacji..." />;
    if (isError) return <p>Nie udało się pobrać stacji.</p>;

    return (
        <section className="flex-1 p-6">
            <div className="flex items-start justify-between gap-4 mb-5">
                <div className="border-b border-gray-200 pb-2.5 min-w-[260px]">
                    <h1 className="text-2xl font-bold text-black">
                        Zarządzanie stacjami
                    </h1>
                </div>
                <AddStationDialog meshes={meshes} />
            </div>
            <div className="flex items-center gap-3 rounded-lg px-4 py-2.5 border border-gray-200 mb-4 bg-white">
                <Search className="size-5 shrink-0 text-gray-500" />
                <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                    placeholder="Szukaj po nazwie stacji lub mesha"
                />
            </div>
            <div className="flex flex-col gap-3">
                {stations.length === 0 ? (
                    <span className="text-sm text-gray-500">
                        Nie znaleziono stacji
                    </span>
                ) : (
                    stations.map((station) => (
                        <StationCard
                            key={station.id}
                            station={station}
                            meshes={meshes}
                        />
                    ))
                )}
            </div>
        </section>
    );
};

export default AccountStationsView;
