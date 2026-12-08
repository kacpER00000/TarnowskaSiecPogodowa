import { Button } from "@base-ui/react";
import MeshCard from "@/src/components/cards/mesh_card";
import AddMeshDialog from "@/src/components/modals/add_mesh_dialog";

const mockMeshes = [
    { id: "1", meshName: "Tarnów - Północ", ownerName: "Jan Kowalski" },
    { id: "2", meshName: "Tarnów - Północ", ownerName: "Jan Kowalski" },
    { id: "3", meshName: "Tarnów - Północ", ownerName: "Jan Kowalski" },
    { id: "4", meshName: "Tarnów - Północ", ownerName: "Jan Kowalski" },
    { id: "5", meshName: "Tarnów - Północ", ownerName: "Jan Kowalski" },
    { id: "6", meshName: "Tarnów - Północ", ownerName: "Jan Kowalski" },
];

const AdminMeshView = () => {
    return (
        <section className="flex-1 p-6">
            <div className="flex items-start justify-between gap-4 mb-5">
                <div className="border-b border-gray-200 pb-2.5 min-w-[260px]">
                    <h1 className="text-2xl font-bold text-black">
                        Zarządzanie mesh
                    </h1>
                </div>
                <AddMeshDialog/>
            </div>
            <div className="flex flex-col gap-3">
                {mockMeshes.map((mesh) => (
                    <MeshCard
                        key={mesh.id}
                        meshName={mesh.meshName}
                        ownerName={mesh.ownerName}
                    />
                ))}
            </div>
            <div className="flex justify-center mt-5">
                <Button className="bg-[#264D92] hover:bg-[#20407a] text-white text-xs font-medium px-6 py-2 rounded-lg cursor-pointer duration-200">
                    Załaduj więcej
                </Button>
            </div>
        </section>
    );
};

export default AdminMeshView;
