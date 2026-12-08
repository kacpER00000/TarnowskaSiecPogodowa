import { Button } from "@base-ui/react";
import StationCard from "@/src/components/cards/station_card";
import AddStationDialog from "@/src/components/modals/add_station_dialog";

const mockStations = [
    { id: "1", stationName: "Tarnów - Traugutta", ownerName: "Jan Kowalski" },
    { id: "2", stationName: "Tarnów - Traugutta", ownerName: "Jan Kowalski" },
    { id: "3", stationName: "Tarnów - Traugutta", ownerName: "Jan Kowalski" },
    { id: "4", stationName: "Tarnów - Traugutta", ownerName: "Jan Kowalski" },
    { id: "5", stationName: "Tarnów - Traugutta", ownerName: "Jan Kowalski" },
    { id: "6", stationName: "Tarnów - Traugutta", ownerName: "Jan Kowalski" },
];

const AdminStationsView = () => {
    return (
        <section className="flex-1 p-6">
            <div className="flex items-start justify-between gap-4 mb-5">
                <div className="border-b border-gray-200 pb-2.5 min-w-[260px]">
                    <h1 className="text-2xl font-bold text-black">
                        Zarządzanie stacjami
                    </h1>
                </div>
                <AddStationDialog />
            </div>
            <div className="flex flex-col gap-3">
                {mockStations.map((station) => (
                    <StationCard
                        key={station.id}
                        stationName={station.stationName}
                        ownerName={station.ownerName}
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

export default AdminStationsView;
