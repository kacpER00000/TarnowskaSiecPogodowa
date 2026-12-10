"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

type ErrorFallbackProps = {
    error: unknown;
    retry: () => void;
    showHomeLink?: boolean;
};

const ErrorFallback = ({
    error,
    retry,
    showHomeLink = true,
}: ErrorFallbackProps) => {
    const message =
        error instanceof Error && error.message
            ? error.message
            : "Wystąpił nieoczekiwany błąd podczas ładowania strony.";

    return (
        <div
            role="alert"
            className="flex-1 flex items-center justify-center min-h-[360px] p-6"
        >
            <div className="w-full max-w-md rounded-xl bg-[#264D92] text-white p-6 shadow-md flex flex-col items-center text-center gap-4">
                <div className="size-12 rounded-full bg-[#FFE200] text-black flex items-center justify-center">
                    <AlertTriangle className="size-6" strokeWidth={2} />
                </div>
                <div className="flex flex-col gap-1.5">
                    <h2 className="text-xl font-bold tracking-tight">
                        Coś poszło nie tak
                    </h2>
                    <p className="text-sm text-white/90 break-words">
                        {message}
                    </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                        type="button"
                        onClick={() => retry()}
                        className="inline-flex items-center gap-2 bg-[#FFE200] hover:bg-[#d0b800] text-black text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200"
                    >
                        <RotateCcw className="size-3.5" />
                        Spróbuj ponownie
                    </button>
                    {showHomeLink && (
                        <Link
                            href="/"
                            className="inline-flex items-center bg-white/15 hover:bg-white/25 text-white text-xs font-medium px-5 py-2 rounded-lg duration-200"
                        >
                            Strona główna
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ErrorFallback;
