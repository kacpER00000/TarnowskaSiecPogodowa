"use client"

import {useState} from "react";
import {Drawer, DrawerTrigger, DrawerContent, DrawerClose, DrawerFooter} from "@/components/ui/drawer";
import {Button} from "@base-ui/react";
import {Menu, X} from "lucide-react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import Image from "next/image";
import {useQuery} from "@tanstack/react-query";
import {useSession} from "@/src/providers/session_provider";

const Sidebar = () => {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();
    const [prevPathname, setPrevPathname] = useState(pathname);
    const { user } = useSession();

    if(pathname !== prevPathname){
        setPrevPathname(pathname);
        setOpen(false);
    }

    return(
        <Drawer
            open={open}
            onOpenChange={setOpen}
            swipeDirection="left"
        >
            <div className="bg-white flex flex-col border">
                <DrawerTrigger render={
                    <Button className="self-start flex flex-col bg-white p-3 border border-gray-300 rounded-lg m-3">
                        <Menu className="text-black" />
                    </Button>
                }/>
            </div>
            <DrawerContent>
                <div className="p-3 bg-white">
                    <DrawerClose render={
                        <Button className="flex justify-center items-center p-3 bg-white border border-gray-300 rounded-lg">
                            <X className="text-black" />
                        </Button>
                    } />
                </div>
                <hr/>
                <div className="flex flex-col items-center gap-2 flex-1 p-3 bg-white">
                    <Link href="/" className="group flex w-full justify-center px-6 hover:bg-[#264D92] duration-200 py-2 rounded-lg">
                        <p className="group-hover:text-white font-medium text-base text-black text-center">
                            Aktualna pogoda
                        </p>
                    </Link>
                    <Link href="/forecast" className="group flex w-full justify-center px-6 hover:bg-[#264D92] duration-200 py-2 rounded-lg">
                        <p className="group-hover:text-white font-medium text-base text-black text-center">
                            Prognoza pogody
                        </p>
                    </Link>
                    {user && <Link href="/statistics"
                           className="group flex w-full justify-center px-6 hover:bg-[#264D92] duration-200 py-2 rounded-lg">
                        <p className="group-hover:text-white font-medium text-base text-black text-center">
                            Statystyki pogodowe
                        </p>
                    </Link>}
                    {user && <Link href="/meshes" className="group flex w-full justify-center px-6 hover:bg-[#264D92] duration-200 py-2 rounded-lg">
                        <p className="group-hover:text-white font-medium text-base text-black text-center">
                            Lista mesh
                        </p>
                    </Link>}
                    {user && <Link href="/stations" className="group flex w-full justify-center px-6 hover:bg-[#264D92] duration-200 py-2 rounded-lg">
                        <p className="group-hover:text-white font-medium text-base text-black text-center">
                            Lista stacji
                        </p>
                    </Link>}
                    {user && <Link href="/stations/map" className="group flex w-full justify-center px-6 hover:bg-[#264D92] duration-200 py-2 rounded-lg">
                        <p className="group-hover:text-white font-medium text-base text-black text-center">
                            Mapa stacji
                        </p>
                    </Link>}
                </div>
                <div className="w-full mx-auto">
                    <DrawerFooter>
                        <div className="flex items-center justify-center gap-2">
                            <div className="relative">
                                <Image
                                    src="/tarnów.png"
                                    alt="Logo Tarnów"
                                    width={204}
                                    height={248}
                                    className="h-12 w-auto object-contain"
                                    loading="eager"
                                />
                            </div>
                        </div>
                        <p className="text-[#264D92] text-center font-slab font-bold leading-tight">
                            Tarnowska Sieć Pogodowa
                        </p>
                    </DrawerFooter>
                </div>
            </DrawerContent>
        </Drawer>
    );
}

export default Sidebar;