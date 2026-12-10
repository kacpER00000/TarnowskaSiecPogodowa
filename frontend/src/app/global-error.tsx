"use client";

import "./globals.css";
import ErrorFallback from "@/src/components/feedback/error_fallback";

export default function GlobalError({
    error,
    retry,
}: {
    error: unknown;
    retry: () => void;
}) {
    return (
        <html lang="pl" className="h-full antialiased">
            <body className="min-h-full bg-white flex flex-col">
                <ErrorFallback error={error} retry={retry} showHomeLink={false} />
            </body>
        </html>
    );
}
