"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { type DateRange } from "react-day-picker";
import { endOfDay, format, subDays } from "date-fns";
import AirQualityChart, {
    type HistoricAirQuality,
} from "@/src/components/statistics/air_quality_chart";
import { DatePickerWithRange } from "@/components/ui/date-picker";
import LoadingFallback from "@/src/components/feedback/loading_fallback";
import {
    type ChartDataPointDTO,
    MetricType,
    readingsApi,
    stationsApi,
} from "@/src/api";
import OneLineChart from "./one_line_chart";

function createDefaultRange(): DateRange {
    const to = new Date();
    return {
        from: subDays(to, 1),
        to,
    };
}

function mapMetricPoints(points: ChartDataPointDTO[]): ChartDataPointDTO[] {
    return [...points].reverse().map((point) => ({
        createdAt: format(new Date(point.createdAt), "dd.MM HH:mm"),
        value: point.value,
    }));
}

function mergeAirQualityPoints(
    pm25Points: ChartDataPointDTO[],
    pm10Points: ChartDataPointDTO[]
): HistoricAirQuality[] {
    const pm10Map = new Map(pm10Points.map((p) => [p.createdAt, p.value]));
    return [...pm25Points].reverse().map((p) => ({
        date: format(new Date(p.createdAt), "dd.MM HH:mm"),
        pm25: p.value,
        pm10: pm10Map.get(p.createdAt) ?? 0,
    }));
}

function useMetricRangeQuery(
    stationId: string,
    metricType: MetricType,
    range: DateRange | undefined
) {
    const startDate = range?.from?.toISOString();
    const endDate = range?.to ? endOfDay(range.to).toISOString() : undefined;

    return useQuery({
        queryKey: ["stationReadings", stationId, metricType, startDate, endDate],
        queryFn: () =>
            readingsApi.getReadingsByDateRange(stationId, {
                metricType,
                startDate: startDate!,
                ...(endDate ? { endDate } : {}),
            }),
        enabled: Boolean(stationId && startDate),
    });
}

const StatisticsView = () => {
    const [selectedStationId, setSelectedStationId] = useState<string>("");

    const [dateForTemperatures, setDateForTemperatures] = useState<
        DateRange | undefined
    >(createDefaultRange);
    const [dateForPressures, setDateForPressures] = useState<
        DateRange | undefined
    >(createDefaultRange);
    const [dateForHumidities, setDateForHumidities] = useState<
        DateRange | undefined
    >(createDefaultRange);
    const [dateForAirQualities, setDateForAirQualities] = useState<
        DateRange | undefined
    >(createDefaultRange);
    const [dateForRains, setDateForRains] = useState<DateRange | undefined>(
        createDefaultRange
    );

    const {
        data: stations = [],
        isLoading: isLoadingStations,
        isError: isStationsError,
    } = useQuery({
        queryKey: ["stations"],
        queryFn: () => stationsApi.getStations(),
    });

    const activeStationId = selectedStationId || stations[0]?.id || "";

    const tempQuery = useMetricRangeQuery(
        activeStationId,
        MetricType.Temperature,
        dateForTemperatures
    );
    const pressureQuery = useMetricRangeQuery(
        activeStationId,
        MetricType.Pressure,
        dateForPressures
    );
    const humidityQuery = useMetricRangeQuery(
        activeStationId,
        MetricType.Humidity,
        dateForHumidities
    );
    const pm25Query = useMetricRangeQuery(
        activeStationId,
        MetricType.Pm25,
        dateForAirQualities
    );
    const pm10Query = useMetricRangeQuery(
        activeStationId,
        MetricType.Pm10,
        dateForAirQualities
    );
    const rainQuery = useMetricRangeQuery(
        activeStationId,
        MetricType.RainPerHour,
        dateForRains
    );

    const historicTemperatures: ChartDataPointDTO[] = mapMetricPoints(
        tempQuery.data ?? []
    );
    const historicPressures: ChartDataPointDTO[] = mapMetricPoints(
        pressureQuery.data ?? []
    );
    const historicHumidities: ChartDataPointDTO[] = mapMetricPoints(
        humidityQuery.data ?? []
    );
    const historicAirQuality: HistoricAirQuality[] = mergeAirQualityPoints(
        pm25Query.data ?? [],
        pm10Query.data ?? []
    );
    const historicRain: ChartDataPointDTO[] = mapMetricPoints(
        rainQuery.data ?? []
    );

    return (
        <section className="flex-1 p-6">
            <div className="w-full text-center text-black border-b border-gray-200 pb-4 mb-6">
                <h1 className="text-2xl font-semibold">Statystyki pogodowe</h1>
            </div>

            <div className="w-full max-w-4xl mx-auto flex flex-col gap-6 rounded-lg">
                <div className="flex flex-col bg-[#264D92] sm:flex-row sm:items-center justify-between gap-3 border border-[#aab9d4] p-4 rounded-lg">
                    <label
                        htmlFor="statistics-station-select"
                        className="text-sm font-semibold text-white"
                    >
                        Wybierz stację pogodową:
                    </label>
                    {isLoadingStations ? (
                        <span className="text-sm text-white">
                            Ładowanie stacji...
                        </span>
                    ) : isStationsError ? (
                        <span className="text-sm text-red-600">
                            Nie udało się pobrać listy stacji.
                        </span>
                    ) : stations.length === 0 ? (
                        <span className="text-sm text-gray-500">
                            Brak dostępnych stacji pogodowych.
                        </span>
                    ) : (
                        <select
                            id="statistics-station-select"
                            value={activeStationId}
                            onChange={(e) =>
                                setSelectedStationId(e.target.value)
                            }
                            className="h-9 min-w-[260px] rounded-lg border border-gray-300 bg-white  px-3 text-sm text-black outline-none transition-colors focus:border-[#264D92] focus:ring-2 focus:ring-[#264D92]/20"
                        >
                            {stations.map((station) => (
                                <option key={station.id} value={station.id}>
                                    {station.name}
                                    {station.mesh
                                        ? ` (${station.mesh.name})`
                                        : ""}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                {activeStationId && (
                    <>
                        <div className="flex flex-col gap-5 border border-[#aab9d4] p-5 rounded-lg">
                            <h2 className="text-center font-semibold tracking-tight text-xl">
                                Wykres historycznych wartości temperatury
                            </h2>
                            <DatePickerWithRange
                                date={dateForTemperatures}
                                setDate={setDateForTemperatures}
                            />
                            {tempQuery.isLoading ? (
                                <LoadingFallback message="Ładowanie danych..." />
                            ) : historicTemperatures.length === 0 ? (
                                <p data-testid="no-readings" className="text-center text-sm text-gray-500">
                                    Brak odczytów w wybranym zakresie dat.
                                </p>
                            ) : (
                                <OneLineChart 
                                    chartData={historicTemperatures}
                                    label="Temperatura"
                                    color="#d65f5f"
                                    yLabel="Temperatura w ℃"
                                />
                            )}
                        </div>

                        <div className="flex flex-col gap-5 border border-[#aab9d4] p-5 rounded-lg">
                            <h2 className="text-center font-semibold tracking-tight text-xl">
                                Wykres historycznych wartości ciśnienia
                            </h2>
                            <DatePickerWithRange
                                date={dateForPressures}
                                setDate={setDateForPressures}
                            />
                            {pressureQuery.isLoading ? (
                                <LoadingFallback message="Ładowanie danych..." />
                            ) : historicPressures.length === 0 ? (
                                <p data-testid="no-readings" className="text-center text-sm text-gray-500">
                                    Brak odczytów w wybranym zakresie dat.
                                </p>
                            ) : (
                                <OneLineChart 
                                    chartData={historicPressures}
                                    label="Ciśnienie"
                                    color="#7c5fd6"
                                    yLabel="Ciśnienie w hPa"
                                />
                            )}
                        </div>

                        <div className="flex flex-col gap-5 border border-[#aab9d4] p-5 rounded-lg">
                            <h2 className="text-center font-semibold tracking-tight text-xl">
                                Wykres historycznych wartości wilgotności
                            </h2>
                            <DatePickerWithRange
                                date={dateForHumidities}
                                setDate={setDateForHumidities}
                            />
                            {humidityQuery.isLoading ? (
                                <LoadingFallback message="Ładowanie danych..." />
                            ) : historicHumidities.length === 0 ? (
                                <p data-testid="no-readings" className="text-center text-sm text-gray-500">
                                    Brak odczytów w wybranym zakresie dat.
                                </p>
                            ) : (
                                <OneLineChart 
                                    chartData={historicHumidities}
                                    label="Wilgotność"
                                    color="#4aa3d6"
                                    yLabel="Wilgotność w %"
                                />
                            )}
                        </div>

                        <div className="flex flex-col gap-5 border border-[#aab9d4] p-5 rounded-lg">
                            <h2 className="text-center font-semibold tracking-tight text-xl">
                                Wykres historycznych wartości jakości powietrza
                            </h2>
                            <DatePickerWithRange
                                date={dateForAirQualities}
                                setDate={setDateForAirQualities}
                            />
                            {pm25Query.isLoading || pm10Query.isLoading ? (
                                <LoadingFallback message="Ładowanie danych..." />
                            ) : historicAirQuality.length === 0 ? (
                                <p data-testid="no-readings" className="text-center text-sm text-gray-500">
                                    Brak odczytów w wybranym zakresie dat.
                                </p>
                            ) : (
                                <AirQualityChart
                                    historicAirQuality={historicAirQuality}
                                />
                            )}
                        </div>

                        <div className="flex flex-col gap-5 border border-[#aab9d4] p-5 rounded-lg">
                            <h2 className="text-center font-semibold tracking-tight text-xl">
                                Wykres historycznych wartości opadów
                            </h2>
                            <DatePickerWithRange
                                date={dateForRains}
                                setDate={setDateForRains}
                            />
                            {rainQuery.isLoading ? (
                                <LoadingFallback message="Ładowanie danych..." />
                            ) : historicRain.length === 0 ? (
                                <p data-testid="no-readings" className="text-center text-sm text-gray-500">
                                    Brak odczytów w wybranym zakresie dat.
                                </p>
                            ) : (
                                <OneLineChart 
                                    chartData={historicRain}
                                    label="Opady (na godzinę)"
                                    color="#264D92"
                                    yLabel="Opady w mm/h"
                                />
                            )}
                        </div>
                    </>
                )}
            </div>
        </section>
    );
};

export default StatisticsView;
