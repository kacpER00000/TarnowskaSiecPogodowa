import TemperatureCard from "@/src/components/weather/temperature_card";
import PressureCard from "@/src/components/weather/pressure_card";
import HumidityCard from "@/src/components/weather/humidity_card";
import WindCard from "@/src/components/weather/wind_card";
import UvIndexCard from "@/src/components/weather/uv_index_card";
import AirQualityCard from "@/src/components/weather/air_quality_card";
import type { ReadingDTO, WeatherDTO } from "@/src/api";

type WeatherListProps = {
    reading: ReadingDTO | WeatherDTO | undefined;
}

const WeatherList = ({reading}: WeatherListProps) => {
    if(!reading){
        return (
            <div className="w-full max-w-4xl mx-auto flex justify-center">
                <p>Brak odczytów.</p>
            </div>
        )
    }
    return (
        <div className="w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
            <TemperatureCard temperature={reading.temperature} feelTemperature={reading.feelTemperature} />
            <PressureCard pressure={reading.pressure}/>
            <HumidityCard humidity={reading.humidity}/>
            <WindCard windSpeed={reading.windCurrentSpeed} windGust={reading.windGustSpeed} direction={reading.windDirection}/>
            <UvIndexCard uvIndex={reading.indexUV}/>
            <AirQualityCard pm25={reading.pm25} pm10={reading.pm10}/>
        </div>
    )
}

export default WeatherList;