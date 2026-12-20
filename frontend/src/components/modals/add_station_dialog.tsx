"use client";

import { useCallback, useState, type FormEvent } from "react";
import Image from "next/image";
import type { LatLng } from "leaflet";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useMap  } from "@/src/hooks/use_map";
import {
    ApiError,
    type AddStationRequest,
    type MeshDTO,
    stationsApi,
    StationDTO,
} from "@/src/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const EMPTY_STATIONS: StationDTO[] = [];

type StationLocationPickerProps = {
    onSelectLocation: (latlng: LatLng) => void;
};

const StationLocationPicker = ({ onSelectLocation }: StationLocationPickerProps) => {
    const { mapContainerRef, loading, error } = useMap({
        stations: EMPTY_STATIONS,
        addMarkerAction: onSelectLocation,
    });

    return (
        <div className="flex flex-col gap-2 h-full">
            <Label>Wybierz lokalizację</Label>
            {error && <p className="text-xs text-red-500">{error}</p>}
            <div className="relative flex-1 min-h-[260px] w-full rounded-lg overflow-hidden border border-gray-200">
                {loading && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 text-xs text-gray-500">
                        Ładowanie mapy...
                    </div>
                )}
                <div ref={mapContainerRef} className="w-full h-full min-h-[260px] z-0" />
            </div>
        </div>
    );
};

type AddStationDialogProps = {
    meshes: MeshDTO[];
}

const AddStationDialog = ({meshes}: AddStationDialogProps) => {
    const queryClient = useQueryClient();
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [latitude, setLatitude] = useState("");
    const [longitude, setLongitude] = useState("");
    const [elevation, setElevation] = useState("");
    const [selectedMesh, setSelectedMesh] = useState(meshes[0]?.id ?? "");
    const [validationError, setValidationError] = useState<string | null>(null);

    const handleSelectLocation = useCallback((latlng: LatLng) => {
        setLatitude(latlng.lat.toFixed(6));
        setLongitude(latlng.lng.toFixed(6));
    }, []);

    const addStationMutation = useMutation({
        mutationFn: (payload: AddStationRequest) =>
            stationsApi.createStation(payload),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["userStations"] }),
                queryClient.invalidateQueries({ queryKey: ["adminStations"] }),
                queryClient.invalidateQueries({ queryKey: ["userMeshes"] }),
                queryClient.invalidateQueries({ queryKey: ["adminMeshes"] }),
                queryClient.invalidateQueries({ queryKey: ["meshes"] }),
            ]);
            setValidationError(null);
            setOpen(false);
            setName("");
            setLatitude("");
            setLongitude("");
            setElevation("");
            setSelectedMesh(meshes[0]?.id ?? "");
        },
    });

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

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

        if (!selectedMesh) {
            setValidationError("Wybierz sieć mesh dla stacji.");
            return;
        }

        setValidationError(null);
        addStationMutation.mutate({
            name: name.trim(),
            lat: parsedLat,
            lng: parsedLng,
            elevation: parsedElevation,
            meshId: selectedMesh,
        });
    };

    const errorMessage =
        validationError ??
        (addStationMutation.isError
            ? addStationMutation.error instanceof ApiError
                ? addStationMutation.error.message
                : "Nie udało się dodać stacji."
            : null);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
                render={
                    <Button
                        data-testid="add-station-dialog-open"
                        className="bg-[#264D92] hover:bg-[#20407a] text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 shrink-0"
                    >
                        Dodaj stacje
                    </Button>
                }
            />
            <DialogContent
                data-testid="add-station-dialog-opened"
                className="sm:max-w-3xl max-h-[90vh] overflow-y-auto"
            >
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <DialogHeader>
                        <DialogTitle>Dodaj stacje</DialogTitle>
                    </DialogHeader>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FieldGroup className="gap-3">
                            <Field>
                                <Label htmlFor="station-name">Nazwa</Label>
                                <Input
                                    id="station-name"
                                    name="name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </Field>
                            <Field>
                                <Label htmlFor="station-latitude">Szerokość geograficzna</Label>
                                <Input
                                    id="station-latitude"
                                    name="latitude"
                                    value={latitude}
                                    onChange={(e) => setLatitude(e.target.value)}
                                />
                            </Field>
                            <Field>
                                <Label htmlFor="station-longitude">Długość geograficzna</Label>
                                <Input
                                    id="station-longitude"
                                    name="longitude"
                                    value={longitude}
                                    onChange={(e) => setLongitude(e.target.value)}
                                />
                            </Field>
                            <Field>
                                <Label htmlFor="station-elevation">Wysokość n.p.m</Label>
                                <Input
                                    id="station-elevation"
                                    name="elevation"
                                    value={elevation}
                                    onChange={(e) => setElevation(e.target.value)}
                                />
                            </Field>
                        </FieldGroup>

                        {open && (
                            <StationLocationPicker
                                onSelectLocation={handleSelectLocation}
                            />
                        )}
                    </div>

                    <div className="w-full border-t border-gray-200" />

                    <div className="flex flex-col gap-2.5">
                        <Label className="text-center justify-center text-sm font-semibold">
                            Mesh
                        </Label>
                        <RadioGroup
                            value={selectedMesh}
                            onValueChange={(value) => setSelectedMesh(String(value))}
                            className="flex flex-col gap-2.5 border border-gray-200 p-3 rounded-lg max-w-md w-full mx-auto max-h-[200px] overflow-y-auto"
                        >
                            {meshes.map((mesh) => (
                                <label
                                    key={mesh.id}
                                    className="flex items-center justify-between bg-[#FFE200] rounded-lg gap-3 px-4 py-3 cursor-pointer shrink-0"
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
                                        <p className="text-base font-bold tracking-tight text-black">
                                            {mesh.name}
                                        </p>
                                    </div>
                                    <RadioGroupItem value={mesh.id} className="bg-white" />
                                </label>
                            ))}
                        </RadioGroup>
                    </div>

                    {errorMessage && (
                        <p role="alert" className="text-xs text-red-600 text-center">
                            {errorMessage}
                        </p>
                    )}

                    <DialogFooter>
                        <Button
                            data-testid="add-station-button"
                            type="submit"
                            disabled={addStationMutation.isPending}
                            className="bg-[#264D92] hover:bg-[#20407a] text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {addStationMutation.isPending
                                ? "Dodawanie..."
                                : "Dodaj stacje"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default AddStationDialog;
