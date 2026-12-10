import { Suspense } from "react";
import StationReadingsView from "@/src/components/station/station_readings";
import LoadingFallback from "@/src/components/feedback/loading_fallback";

const StationReadingsPage = ({params}: PageProps<'/stations/[stationId]'>) => {
    return(
        <Suspense fallback={<LoadingFallback message="Ładowanie stacji..." />}>
            {
                params.then(({stationId}) => <StationReadingsView stationId={stationId} />)
            }
        </Suspense>
    )
}

export default StationReadingsPage;