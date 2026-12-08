type WindCardProps = {
    windSpeed: number;
    windGust: number;
    direction: number | string;
};

const WindCard = ({ windSpeed, windGust, direction }: WindCardProps) => {
    return (
        <div className="flex flex-col w-full bg-[#264D92] font-sans rounded-xl overflow-hidden">
            <div className="w-full text-center text-white py-2 px-4">
                <h2 className="text-base font-semibold">Porywy wiatru</h2>
            </div>
            <div className="w-full h-px bg-white" />
            <div className="grid grid-cols-2 grid-rows-2 gap-2 p-2.5 flex-1">
                <div className="col-span-2 flex flex-col items-center justify-center gap-1.5 p-2.5 text-center bg-white text-black rounded-lg">
                    <p className="text-xs">Aktualnie</p>
                    <p className="font-bold text-3xl">{windSpeed} km/h</p>
                </div>
                <div className="flex flex-col items-center justify-center gap-1.5 p-2.5 text-center bg-white text-black rounded-lg">
                    <p className="text-xs">Porywy wiatru:</p>
                    <p className="font-bold text-xl">{windGust} km/h</p>
                </div>
                <div className="flex flex-col items-center justify-center gap-1.5 p-2.5 text-center bg-white text-black rounded-lg">
                    <p className="text-xs">Kierunek:</p>
                    <p className="font-bold text-xl">{direction}</p>
                </div>
            </div>
        </div>
    );
};

export default WindCard;
