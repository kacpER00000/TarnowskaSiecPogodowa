"use client";

import { useState } from "react";
import { meshesApi } from "@/src/api";
import MeshCard from "@/src/components/mesh/mesh_card";
import LoadingFallback from "@/src/components/feedback/loading_fallback";
import { useDebounce } from "@/src/hooks/use_debounce";
import { Input } from "@base-ui/react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";

const MeshList = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearch = useDebounce(searchQuery.trim(), 350);

    const { data: meshes = [], isLoading, isError } = useQuery({
        queryKey: ["searchMeshes", debouncedSearch],
        queryFn: () =>
            meshesApi.getMeshes({
                search: debouncedSearch || undefined,
            }),
        placeholderData: keepPreviousData,
    });

    return (
        <section className="flex-1 p-6">
            <div className="w-full text-center text-black border-b border-gray-200 pb-4 mb-6">
                <h1 className="text-2xl font-semibold">Lista mesh</h1>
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
                    <LoadingFallback message="Ładowanie meshów..." />
                ) : isError ? (
                    <span className="text-sm text-gray-500">
                        Nie udało się pobrać listy meshów
                    </span>
                ) : meshes.length === 0 ? (
                    <span className="text-sm text-gray-500">
                        Nie znaleziono meshów
                    </span>
                ) : (
                    <>
                        {meshes.map((mesh) => (
                            <MeshCard key={mesh.id} mesh={mesh} />
                        ))}
                    </>
                )}
            </div>
        </section>
    );
};

export default MeshList;
