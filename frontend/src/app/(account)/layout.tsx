import type { Metadata } from "next";
import { Geist, Geist_Mono, Zilla_Slab, Inter } from "next/font/google";
import "../globals.css";
import Navbar from "@/src/components/layout/navbar";
import { cn } from "@/lib/utils";
import AccountSidebar from "@/src/components/layout/account_sidebar";
import QueryProvider from "@/src/providers/query_provider";
import {SessionProvider} from "@/src/providers/session_provider";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

const zillaSlab = Zilla_Slab({
    variable: "--font-zilla-slab",
    subsets: ["latin", "latin-ext"],
    weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
    title: "Ustawienia konta",
    description: "Zarządzanie kontem, mesh, stacjami i kluczami API",
};

export default function AccountLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="pl"
            className={cn(
                "h-full",
                "antialiased",
                geistSans.variable,
                geistMono.variable,
                zillaSlab.variable,
                "font-sans",
                inter.variable
            )}
        >
            <body className="min-h-full flex flex-col">
                <QueryProvider>
                    <SessionProvider>
                        <Navbar />
                        <div className="flex flex-1">
                            <AccountSidebar />
                            {children}
                        </div>
                    </SessionProvider>
                </QueryProvider>
            </body>
        </html>
    );
}
