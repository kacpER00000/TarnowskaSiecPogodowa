import type { Metadata } from "next";
import { Geist, Geist_Mono, Zilla_Slab, Inter } from "next/font/google";
import "../globals.css";
import { cn } from "@/lib/utils";
import QueryProvider from "@/src/providers/query_provider";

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
    title: "Tarnowska Sieć Pogodowa",
    description: "Logowanie do systemu Tarnowskiej Sieci Pogodowej",
};

export default function AuthLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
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
            <body className="min-h-full bg-white flex flex-col">
                <QueryProvider>{children}</QueryProvider>
            </body>
        </html>
    );
}
