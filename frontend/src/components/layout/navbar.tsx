"use client"

import Image from "next/image";
import Link from "next/link";
import {useSession} from "@/src/providers/session_provider";
import {User} from "lucide-react";
import {useState} from "react";

const Navbar = () => {
    const [expanded, setExpanded] = useState(false);
    const { user, logout } = useSession();
    return(
        <header className={`flex flex-col w-full`}>
            <div className="flex flex-1 px-5 py-2.5 bg-[#264D92] justify-between items-center">
                <Link href="/" className="flex gap-3 justify-center items-center">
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
                    <div className="flex flex-col text-white font-slab font-bold leading-tight">
                        <span>Tarnowska</span>
                        <span>Sieć</span>
                        <span>Pogodowa</span>
                    </div>
                </Link>
                {!user ?
                    <Link
                        data-testid="login-link"
                        href="/login"
                        data-testid="login-link"
                        className="text-black bg-[#FFE200] h-fit px-8 py-2 rounded-lg hover:bg-[#d0b800] duration-200 cursor-pointer"
                    >
                        Zaloguj się
                    </Link>
                    :
                    <div className="flex justify-center gap-3">
                        {user.role === "admin" &&
                            <Link
                                data-testid="admin-panel"
                                href="/admin"
                                className="text-black bg-[#FFE200] h-fit px-8 py-2 rounded-lg hover:bg-[#d0b800] duration-200 cursor-pointer"
                            >
                                Panel admina
                            </Link>
                        }
                        <div className="relative">
                            <div
                                data-testid="expander"
                                onClick={() => setExpanded(!expanded)}
                                className="text-black bg-[#FFE200] h-fit px-8 py-2 rounded-lg hover:bg-[#d0b800] duration-200 cursor-pointer"
                            >
                                <User/>
                            </div>
                            {expanded && (
                                <div
                                    data-testid="expanded"
                                    className="absolute right-0 mt-2 w-max min-w-44 bg-white shadow-lg rounded-md border z-50"
                                >
                                    <Link
                                        data-testid="account-settings"
                                        className="block text-center p-3 whitespace-nowrap"
                                        href="/account"
                                    >
                                        Ustawienia konta
                                    </Link>
                                    <hr />
                                    <div
                                        data-testid="logout"
                                        onClick={logout}
                                        className="text-center p-3 whitespace-nowrap cursor-pointer"
                                    >
                                        <p className="text-red-700">Wyloguj się</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                }
            </div>
            <div className="w-full h-[4px] bg-[#FFE200]" />
        </header>
    )
}

export default Navbar;