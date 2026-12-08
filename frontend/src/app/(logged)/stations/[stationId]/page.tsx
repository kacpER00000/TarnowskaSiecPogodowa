import {Suspense} from "react";
import StationReadingsView from "@/src/components/station/station_readings";

const StationReadingsPage = ({params}: PageProps<'/stations/[stationId]'>) => {
    return(
        <Suspense fallback={<p className="text-black">Loading...</p>}>
            {
                params.then(({stationId}) => <StationReadingsView stationId={stationId} />)
            }
        </Suspense>
    )
}

export default StationReadingsPage;