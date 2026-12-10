import ForecastView from "@/src/components/forecast/forecast_view";
import LoadingFallback from "@/src/components/feedback/loading_fallback";
import { Suspense } from "react";

const ForecastPage = () => {
    return (
        <div className="flex flex-1 bg-white font-sans">
            <Suspense fallback={<LoadingFallback message="Ładowanie prognozy pogody..." />}>
                <ForecastView/>
            </Suspense>
        </div>
    )
}
export default ForecastPage;