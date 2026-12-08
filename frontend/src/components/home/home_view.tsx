import TemperatureCard from "@/src/components/weather/temperature_card";
import PressureCard from "@/src/components/weather/pressure_card";
import HumidityCard from "@/src/components/weather/humidity_card";
import WindCard from "@/src/components/weather/wind_card";
import UvIndexCard from "@/src/components/weather/uv_index_card";
import AirQualityCard from "@/src/components/weather/air_quality_card";
import WeatherList from "@/src/components/weather/weather_list";

const HomeView = () => {
    return (
        <section className="flex flex-col flex-1 gap-4 p-6">
            <div className="w-full text-center text-black border-b border-gray-200 pb-4">
                <h1 className="text-2xl font-semibold">Aktualna pogoda</h1>
            </div>
            <WeatherList />
        </section>
    );
};

export default HomeView