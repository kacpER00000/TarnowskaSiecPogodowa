"use client";
import Image from "next/image";
import { useState } from "react";
import { Button, Input } from "@base-ui/react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
    ApiError,
    type MeshDTO,
    type StationDTO,
    stationsApi,
    type UpdateStationRequest,
} from "@/src/api";
import { Status } from "@/components/ui/status";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type StationCardProps = {
    station: StationDTO;
    meshes: MeshDTO[];
};

const StationCard = ({ station, meshes }: StationCardProps) => {
    const queryClient = useQueryClient();
    const [name, setName] = useState(station.name);
    const [latitude, setLatitude] = useState(String(station.lat));
    const [longitude, setLongitude] = useState(String(station.lng));
    const [elevation, setElevation] = useState(String(station.elevation));
    const [selectedMeshId, setSelectedMeshId] = useState<string | null>(null);
    const [validationError, setValidationError] = useState<string | null>(null);

    const [expanded, setExpanded] = useState(false);
    const availableMeshes = meshes.filter((m) => m.id !== station.mesh?.id);

    const invalidateStations = async () => {
        await Promise.all([
            queryClient.invalidateQueries({ queryKey: ["userStations"] }),
            queryClient.invalidateQueries({ queryKey: ["adminStations"] }),
        ]);
    };

    const updateMutation = useMutation({
        mutationFn: (payload: UpdateStationRequest) =>
            stationsApi.updateStation(station.id, payload),
        onSuccess: async () => {
            setSelectedMeshId(null);
            setValidationError(null);
            await invalidateStations();
        },
    });

    const deleteMutation = useMutation({
        mutationFn: () => stationsApi.deleteStation(station.id),
        onSuccess: async () => {
            await invalidateStations();
        },
    });

    const isPending = updateMutation.isPending || deleteMutation.isPending;

    const handleUpdateStation = () => {
        const parsedLat = Number(latitude);
        const parsedLng = Number(longitude);
        const parsedElevation = Number(elevation);

        if (
            !name.trim() ||
            latitude.trim() === "" ||
            longitude.trim() === "" ||
            elevation.trim() === "" ||
            !Number.isFinite(parsedLat) ||
            !Number.isFinite(parsedLng) ||
            !Number.isFinite(parsedElevation)
        ) {
            setValidationError("Uzupełnij poprawnie nazwę oraz pola liczbowe.");
            return;
        }

        setValidationError(null);

        const updateStationRequest: UpdateStationRequest = {
            name: name.trim(),
            lat: parsedLat,
            lng: parsedLng,
            elevation: parsedElevation,
            ...(selectedMeshId ? { meshId: selectedMeshId } : {}),
        };

        updateMutation.mutate(updateStationRequest);
    };

    const mutationError = updateMutation.error ?? deleteMutation.error;
    const errorMessage =
        validationError ??
        (mutationError
            ? mutationError instanceof ApiError
                ? mutationError.message
                : "Wystąpił błąd podczas zapisu zmian."
            : null);

    return (
        <div
            data-testid="station-card"
            className="w-full rounded-xl bg-[#264D92] text-white"
        >
            <div className="flex flex-col">
                <div
                    onClick={() => setExpanded((prev) => !prev)}
                    className="flex items-center gap-4 px-5 py-4 cursor-pointer"
                >
                    <div className="relative shrink-0">
                        <Image
                            src="/station.png"
                            alt="station"
                            width={204}
                            height={248}
                            className="size-12 shrink-0 object-contain"
                            loading="eager"
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <p className="text-lg font-bold tracking-tight">{station.name}</p>
                        {station.owner?.login && (
                            <p className="text-xs font-normal text-white/90">
                                Właściciel: {station.owner.login}
                            </p>
                        )}
                        {station.mesh?.name && (
                            <p className="text-xs font-normal text-white/90">
                                Mesh: {station.mesh.name}
                            </p>
                        )}
                        <div className="flex items-center gap-2 text-sm">
                            <Status size="sm" variant={station.active ? "success" : "destructive"} />
                            <span className="text-xs font-normal text-white/90">
                                {station.active ? "Aktywna" : "Nieaktywna"}
                            </span>
                        </div>
                    </div>
                </div>
                {expanded && (
                    <>
                        <div className="w-full border-t border-white/80 my-1" />
                        <div className="w-1/2 max-w-lg px-6 py-4">
                            <div className="flex flex-col gap-3">
                                <div className="flex flex-col gap-1">
                                    <p className="text-sm font-medium">Nazwa</p>
                                    <div className="px-3 py-2 bg-white text-black rounded-lg">
                                        <Input
                                            value={name}
                                            disabled={isPending}
                                            onChange={(e) => setName(e.target.value)}
                                            className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <p className="text-sm font-medium">Szerokość geograficzna</p>
                                    <div className="px-3 py-2 bg-white text-black rounded-lg">
                                        <Input
                                            type="number"
                                            step="any"
                                            value={latitude}
                                            disabled={isPending}
                                            onChange={(e) => setLatitude(e.target.value)}
                                            className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <p className="text-sm font-medium">Długość geograficzna</p>
                                    <div className="px-3 py-2 bg-white text-black rounded-lg">
                                        <Input
                                            type="number"
                                            step="any"
                                            value={longitude}
                                            disabled={isPending}
                                            onChange={(e) => setLongitude(e.target.value)}
                                            className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <p className="text-sm font-medium">Wysokość n.p.m</p>
                                    <div className="px-3 py-2 bg-white text-black rounded-lg">
                                        <Input
                                            type="number"
                                            step="any"
                                            value={elevation}
                                            disabled={isPending}
                                            onChange={(e) => setElevation(e.target.value)}
                                            className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                                        />
                                    </div>
                                </div>
                                {availableMeshes.length > 0 && (
                                    <>
                                        <h2 className="text-base font-bold pt-1">
                                            {station.mesh ? "Zmień mesh" : "Dodaj do mesh"}
                                        </h2>
                                        <RadioGroup
                                            value={selectedMeshId ?? ""}
                                            onValueChange={(value) =>
                                                setSelectedMeshId(
                                                    typeof value === "string" && value !== "" ? value : null
                                                )
                                            }
                                            className="flex flex-col gap-2.5 bg-white p-3 rounded-lg max-h-[150px] overflow-y-auto"
                                        >
                                            {availableMeshes.map((mesh) => (
                                                <div
                                                    key={mesh.id}
                                                    className="flex items-center justify-between bg-[#FFE200] rounded-lg gap-3 px-4 py-3 shrink-0"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="relative shrink-0">
                                                            <Image
                                                                src="/mesh_black.svg"
                                                                alt="mesh"
                                                                width={204}
                                                                height={248}
                                                                className="size-10 shrink-0 object-contain"
                                                                loading="eager"
                                                            />
                                                        </div>
                                                        <div className="text-black">
                                                            <p className="text-base font-bold tracking-tight">
                                                                {mesh.name}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <RadioGroupItem value={mesh.id} className="bg-white" />
                                                </div>
                                            ))}
                                        </RadioGroup>
                                    </>
                                )}
                                {errorMessage && (
                                    <p role="alert" className="text-xs text-[#FFE200]">
                                        {errorMessage}
                                    </p>
                                )}
                                <div className="flex items-center gap-3 pt-1">
                                    <Button
                                        onClick={handleUpdateStation}
                                        disabled={isPending}
                                        className="w-fit bg-[#FFE200] hover:bg-[#d0b800] text-black text-center text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {updateMutation.isPending ? "Zapisywanie..." : "Aktualizuj"}
                                    </Button>
                                    {station.active && (
                                        <Button
                                            onClick={() => deleteMutation.mutate()}
                                            disabled={isPending}
                                            className="w-fit bg-red-700 hover:bg-red-800 text-white text-center text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                                        >
                                            {deleteMutation.isPending ? "Usuwanie..." : "Usuń stacje"}
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default StationCard;
