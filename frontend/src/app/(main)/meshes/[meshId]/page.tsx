import { Suspense } from "react";
import MeshView from "@/src/components/mesh/mesh_view";
import LoadingFallback from "@/src/components/feedback/loading_fallback";

const MeshDetailsPage = ({params}: PageProps<'/meshes/[meshId]'>) => {
    return (
        <Suspense fallback={<LoadingFallback message="Ładowanie sieci mesh..." />}>
            {
                params.then(({meshId}) => <MeshView meshId={meshId} />)
            }
        </Suspense>
    );
}

export default MeshDetailsPage;
