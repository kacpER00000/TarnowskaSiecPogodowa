"use client";

import { useState } from "react";
import { Button } from "@base-ui/react";
import {
    keepPreviousData,
    useInfiniteQuery,
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";
import ApiKeyCard from "@/src/components/cards/api_key_card";
import LoadingFallback from "@/src/components/feedback/loading_fallback";
import { ApiError, apiKeysApi, stationsApi } from "@/src/api";
import { useSession } from "@/src/providers/session_provider";

const AccountApiKeysView = () => {
    const queryClient = useQueryClient();
    const { user } = useSession();
    const [createdRawKey, setCreatedRawKey] = useState<string | null>(null);

    const {
        data,
        isLoading,
        isError,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ["userApiKeys", user?.userId],
        initialPageParam: 1,
        queryFn: ({ pageParam }) =>
            apiKeysApi.getUserApiKeys({
                page: pageParam,
            }),
        getNextPageParam: (lastPage) =>
            lastPage.last ? undefined : lastPage.page + 1,
        enabled: !!user?.userId,
        placeholderData: keepPreviousData,
    });

    const apiKeys = data?.pages.flatMap((page) => page.apiKeys) ?? [];

    const { data: stations = [] } = useQuery({
        queryKey: ["userStations", user?.userId],
        queryFn: () => stationsApi.getStations({ ownerId: user?.userId }),
        enabled: !!user?.userId,
    });

    const createKeyMutation = useMutation({
        mutationFn: () => apiKeysApi.createApiKey(),
        onSuccess: async (created) => {
            if (created.apiKey) {
                setCreatedRawKey(created.apiKey);
            }
            await queryClient.invalidateQueries({ queryKey: ["userApiKeys"] });
        },
    });

    if (isLoading) return <LoadingFallback message="Ładowanie kluczy API..." />;
    if (isError) return <p className="p-6">Nie udało się pobrać kluczy API.</p>;

    return (
        <section className="flex-1 p-6">
            <div className="flex items-start justify-between gap-4 mb-5">
                <div className="border-b border-gray-200 pb-2.5 min-w-[260px]">
                    <h1 className="text-2xl font-bold text-black">
                        Zarządzanie kluczami API
                    </h1>
                </div>
                <Button
                    onClick={() => createKeyMutation.mutate()}
                    disabled={createKeyMutation.isPending}
                    className="bg-[#264D92] hover:bg-[#20407a] text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {createKeyMutation.isPending
                        ? "Generowanie..."
                        : "Dodaj klucz API"}
                </Button>
            </div>

            {createdRawKey && (
                <div className="mb-4 p-4 rounded-lg bg-[#FFE200] text-black text-sm flex flex-col gap-1">
                    <p className="font-bold">
                        Nowy klucz API (zapisz go — nie będzie wyświetlony
                        ponownie):
                    </p>
                    <code className="break-all bg-white px-2 py-1 rounded">
                        {createdRawKey}
                    </code>
                </div>
            )}

            {createKeyMutation.isError && (
                <p role="alert" className="mb-4 text-xs text-red-600">
                    {createKeyMutation.error instanceof ApiError
                        ? createKeyMutation.error.message
                        : "Nie udało się utworzyć klucza API."}
                </p>
            )}

            <div className="flex flex-col gap-3">
                {apiKeys.length === 0 ?
                    <span className="text-sm text-gray-500">
                        Nie znaleziono kluczy
                    </span>
                    :
                    apiKeys.map((apiKey) => (
                        <ApiKeyCard
                            key={apiKey.id}
                            apiKey={apiKey}
                            stations={stations}
                        />
                    ))
                }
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

export default AccountApiKeysView;
