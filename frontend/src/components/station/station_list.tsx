"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@base-ui/react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { stationsApi } from "@/src/api";
import StationCard from "@/src/components/station/station_card";
import LoadingFallback from "@/src/components/feedback/loading_fallback";
import { useDebounce } from "@/src/hooks/use_debounce";

const StationList = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearch = useDebounce(searchQuery.trim(), 350);

    const {
        data: stations = [],
        isLoading,
        isError,
    } = useQuery({
        queryKey: ["searchStations", debouncedSearch],
        queryFn: () =>
            stationsApi.getStations({
                search: debouncedSearch || undefined,
            }),
        placeholderData: keepPreviousData,
    });

    return (
        <section className="flex-1 p-6">
            <div className="w-full text-center text-black border-b border-gray-200 pb-4 mb-6">
                <h1 className="text-2xl font-semibold">
                    Lista stacji pogodowych
                </h1>
            </div>
            <div className="w-full max-w-4xl mx-auto flex flex-col gap-3 p-4 rounded-lg">
                <div className="flex flex-1 items-center gap-3 rounded-lg px-4 py-2.5 border border-gray-200">
                    <Search className="size-5 shrink-0 text-gray-500" />
                    <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                        placeholder="Szukaj"
                    />
                </div>
                {isLoading ? (
                    <LoadingFallback message="Ładowanie stacji..." />
                ) : isError ? (
                    <span className="text-sm text-gray-500">
                        Nie udało się pobrać listy stacji
                    </span>
                ) : stations.length === 0 ? (
                    <span className="text-sm text-gray-500">
                        Nie znaleziono stacji
                    </span>
                ) : (
                    <>
                        {stations.map((station) => (
                            <StationCard
                                key={station.id}
                                stationId={station.id}
                                stationName={station.name}
                                meshName={station.mesh?.name ?? "Brak"}
                            />
                        ))}
                    </>
                )}
            </div>
        </section>
    );
};

export default StationList;
