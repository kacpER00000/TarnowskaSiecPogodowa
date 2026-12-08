import Image from "next/image";
import Link from "next/link";

type StationCardProps = {
    stationId: string;
    stationName: string;
    meshName: string;
}

const StationCard = ({stationId, stationName, meshName}: StationCardProps) => {
    return (
        <Link href={`/stations/${stationId}`} className="flex flex-1 items-center gap-4 px-5 py-4 bg-[#264D92] rounded-xl cursor-pointer hover:bg-[#20407a] duration-200">
            <div className="relative">
                <Image
                    src="/station.png"
                    alt="station"
                    width={204}
                    height={248}
                    className="size-12 shrink-0 object-contain"
                    loading="eager"
                />
            </div>
            <div className="text-white">
                <p className="text-lg font-bold tracking-tight">{stationName}</p>
                <p className="text-xs font-light">Mesh: {meshName}</p>
            </div>
        </Link>
    )
}

export default StationCard;