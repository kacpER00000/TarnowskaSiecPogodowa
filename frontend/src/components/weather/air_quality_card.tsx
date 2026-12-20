type AirQualityCardProps = {
    pm25: number;
    pm10: number;
};

const AirQualityCard = ({ pm25, pm10 }: AirQualityCardProps) => {
    return (
        <div className="flex flex-col w-full bg-[#264D92] font-sans rounded-xl overflow-hidden">
            <div className="w-full text-center text-white py-2 px-4">
                <h2 className="text-base font-semibold">Jakość powietrza</h2>
            </div>
            <div className="w-full h-px bg-white" />
            <div className="grid grid-cols-1 grid-rows-2 gap-2 p-2.5 flex-1">
                <div className="flex flex-col items-center justify-center gap-1.5 p-2.5 text-center bg-white text-black rounded-lg">
                    <p className="text-xs">pm2.5</p>
                    <p className="font-bold text-3xl">{pm25} ug/m<sup>3</sup></p>
                </div>
                <div className="flex flex-col items-center justify-center gap-1.5 p-2.5 text-center bg-white text-black rounded-lg">
                    <p className="text-xs">pm10</p>
                    <p className="font-bold text-xl">{pm10} ug/m<sup>3</sup></p>
                </div>
            </div>
        </div>
    );
};

export default AirQualityCard;
