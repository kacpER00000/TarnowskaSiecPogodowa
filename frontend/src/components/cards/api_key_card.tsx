"use client";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@base-ui/react";
import { Key } from "lucide-react";

type ApiKeyCardProps = {
    keyName: string;
    ownerName?: string;
};

const ApiKeyCard = ({ keyName, ownerName }: ApiKeyCardProps) => {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="w-full rounded-xl bg-[#264D92] text-white cursor-pointer">
            <div className="flex flex-col">
                <div
                    onClick={() => setExpanded((prev) => !prev)}
                    className="flex items-center gap-4 px-5 py-4"
                >
                    <Key className="size-10 shrink-0 text-white" strokeWidth={1.75} />
                    <div>
                        <p className="text-lg font-bold tracking-tight">{keyName}</p>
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
                        <div className="w-1/2 max-w-lg px-5 py-4">
                            <div className="flex flex-col gap-3">
                                <h2 className="text-base font-bold">Przypisana stacja</h2>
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
                                                Tarnów - Traugutta
                                            </p>
                                            <p className="text-xs font-normal">
                                                Mesh: Tarnów - Północ
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <Button className="w-fit bg-red-700 hover:bg-red-800 text-white text-center text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200">
                                    Dezaktywuj klucz
                                </Button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default ApiKeyCard;
