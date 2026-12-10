type PressureCardProps = {
    pressure: number;
};

const PressureCard = ({ pressure }: PressureCardProps) => {
    return (
        <div className="flex flex-col w-full bg-[#264D92] font-sans rounded-xl overflow-hidden">
            <div className="w-full text-center text-white py-2 px-4">
                <h2 className="text-base font-semibold">Ciśnienie</h2>
            </div>
            <div className="w-full h-px bg-white" />
            <div className="flex flex-1 flex-col items-center justify-center gap-1.5 p-2.5 m-2.5 text-center bg-white text-black rounded-lg">
                <p className="text-xs">Aktualnie</p>
                <p className="font-bold text-3xl">{pressure} hPa</p>
            </div>
        </div>
    );
};

export default PressureCard;
