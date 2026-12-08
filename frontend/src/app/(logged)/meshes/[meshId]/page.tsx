import {Suspense} from "react";
import MeshView from "@/src/components/mesh/mesh_view";

const MeshDetailsPage = ({params}: PageProps<'/meshes/[meshId]'>) => {
    return (
        <Suspense fallback={<p className="text-black">Loading...</p>}>
            {
                params.then(({meshId}) => <MeshView meshId={meshId} />)
            }
        </Suspense>
    );
}

export default MeshDetailsPage;
