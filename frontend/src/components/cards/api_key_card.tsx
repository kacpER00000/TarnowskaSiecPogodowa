"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@base-ui/react";
import { Key } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Status } from "@/components/ui/status";
import {
    ApiError,
    apiKeysApi,
    type ApiKeyDTO,
    type StationDTO,
} from "@/src/api";
import { useSession } from "@/src/providers/session_provider";

type ApiKeyCardProps = {
    apiKey: ApiKeyDTO;
    stations?: StationDTO[];
    ownerName?: string;
};

const ApiKeyCard = ({
    apiKey,
    stations = [],
    ownerName,
}: ApiKeyCardProps) => {
    const queryClient = useQueryClient();
    const { user } = useSession();
    const [expanded, setExpanded] = useState(false);
    const [now] = useState(() => Date.now());
    const [selectedStationId, setSelectedStationId] = useState<string | null>(
        null
    );

    const isOwner = user?.userId === apiKey.userId;
    const isAdmin = user?.role === "admin";
    const isRevoked = Boolean(apiKey.revokedAt);
    const isExpired = new Date(apiKey.expiresAt).getTime() <= now;
    const isActive = !isRevoked && !isExpired;

    const assignedStation = apiKey.stationId
        ? stations.find((s) => s.id === apiKey.stationId)
        : undefined;

    const assignableStations = stations.filter(
        (s) => s.owner?.userId === user?.userId && !s.active
    );

    const invalidateQueries = async () => {
        await Promise.all([
            queryClient.invalidateQueries({ queryKey: ["userApiKeys"] }),
            queryClient.invalidateQueries({ queryKey: ["adminApiKeys"] }),
            queryClient.invalidateQueries({ queryKey: ["userStations"] }),
            queryClient.invalidateQueries({ queryKey: ["adminStations"] }),
        ]);
    };

    const assignMutation = useMutation({
        mutationFn: (stationId: string) =>
            apiKeysApi.assignApiKey(apiKey.id, { stationId }),
        onSuccess: async () => {
            setSelectedStationId(null);
            await invalidateQueries();
        },
    });

    const revokeMutation = useMutation({
        mutationFn: () => apiKeysApi.revokeApiKey(apiKey.id),
        onSuccess: async () => {
            await invalidateQueries();
        },
    });

    const isPending = assignMutation.isPending || revokeMutation.isPending;
    const mutationError = assignMutation.error ?? revokeMutation.error;
    const errorMessage = mutationError
        ? mutationError instanceof ApiError
            ? mutationError.message
            : "Wystąpił błąd podczas operacji na kluczu API."
        : null;

    const statusLabel = isRevoked
        ? "Unieważniony"
        : isExpired
          ? "Wygasły"
          : "Aktywny";

    return (
        <div className="w-full rounded-xl bg-[#264D92] text-white">
            <div className="flex flex-col">
                <div
                    onClick={() => setExpanded((prev) => !prev)}
                    className="flex items-center gap-4 px-5 py-4 cursor-pointer"
                >
                    <Key
                        className="size-10 shrink-0 text-white"
                        strokeWidth={1.75}
                    />
                    <div className="flex flex-col gap-1">
                        <p className="text-lg font-bold tracking-tight">
                            Klucz #{apiKey.id.slice(-6)}
                        </p>
                        {ownerName && (
                            <p className="text-xs font-normal text-white/90">
                                Właściciel: {ownerName}
                            </p>
                        )}
                        <p className="text-xs font-normal text-white/90">
                            Wygasa:{" "}
                            {new Date(apiKey.expiresAt).toLocaleDateString(
                                "pl-PL"
                            )}
                        </p>
                        <div className="flex items-center gap-2 text-sm">
                            <Status
                                size="sm"
                                variant={isActive ? "success" : "destructive"}
                            />
                            <span className="text-xs font-normal text-white/90">
                                {statusLabel}
                            </span>
                        </div>
                    </div>
                </div>
                {expanded && (
                    <>
                        <div className="w-full border-t border-white/80 my-1" />
                        <div className="w-1/2 max-w-lg px-5 py-4">
                            <div className="flex flex-col gap-3">
                                {apiKey.stationId ? (
                                    <>
                                        <h2 className="text-base font-bold">
                                            Przypisana stacja
                                        </h2>
                                        <div className="flex flex-col bg-white p-3 rounded-lg">
                                            <div className="flex items-center bg-[#FFE200] rounded-lg gap-3 px-4 py-3">
                                                <div className="relative shrink-0">
                                                    <Image
                                                        src="/station_black.svg"
                                                        alt="station"
                                                        width={204}
                                                        height={248}
                                                        className="size-10 shrink-0 object-contain"
                                                        loading="eager"
                                                    />
                                                </div>
                                                <div className="text-black">
                                                    <p className="text-base font-bold tracking-tight">
                                                        {assignedStation?.name ??
                                                            `Stacja #${apiKey.stationId.slice(-6)}`}
                                                    </p>
                                                    {assignedStation?.mesh
                                                        ?.name && (
                                                        <p className="text-xs font-normal">
                                                            Mesh:{" "}
                                                            {
                                                                assignedStation
                                                                    .mesh.name
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                ) : isOwner && isActive ? (
                                    <>
                                        <h2 className="text-base font-bold">
                                            Przypisz do stacji
                                        </h2>
                                        {assignableStations.length > 0 ? (
                                            <>
                                                <RadioGroup
                                                    value={
                                                        selectedStationId ?? ""
                                                    }
                                                    onValueChange={(value) =>
                                                        setSelectedStationId(
                                                            typeof value ===
                                                                "string" &&
                                                                value !== ""
                                                                ? value
                                                                : null
                                                        )
                                                    }
                                                    className="flex flex-col gap-2.5 bg-white p-3 rounded-lg max-h-[180px] overflow-y-auto"
                                                >
                                                    {assignableStations.map(
                                                        (station) => (
                                                            <div
                                                                key={station.id}
                                                                className="flex items-center justify-between bg-[#FFE200] rounded-lg gap-3 px-4 py-3 shrink-0"
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    <div className="relative shrink-0">
                                                                        <Image
                                                                            src="/station_black.svg"
                                                                            alt="station"
                                                                            width={
                                                                                204
                                                                            }
                                                                            height={
                                                                                248
                                                                            }
                                                                            className="size-10 shrink-0 object-contain"
                                                                            loading="eager"
                                                                        />
                                                                    </div>
                                                                    <div className="text-black">
                                                                        <p className="text-base font-bold tracking-tight">
                                                                            {
                                                                                station.name
                                                                            }
                                                                        </p>
                                                                        {station
                                                                            .mesh
                                                                            ?.name && (
                                                                            <p className="text-xs font-normal">
                                                                                Mesh:{" "}
                                                                                {
                                                                                    station
                                                                                        .mesh
                                                                                        .name
                                                                                }
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                                <RadioGroupItem
                                                                    value={
                                                                        station.id
                                                                    }
                                                                    className="bg-white"
                                                                />
                                                            </div>
                                                        )
                                                    )}
                                                </RadioGroup>
                                                <Button
                                                    onClick={() => {
                                                        if (selectedStationId) {
                                                            assignMutation.mutate(
                                                                selectedStationId
                                                            );
                                                        }
                                                    }}
                                                    disabled={
                                                        isPending ||
                                                        !selectedStationId
                                                    }
                                                    className="w-fit bg-[#FFE200] hover:bg-[#d0b800] text-black text-center text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                                                >
                                                    {assignMutation.isPending
                                                        ? "Przypisywanie..."
                                                        : "Przypisz do stacji"}
                                                </Button>
                                            </>
                                        ) : (
                                            <p className="text-xs text-white/80">
                                                Brak dostępnych nieaktywnych
                                                stacji do przypisania.
                                            </p>
                                        )}
                                    </>
                                ) : (
                                    <p className="text-xs text-white/80">
                                        Klucz nie jest przypisany do żadnej
                                        stacji.
                                    </p>
                                )}

                                {errorMessage && (
                                    <p
                                        role="alert"
                                        className="text-xs text-[#FFE200]"
                                    >
                                        {errorMessage}
                                    </p>
                                )}

                                {(isOwner || isAdmin) && !isRevoked && (
                                    <Button
                                        onClick={() => revokeMutation.mutate()}
                                        disabled={isPending}
                                        className="w-fit bg-red-700 hover:bg-red-800 text-white text-center text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {revokeMutation.isPending
                                            ? "Dezaktywowanie..."
                                            : "Dezaktywuj klucz"}
                                    </Button>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default ApiKeyCard;
