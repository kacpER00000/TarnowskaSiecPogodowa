import { MeshDTO } from "@/src/api";
import Image from "next/image";
import Link from "next/link";

type MeshCardProps = {
    mesh: MeshDTO
}

const MeshCard = ({mesh}: MeshCardProps) => {
    return (
        <Link href={`/meshes/${mesh.id}`} className="flex flex-1 items-center gap-4 px-5 py-4 bg-[#264D92] rounded-xl cursor-pointer hover:bg-[#20407a] duration-200">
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
                <p className="text-lg font-bold tracking-tight">{mesh.description}</p>
            </div>
        </Link>
    );
}

export default MeshCard;