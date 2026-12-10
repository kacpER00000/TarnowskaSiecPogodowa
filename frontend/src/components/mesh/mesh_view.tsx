import InfoCard from "@/src/components/info/info_card";
import MeshMap from "./mesh_map";
import { ApiError, meshesApi, stationsApi } from "@/src/api";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";

type MeshViewProps = {
    meshId: string;
};

const getMeshViewData = async (meshId: string) => {
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.toString();
    const requestOptions = cookieHeader
        ? { headers: { Cookie: cookieHeader } }
        : undefined;

    try {
        const [mesh, stations] = await Promise.all([
            meshesApi.getMeshById(meshId, requestOptions),
            stationsApi.getStations({ meshId }, requestOptions),
        ]);

        if (!mesh) {
            return null;
        }

        return { mesh, stations };
    } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
            return null;
        }
        throw error;
    }
};

const MeshView = async ({ meshId }: MeshViewProps) => {
    const data = await getMeshViewData(meshId);

    if (!data) {
        notFound();
    }

    const { mesh, stations } = data;

    return (
        <section className="flex-1 p-6" data-mesh-id={meshId}>
            <div className="w-full text-center text-black border-b border-gray-200 pb-4 mb-6">
                <h1 className="text-2xl font-semibold">{mesh.name}</h1>
            </div>

            <MeshMap stations={stations} />

            <div className="w-full max-w-4xl mx-auto">
                <div className="w-full text-center text-black border-y border-gray-200 py-2 mb-5">
                    <h2 className="text-lg font-semibold">
                        Informacje na temat mesh
                    </h2>
                </div>

                <div className="w-full flex flex-col gap-3 border border-gray-200 p-4 rounded-xl">
                    <InfoCard
                        title="Opis"
                        val={mesh.description}
                        isDescription={true}
                    />
                    <InfoCard
                        title="Właściciel"
                        val={mesh.owner?.login ?? "Brak"}
                        aboutUser={true}
                    />
                </div>
            </div>
        </section>
    );
};

export default MeshView;
