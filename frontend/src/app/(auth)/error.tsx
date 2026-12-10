"use client";

import ErrorFallback from "@/src/components/feedback/error_fallback";

export default function Error({
    error,
    retry,
}: {
    error: unknown;
    retry: () => void;
}) {
    return <ErrorFallback error={error} retry={retry} showHomeLink={false} />;
}
