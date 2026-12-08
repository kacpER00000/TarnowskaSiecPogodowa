import Image from "next/image";
import Link from "next/link";

type MeshCardProps = {
    meshId: string;
    meshName: string;
    numberOfStations: number;
}

const MeshCard = ({meshId, meshName, numberOfStations}: MeshCardProps) => {
    return (
        <Link href={`/meshes/${meshId}`} className="flex flex-1 items-center gap-4 px-5 py-4 bg-[#264D92] rounded-xl cursor-pointer hover:bg-[#20407a] duration-200">
            <div className="relative">
                <Image
                    src="/mesh.png"
                    alt="mesh"
                    width={204}
                    height={248}
                    className="size-12 shrink-0 object-contain"
                    loading="eager"
                />
            </div>
            <div className="text-white">
                <p className="text-lg font-bold tracking-tight">{meshName}</p>
                <p className="text-xs font-light">Liczba stacji pogodowych: {numberOfStations}</p>
            </div>
        </Link>
    );
}

export default MeshCard;