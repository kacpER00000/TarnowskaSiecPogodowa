"use client";

import { useQuery } from "@tanstack/react-query";
import { ApiError, weatherApi } from "@/src/api";
import WeatherList from "@/src/components/weather/weather_list";
import LoadingFallback from "@/src/components/feedback/loading_fallback";

const HomeView = () => {
    const {
        data: weather,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ["latestWeather"],
        queryFn: async () => {
            try {
                return await weatherApi.getLatestWeather();
            } catch (err) {
                if (err instanceof ApiError && err.status === 404) {
                    return null;
                }
                throw err;
            }
        },
        refetchInterval: 5 * 60 * 1000,
    });

    return (
        <section className="flex flex-col flex-1 gap-4 p-6">
            <div className="w-full text-center text-black border-b border-gray-200 pb-4">
                <h1 className="text-2xl font-semibold">Aktualna pogoda</h1>
            </div>
            {isLoading ? (
                <LoadingFallback message="Ładowanie aktualnej pogody..." />
            ) : isError ? (
                <div className="w-full max-w-4xl mx-auto flex justify-center">
                    <p className="text-sm text-red-600">
                        {error instanceof ApiError
                            ? error.message
                            : "Nie udało się pobrać aktualnej pogody."}
                    </p>
                </div>
            ) : (
                <WeatherList reading={weather ?? undefined} />
            )}
        </section>
    );
};

export default HomeView;
