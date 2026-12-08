"use client";
import Image from "next/image";
import { useState } from "react";
import { Button, Input } from "@base-ui/react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type StationCardProps = {
    stationName: string;
    ownerName?: string;
};

const StationCard = ({ stationName, ownerName }: StationCardProps) => {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="w-full rounded-xl bg-[#264D92] text-white cursor-pointer">
            <div className="flex flex-col">
                <div
                    onClick={() => setExpanded((prev) => !prev)}
                    className="flex items-center gap-4 px-5 py-4"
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
                    <div>
                        <p className="text-lg font-bold tracking-tight">{stationName}</p>
                        {ownerName && (
                            <p className="text-xs font-normal text-white/90">
                                Właściciel: {ownerName}
                            </p>
                        )}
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
                                        <Input className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none" />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <p className="text-sm font-medium">Szerokość geograficzna</p>
                                    <div className="px-3 py-2 bg-white text-black rounded-lg">
                                        <Input className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none" />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <p className="text-sm font-medium">Długość geograficzna</p>
                                    <div className="px-3 py-2 bg-white text-black rounded-lg">
                                        <Input className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none" />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <p className="text-sm font-medium">Wysokość n.p.m</p>
                                    <div className="px-3 py-2 bg-white text-black rounded-lg">
                                        <Input className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none" />
                                    </div>
                                </div>
                                <h2 className="text-base font-bold pt-1">Zmień mesh</h2>
                                <RadioGroup className="flex flex-col gap-2.5 bg-white p-3 rounded-lg">
                                    <div className="flex items-center justify-between bg-[#FFE200] rounded-lg gap-3 px-4 py-3">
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
                                                <p className="text-base font-bold tracking-tight">Tarnów - Północ</p>
                                            </div>
                                        </div>
                                        <RadioGroupItem value="1" className="bg-white" />
                                    </div>
                                    <div className="flex items-center justify-between bg-[#FFE200] rounded-lg gap-3 px-4 py-3">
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
                                                <p className="text-base font-bold tracking-tight">Tarnów - Północ</p>
                                            </div>
                                        </div>
                                        <RadioGroupItem value="2" className="bg-white" />
                                    </div>
                                </RadioGroup>
                                <div className="flex items-center gap-3 pt-1">
                                    <Button className="w-fit bg-[#FFE200] hover:bg-[#d0b800] text-black text-center text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200">
                                        Aktualizuj
                                    </Button>
                                    <Button className="w-fit bg-red-700 hover:bg-red-800 text-white text-center text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200">
                                        Usuń stacje
                                    </Button>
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
