"use client";

import Image from "next/image";
import { useState } from "react";
import { Button, Input } from "@base-ui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
    ApiError,
    type MeshDTO,
    meshesApi,
    type StationDTO,
    type UpdateMeshRequest,
} from "@/src/api";

type MeshCardProps = {
    mesh: MeshDTO;
    stations?: StationDTO[];
    ownerName?: string;
};

const MeshCard = ({ mesh, stations = [], ownerName }: MeshCardProps) => {
    const queryClient = useQueryClient();
    const [expanded, setExpanded] = useState(false);
    const [name, setName] = useState(mesh.name);
    const [description, setDescription] = useState(mesh.description);
    const [selectedStationIds, setSelectedStationIds] = useState<string[]>([]);
    const [validationError, setValidationError] = useState<string | null>(null);

    const meshStations = stations.filter((s) => s.mesh?.id === mesh.id);

    const invalidateQueries = async () => {
        await Promise.all([
            queryClient.invalidateQueries({ queryKey: ["meshes"] }),
            queryClient.invalidateQueries({ queryKey: ["userMeshes"] }),
            queryClient.invalidateQueries({ queryKey: ["adminMeshes"] }),
            queryClient.invalidateQueries({ queryKey: ["userStations"] }),
            queryClient.invalidateQueries({ queryKey: ["adminStations"] }),
            queryClient.invalidateQueries({ queryKey: ["userApiKeys"] }),
            queryClient.invalidateQueries({ queryKey: ["adminApiKeys"] }),
        ]);
    };

    const updateMutation = useMutation({
        mutationFn: (payload: UpdateMeshRequest) =>
            meshesApi.updateMesh(mesh.id, payload),
        onSuccess: async () => {
            setValidationError(null);
            await invalidateQueries();
        },
    });

    const deleteMeshMutation = useMutation({
        mutationFn: () => meshesApi.deleteMesh(mesh.id),
        onSuccess: async () => {
            await invalidateQueries();
        },
    });

    const deleteStationsMutation = useMutation({
        mutationFn: (stationIds: string[]) =>
            meshesApi.deleteStationsFromMesh(mesh.id, stationIds),
        onSuccess: async () => {
            setSelectedStationIds([]);
            await invalidateQueries();
        },
    });

    const isPending =
        updateMutation.isPending ||
        deleteMeshMutation.isPending ||
        deleteStationsMutation.isPending;

    const handleUpdateMesh = () => {
        if (!name.trim() || !description.trim()) {
            setValidationError("Nazwa oraz opis są wymagane.");
            return;
        }
        setValidationError(null);
        updateMutation.mutate({
            name: name.trim(),
            description: description.trim(),
        });
    };

    const toggleStationSelection = (stationId: string, checked: boolean) => {
        setSelectedStationIds((prev) =>
            checked
                ? prev.includes(stationId)
                    ? prev
                    : [...prev, stationId]
                : prev.filter((id) => id !== stationId)
        );
    };

    const mutationError =
        updateMutation.error ??
        deleteMeshMutation.error ??
        deleteStationsMutation.error;
    const errorMessage =
        validationError ??
        (mutationError
            ? mutationError instanceof ApiError
                ? mutationError.message
                : "Wystąpił błąd podczas zapisu zmian."
            : null);

    return (
        <div
            data-testid="mesh-card"
            className="w-full rounded-xl bg-[#264D92] text-white"
        >
            <div className="flex flex-col">
                <div
                    onClick={() => setExpanded((prev) => !prev)}
                    className="flex items-center gap-4 px-5 py-4 cursor-pointer"
                >
                    <div className="relative shrink-0">
                        <Image
                            src="/mesh.png"
                            alt="mesh"
                            width={204}
                            height={248}
                            className="size-12 shrink-0 object-contain"
                            loading="eager"
                        />
                    </div>
                    <div className="flex flex-col gap-0.5">
                        <p className="text-lg font-bold tracking-tight">
                            {mesh.name}
                        </p>
                        {(ownerName ?? mesh.owner?.login) && (
                            <p className="text-xs font-normal text-white/90">
                                Właściciel: {ownerName ?? mesh.owner?.login}
                            </p>
                        )}
                        <p className="text-xs font-normal text-white/80">
                            Liczba stacji: {meshStations.length}
                        </p>
                    </div>
                </div>
                {expanded && (
                    <div data-testid="mesh-card-expanded">
                        <div className="w-full border-t border-white/80 my-1" />
                        <div className="w-1/2 max-w-lg px-6 py-4">
                            <div className="flex flex-col gap-3">
                                <div className="flex flex-col gap-1">
                                    <label
                                        htmlFor={`mesh-name-${mesh.id}`}
                                        className="text-sm font-medium"
                                    >
                                        Nazwa
                                    </label>
                                    <div className="px-3 py-2 bg-white text-black rounded-lg">
                                        <Input
                                            id={`mesh-name-${mesh.id}`}
                                            value={name}
                                            disabled={isPending}
                                            onChange={(e) =>
                                                setName(e.target.value)
                                            }
                                            className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label
                                        htmlFor={`mesh-description-${mesh.id}`}
                                        className="text-sm font-medium"
                                    >
                                        Opis
                                    </label>
                                    <div className="p-2 bg-white text-black rounded-lg">
                                        <Textarea
                                            id={`mesh-description-${mesh.id}`}
                                            value={description}
                                            disabled={isPending}
                                            onChange={(e) =>
                                                setDescription(e.target.value)
                                            }
                                            className="w-full min-h-20 text-sm border-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                                        />
                                    </div>
                                </div>

                                {errorMessage && (
                                    <p
                                        role="alert"
                                        className="text-xs text-[#FFE200]"
                                    >
                                        {errorMessage}
                                    </p>
                                )}

                                <div className="flex items-center gap-3 pt-1">
                                    <Button
                                        data-testid="update-mesh-button"
                                        onClick={handleUpdateMesh}
                                        disabled={isPending}
                                        className="w-fit bg-[#FFE200] hover:bg-[#d0b800] text-black text-center text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {updateMutation.isPending
                                            ? "Zapisywanie..."
                                            : "Aktualizuj"}
                                    </Button>
                                    <Button
                                        data-testid="delete-mesh-button"
                                        onClick={() =>
                                            deleteMeshMutation.mutate()
                                        }
                                        disabled={isPending}
                                        className="w-fit text-center bg-red-700 hover:bg-red-800 text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {deleteMeshMutation.isPending
                                            ? "Usuwanie..."
                                            : "Usuń mesh"}
                                    </Button>
                                </div>
                            </div>

                            <div className="w-full border-t border-white/80 my-4" />
                            <div className="flex flex-col gap-3">
                                <h2 className="text-base font-bold">
                                    Usuń stacje z mesh
                                </h2>
                                {meshStations.length > 0 ? (
                                    <>
                                        <div className="flex flex-col gap-2.5 bg-white p-3 rounded-lg max-h-[200px] overflow-y-auto">
                                            {meshStations.map((station) => (
                                                <div
                                                    key={station.id}
                                                    className="flex items-center justify-between bg-[#FFE200] rounded-lg gap-3 px-4 py-3 shrink-0"
                                                >
                                                    <div className="flex items-center gap-3">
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
                                                                {station.name}
                                                            </p>
                                                            {station.owner
                                                                ?.login && (
                                                                <p className="text-xs font-normal">
                                                                    Właściciel:{" "}
                                                                    {
                                                                        station
                                                                            .owner
                                                                            .login
                                                                    }
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <Checkbox
                                                        checked={selectedStationIds.includes(
                                                            station.id
                                                        )}
                                                        disabled={isPending}
                                                        onCheckedChange={(
                                                            checked
                                                        ) =>
                                                            toggleStationSelection(
                                                                station.id,
                                                                Boolean(checked)
                                                            )
                                                        }
                                                        className="bg-white"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                        <Button
                                            data-testid="delete-station-from-mesh-button"
                                            onClick={() => {
                                                if (
                                                    selectedStationIds.length >
                                                    0
                                                ) {
                                                    deleteStationsMutation.mutate(
                                                        selectedStationIds
                                                    );
                                                }
                                            }}
                                            disabled={
                                                isPending ||
                                                selectedStationIds.length === 0
                                            }
                                            className="w-fit text-center bg-red-700 hover:bg-red-800 text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                                        >
                                            {deleteStationsMutation.isPending
                                                ? "Usuwanie..."
                                                : "Usuń stacje"}
                                        </Button>
                                    </>
                                ) : (
                                    <p className="text-xs text-white/80">
                                        Brak stacji przypisanych do tego mesha.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MeshCard;
