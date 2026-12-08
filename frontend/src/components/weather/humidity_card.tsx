type HumidityCardProps = {
    humidity: number;
    todayMin: {
        value: number;
        time: string;
    };
    todayMax: {
        value: number;
        time: string;
    };
};

const HumidityCard = ({ humidity, todayMin, todayMax }: HumidityCardProps) => {
    return (
        <div className="flex flex-col w-full bg-[#264D92] font-sans rounded-xl overflow-hidden">
            <div className="w-full text-center text-white py-2 px-4">
                <h2 className="text-base font-semibold">Wilgotność</h2>
            </div>
            <div className="w-full h-px bg-white" />
            <div className="grid grid-cols-2 grid-rows-2 gap-2 p-2.5 flex-1">
                <div className="col-span-2 flex flex-col items-center justify-center gap-1.5 p-2.5 text-center bg-white text-black rounded-lg">
                    <p className="text-xs">Aktualnie</p>
                    <p className="font-bold text-3xl">{humidity}%</p>
                </div>
                <div className="flex flex-col items-center justify-center gap-1.5 p-2.5 text-center bg-white text-black rounded-lg">
                    <div>
                        <p className="text-xs">Dzisiaj min</p>
                        <p className="text-[11px] text-gray-600">{todayMin.time}</p>
                    </div>
                    <p className="font-bold text-xl">{todayMin.value}%</p>
                </div>
                <div className="flex flex-col items-center justify-center gap-1.5 p-2.5 text-center bg-white text-black rounded-lg">
                    <div>
                        <p className="text-xs">Dzisiaj max</p>
                        <p className="text-[11px] text-gray-600">{todayMax.time}</p>
                    </div>
                    <p className="font-bold text-xl">{todayMax.value}%</p>
                </div>
            </div>
        </div>
    );
};

export default HumidityCard;
