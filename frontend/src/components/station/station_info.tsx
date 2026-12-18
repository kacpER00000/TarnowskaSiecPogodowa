import { StationDTO } from "@/src/api";
import InfoCard from "../info/info_card";
import Link from "next/link";

type StationInfoProps = {
    station: StationDTO | null;
}

const StationInfo = ({station}: StationInfoProps) => {
    if(station){
        return(
            <div data-testid="station-details" className="flex flex-col justify-center">
                <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-3 border border-gray-200 p-4 mb-2 rounded-xl mx-auto">
                    <InfoCard title="Nazwa" val={station.name}/>
                    <InfoCard title="Mesh" val={station.mesh?.name ?? "Brak"}/>
                    <InfoCard title="Współrzędne geograficzne" val={`${station.lat} ${station.lng}`}/>
                    <InfoCard title="Wysokość nad poziomem morza" val={`${station.elevation}`}/>
                    <InfoCard title="Właściciel stacji" val={station.owner?.login ?? "Brak"} aboutUser={true}/>
                    <InfoCard title="Aktywna" val={station.active ? "Tak" : "Nie"}/>
                </div>
                <div className="flex justify-center">
                    <Link data-testid="station-readings-link" href={`/stations/${station.id}`} className="bg-[#264D92] hover:bg-[#20407a] text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 shrink-0">
                        Przejdź do stacji
                    </Link>
                </div>
            </div>
        )
    } else {
        return(
            <div className="w-full flex items-center justify-center max-w-4xl border border-gray-200 p-4 rounded-xl mx-auto">
                <span>Wybierz stacje, aby uzyskać informacje na jej temat.</span>
            </div>
        )
    }
}

export default StationInfo;