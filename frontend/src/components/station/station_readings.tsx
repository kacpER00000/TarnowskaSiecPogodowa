"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { type ReadingDTO, readingsApi, stationsApi } from "@/src/api";
import WeatherList from "@/src/components/weather/weather_list";
import { socket } from "@/src/socket";

type StationReadingsProps = {
    stationId: string;
};

const StationReadingsView = ({ stationId }: StationReadingsProps) => {
    const [latestReading, setLatestReading] = useState<ReadingDTO | undefined>(
        undefined
    );
    const [isConnected, setIsConnected] = useState(false);

    const { data: station } = useQuery({
        queryKey: ["station", stationId],
        queryFn: () => stationsApi.getStationById(stationId),
        enabled: Boolean(stationId),
    });

    useEffect(() => {
        if (!stationId) return;
        let isMounted = true;

        readingsApi
            .getLatestReadingByStationId(stationId)
            .then((reading) => {
                if (isMounted) {
                    setLatestReading(reading);
                }
            })
            .catch(() => {});

        return () => {
            isMounted = false;
        };
    }, [stationId]);

    useEffect(() => {
        function handleConnect() {
            setIsConnected(true);
        }

        function handleDisconnect() {
            setIsConnected(false);
        }

        if (socket.connected) {
            handleConnect();
        }

        socket.on("connect", handleConnect);
        socket.on("disconnect", handleDisconnect);

        return () => {
            socket.off("connect", handleConnect);
            socket.off("disconnect", handleDisconnect);
        };
    }, []);

    useEffect(() => {
        if (!isConnected || !stationId) return;
        socket.emit("join-station", stationId);

        function handleNewReading(data: ReadingDTO) {
            setLatestReading(data);
        }

        socket.on("reading", handleNewReading);

        return () => {
            socket.emit("leave-station", stationId);
            socket.off("reading", handleNewReading);
        };
    }, [stationId, isConnected]);

    return (
        <section className="flex flex-col flex-1 gap-4 p-6">
            <div className="w-full text-center text-black border-b border-gray-200 pb-4">
                <h1 className="text-2xl font-semibold">
                    {station?.name ?? "Stacja pogodowa"}
                </h1>
                {latestReading && (
                    <p>
                        Ostatni odczyt:{" "}
                        {format(
                            new Date(latestReading.createdAt),
                            "HH:mm dd-MM-yyyy"
                        )}
                    </p>
                )}
            </div>
            <WeatherList reading={latestReading} />
        </section>
    );
};

export default StationReadingsView;
