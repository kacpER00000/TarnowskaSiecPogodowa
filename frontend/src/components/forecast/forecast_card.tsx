import {MockForecast} from "@/src/components/forecast/forecast_view";
import {CloudRain, Droplets, Thermometer} from "lucide-react";
import Image from "next/image";

type ForecastCardProps = {
    forecast: MockForecast;
}

const ForecastCard = ({forecast}: ForecastCardProps) => {
    return(
        <div className="flex flex-1 items-center bg-white px-6 py-3.5 rounded-lg text-sm">
            <div className="text-center">
                <p className="font-medium">{forecast.time}</p>
                <p className="text-xs text-gray-600">{forecast.date}</p>
            </div>
            <div className="w-[1px] self-stretch bg-gray-300 mx-5"/>
            <div className="flex flex-1 justify-evenly">
                <div className="flex items-center justify-center gap-2">
                    <Thermometer className="size-6 shrink-0" />
                    <span>{forecast.temp} ℃</span>
                </div>

                <div className="flex items-center justify-center gap-2">
                    <Image
                        src="/barometer.svg"
                        alt="barometer"
                        width={24}
                        height={24}
                        className="size-6 shrink-0 object-contain"
                        loading="eager"
                    />
                    <span>{forecast.pressure} hPa</span>
                </div>

                <div className="flex items-center justify-center gap-2">
                    <Droplets className="size-6 shrink-0" />
                    <span>{forecast.humidity}%</span>
                </div>

                <div className="flex items-center justify-center gap-2">
                    <CloudRain className="size-6 shrink-0" />
                    <span>{forecast.rainPerHour} cm</span>
                </div>
            </div>
        </div>
    );
}
export default ForecastCard;