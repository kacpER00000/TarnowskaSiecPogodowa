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
import { useMap, type GeoCoordinates } from "@/src/hooks/use_map";

const EMPTY_STATIONS: GeoCoordinates[] = [];

const mockMeshes = [
    { id: "1", name: "Tarnów - Północ" },
    { id: "2", name: "Tarnów - Północ" },
];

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

const AddStationDialog = () => {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [latitude, setLatitude] = useState("");
    const [longitude, setLongitude] = useState("");
    const [elevation, setElevation] = useState("");
    const [selectedMesh, setSelectedMesh] = useState(mockMeshes[0]?.id ?? "");

    const handleSelectLocation = useCallback((latlng: LatLng) => {
        setLatitude(latlng.lat.toFixed(6));
        setLongitude(latlng.lng.toFixed(6));
    }, []);

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        // TODO: podpiąć wywołanie API dodawania stacji
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
                render={
                    <Button className="bg-[#264D92] hover:bg-[#20407a] text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 shrink-0">
                        Dodaj stacje
                    </Button>
                }
            />
            <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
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
                            className="flex flex-col gap-2.5 border border-gray-200 p-3 rounded-lg max-w-md w-full mx-auto"
                        >
                            {mockMeshes.map((mesh) => (
                                <label
                                    key={mesh.id}
                                    className="flex items-center justify-between bg-[#FFE200] rounded-lg gap-3 px-4 py-3 cursor-pointer"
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

                    <DialogFooter>
                        <Button
                            type="submit"
                            className="bg-[#264D92] hover:bg-[#20407a] text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 shrink-0"
                        >
                            Dodaj stacje
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default AddStationDialog;
