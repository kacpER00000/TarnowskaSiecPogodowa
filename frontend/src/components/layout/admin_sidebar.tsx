"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
    { href: "/admin/accounts", label: "Zarządzanie kontami" },
    { href: "/admin/mesh", label: "Zarządzanie mesh" },
    { href: "/admin/stations", label: "Zarządzanie stacjami" },
    { href: "/admin/api-keys", label: "Zarządzanie kluczami API" },
];

const AdminSidebar = () => {
    const pathname = usePathname();

    return (
        <aside className="flex flex-col items-center gap-3 p-3 bg-white border-r border-gray-200 min-w-[220px] shrink-0">
            <h1 className="text-lg font-bold py-1">Panel admina</h1>
            <div className="w-full h-[1px] mx-auto border-b border-gray-200" />
            <nav className="flex flex-col gap-2 w-full">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "group flex justify-center px-4 py-2 rounded-lg duration-200",
                                isActive
                                    ? "bg-[#264D92] text-white"
                                    : "hover:bg-[#264D92] text-black"
                            )}
                        >
                            <p
                                className={cn(
                                    "font-normal text-sm text-center",
                                    isActive
                                        ? "text-white"
                                        : "text-black group-hover:text-white"
                                )}
                            >
                                {item.label}
                            </p>
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
};

export default AdminSidebar;