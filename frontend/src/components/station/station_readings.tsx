"use client"

import { Status } from "@/components/ui/status";
import { ReadingDTO, readingsApi } from "@/src/api";
import WeatherList from "@/src/components/weather/weather_list";
import { socket } from "@/src/socket";
import { format } from "date-fns";
import { useEffect, useState } from "react";

type StationReadingsProps = {
    stationId: string;
}

const StationReadingsView = ({stationId}: StationReadingsProps) => {
    const [latestReadings, setLatestReadings] = useState<ReadingDTO | undefined>(undefined);
    const [isConnected, setIsConnected] = useState(false);
    const [transport, setTransport] = useState("N/A");

    useEffect(() => {
        readingsApi.getLatestReadingByStationId(stationId).then(setLatestReadings);
        if (socket.connected) {
            onConnect();
        }

        function onConnect() {
            setIsConnected(true);
            setTransport(socket.io.engine.transport.name);

            socket.io.engine.on("upgrade", (transport) => {
                setTransport(transport.name);
            });
        }

        function onDisconnect() {
            setIsConnected(false);
            setTransport("N/A");
        }

        socket.on("connect", onConnect);
        socket.on("disconnect", onDisconnect);
        console.log("WEBSOCKET: POŁĄCZONO");

        return () => {
            socket.off("connect", onConnect);
            socket.off("disconnect", onDisconnect);
            console.log("WEBSOCKET: ROZŁĄCZONO");
        };
    }, []);

    useEffect(() => {
        if(!isConnected || !stationId) { return; }
        socket.emit("join-station", stationId);

        function onNewReading(data: ReadingDTO) {
            setLatestReadings(data);
        }
        socket.on("reading", onNewReading);

        console.log("Dołączono do pokoju stacji", stationId);
        return () => {
            socket.emit("leave-station", stationId);
            socket.off("reading", onNewReading);
            console.log("Rozłączono z pokoju stacji", stationId);
        }

    }, [stationId, isConnected])

    return (
        <section className="flex flex-col flex-1 gap-4 p-6">
            <div className="w-full text-center text-black border-b border-gray-200 pb-4">
                <h1 className="text-2xl font-semibold">Tarnów - Traugutta</h1>
                {latestReadings && <p>Ostatni odczyt: {format(new Date(latestReadings.createdAt), "HH:mm dd-MM-yyyy")}</p>}
            </div>
            <WeatherList reading={latestReadings} />
        </section>
    );
}

export default StationReadingsView;