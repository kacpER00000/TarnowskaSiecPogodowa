import {Search} from "lucide-react";
import {Button, Input} from "@base-ui/react";
import StationCard from "@/src/components/station/station_card";

const StationList = () => {
    return(
        <section className="flex-1 p-6">
            <div className="w-full text-center text-black border-b border-gray-200 pb-4 mb-6">
                <h1 className="text-2xl font-semibold">Lista stacji pogodowych</h1>
            </div>
            <div className="w-full max-w-4xl mx-auto flex flex-col gap-3 p-4 rounded-lg">
                <div className="flex flex-1 items-center gap-3 rounded-lg px-4 py-2.5 border border-gray-200">
                    <Search
                        className="size-5 shrink-0 text-gray-500"
                    />
                    <Input
                        className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                        placeholder="Szukaj"
                    />
                </div>
                <StationCard stationId={"1"} stationName={"Tarnów - Traugutta"} meshName={"Tarnów - Północ"}/>
                <StationCard stationId={"2"} stationName={"Tarnów - Traugutta"} meshName={"Tarnów - Północ"}/>
                <StationCard stationId={"3"} stationName={"Tarnów - Traugutta"} meshName={"Tarnów - Północ"}/>
                <div className="flex flex-1 justify-center mt-2">
                    <Button className="bg-[#264D92] text-white text-xs font-medium px-6 py-2 rounded-lg cursor-pointer hover:bg-[#20407a] duration-200">
                        Załaduj więcej
                    </Button>
                </div>
            </div>
        </section>
    )
}

export default StationList;