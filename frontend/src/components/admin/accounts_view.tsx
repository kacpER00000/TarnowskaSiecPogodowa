"use client";

import { useState } from "react";
import { Button, Input } from "@base-ui/react";
import { Search } from "lucide-react";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import AccountCard from "@/src/components/cards/account_card";
import LoadingFallback from "@/src/components/feedback/loading_fallback";
import { usersApi } from "@/src/api";
import { useDebounce } from "@/src/hooks/use_debounce";

const AccountsView = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearch = useDebounce(searchQuery.trim(), 350);

    const {
        data,
        isLoading,
        isError,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ["adminUsers", debouncedSearch],
        initialPageParam: 1,
        queryFn: ({ pageParam }) =>
            usersApi.getUsers({
                page: pageParam,
                search: debouncedSearch || undefined,
            }),
        getNextPageParam: (lastPage) =>
            lastPage.last ? undefined : lastPage.page + 1,
        placeholderData: keepPreviousData,
    });

    const accounts = data?.pages.flatMap((page) => page.users) ?? [];

    if (isLoading) return <LoadingFallback message="Ładowanie kont..." />;
    if (isError) return <p className="p-6">Nie udało się pobrać kont.</p>;

    return (
        <section className="flex-1 p-6">
            <div className="flex items-start justify-between gap-4 mb-5">
                <div className="border-b border-gray-200 pb-2.5 min-w-[260px]">
                    <h1 className="text-2xl font-bold text-black">
                        Zarządzanie kontami
                    </h1>
                </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg px-4 py-2.5 border border-gray-200 mb-4 bg-white">
                <Search className="size-5 shrink-0 text-gray-500" />
                <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                    placeholder="Szukaj po loginie lub e-mailu"
                />
            </div>
            <div className="flex flex-col gap-3">
                {accounts.length === 0 ? (
                    <span className="text-sm text-gray-500">
                        Nie znaleziono kont
                    </span>
                ) : (
                    accounts.map((account) => (
                        <AccountCard key={account.userId} account={account} />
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

export default AccountsView;
