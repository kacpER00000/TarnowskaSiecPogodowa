"use client";

import { useState } from "react";
import { Button, Input } from "@base-ui/react";
import { Search } from "lucide-react";
import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import MeshCard from "@/src/components/cards/mesh_card";
import LoadingFallback from "@/src/components/feedback/loading_fallback";
import AddMeshDialog from "@/src/components/modals/add_mesh_dialog";
import { meshesApi, stationsApi } from "@/src/api";
import { useSession } from "@/src/providers/session_provider";
import { useDebounce } from "@/src/hooks/use_debounce";

const AccountMeshView = () => {
    const { user } = useSession();
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearch = useDebounce(searchQuery.trim(), 350);

    const {
        data,
        isPending,
        isError,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ["userMeshes", user?.userId, debouncedSearch],
        initialPageParam: 1,
        queryFn: ({ pageParam }) =>
            meshesApi.getMeshesPaginated({
                page: pageParam,
                ownerId: user?.userId,
                search: debouncedSearch || undefined,
            }),
        getNextPageParam: (lastPage) =>
            lastPage.last ? undefined : lastPage.page + 1,
        enabled: !!user?.userId,
        placeholderData: keepPreviousData,
    });

    const { data: stations = [] } = useQuery({
        queryKey: ["userStations", user?.userId],
        queryFn: () => stationsApi.getStations({ ownerId: user?.userId }),
        enabled: !!user?.userId,
    });

    const userMeshes = data?.pages.flatMap((page) => page.meshes) ?? [];

    if (isPending) return <LoadingFallback message="Ładowanie sieci mesh..." />;
    if (isError) return <p className="p-6">Nie udało się pobrać sieci mesh.</p>;

    return (
        <section className="flex-1 p-6">
            <div className="flex items-start justify-between gap-4 mb-5">
                <div className="border-b border-gray-200 pb-2.5 min-w-[260px]">
                    <h1 className="text-2xl font-bold text-black">
                        Zarządzanie mesh
                    </h1>
                </div>
                <AddMeshDialog />
            </div>
            <div className="flex items-center gap-3 rounded-lg px-4 py-2.5 border border-gray-200 mb-4 bg-white">
                <Search className="size-5 shrink-0 text-gray-500" />
                <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                    placeholder="Szukaj po nazwie lub opisie"
                />
            </div>
            <div className="flex flex-col gap-3">
                {userMeshes.length === 0 ? (
                    <span className="text-sm text-gray-500">
                        Nie znaleziono meshów
                    </span>
                ) : (
                    userMeshes.map((mesh) => (
                        <MeshCard
                            key={mesh.id}
                            mesh={mesh}
                            stations={stations}
                        />
                    ))
                )}
            </div>
            {hasNextPage && (
                <div className="flex justify-center mt-4">
                    <Button
                        onClick={() => fetchNextPage()}
                        disabled={isFetchingNextPage}
                        className="bg-[#264D92] hover:bg-[#20407a] text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {isFetchingNextPage ? "Ładowanie..." : "Załaduj więcej"}
                    </Button>
                </div>
            )}
        </section>
    );
};

export default AccountMeshView;
