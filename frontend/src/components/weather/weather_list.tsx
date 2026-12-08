import TemperatureCard from "@/src/components/weather/temperature_card";
import PressureCard from "@/src/components/weather/pressure_card";
import HumidityCard from "@/src/components/weather/humidity_card";
import WindCard from "@/src/components/weather/wind_card";
import UvIndexCard from "@/src/components/weather/uv_index_card";
import AirQualityCard from "@/src/components/weather/air_quality_card";

type WeatherListProps = {
    stationId?: string;
}

const WeatherList = ({stationId}: WeatherListProps) => {
    return (
        <div className="w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
            <TemperatureCard temperature={1.0} feelTemperature={-5.0} todayMin={{temp: -11.0, time: "06:34"}} todayMax={{temp: 1.0, time: "11:34"}}/>
            <PressureCard pressure={1000} todayMin={{value: 998.8, time: "00:20"}} todayMax={{value: 1000, time:"11:01"}}/>
            <HumidityCard humidity={10} todayMin={{value: 7, time: "00:20"}} todayMax={{value: 10, time: "11:01"}}/>
            <WindCard windSpeed={8} windGust={14} direction={250}/>
            <UvIndexCard uvIndex={8} todayMax={{value: 8, time: "11:01"}}/>
            <AirQualityCard pm25={66.2} pm10={50.3}/>
        </div>
    )
}

export default WeatherList;