import { Loader2 } from "lucide-react";

type LoadingFallbackProps = {
    message?: string;
};

const LoadingFallback = ({
    message = "Ładowanie danych...",
}: LoadingFallbackProps) => {
    return (
        <div
            role="status"
            aria-live="polite"
            className="flex-1 flex flex-col items-center justify-center gap-3 min-h-[300px] p-6 text-center"
        >
            <Loader2
                className="size-10 text-[#264D92] animate-spin"
                strokeWidth={2}
            />
            <p className="text-sm font-medium text-gray-600">{message}</p>
        </div>
    );
};

export default LoadingFallback;
