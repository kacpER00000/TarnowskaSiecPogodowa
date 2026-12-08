"use client"


import TemperatureChart, {HistoricTemperature} from "@/src/components/statistics/temperature_chart";
import PressureChart, {HistoricPressure} from "@/src/components/statistics/pressure_chart";
import HumidityChart, {HistoricHumidity} from "@/src/components/statistics/humidity_chart";
import AirQualityChart, {HistoricAirQuality} from "@/src/components/statistics/air_quality_chart";
import RainChart, {HistoricRain} from "@/src/components/statistics/rain_chart";

const historicTemperatures: HistoricTemperature[] = [
    { date: "2026-11-25", val: 8.5 },
    { date: "2026-11-26", val: 7.2 },
    { date: "2026-11-27", val: 9.1 },
    { date: "2026-11-28", val: 6.8 },
    { date: "2026-11-29", val: 5.4 },
    { date: "2026-11-30", val: 7.9 },
    { date: "2026-12-01", val: 10.2 },
    { date: "2026-12-02", val: 8.7 },
    { date: "2026-12-03", val: 6.3 },
    { date: "2026-12-04", val: 9.5 },
];

const historicPressures: HistoricPressure[] = [
    { date: "2026-11-25", val: 1013.2 },
    { date: "2026-11-26", val: 1015.8 },
    { date: "2026-11-27", val: 1011.4 },
    { date: "2026-11-28", val: 1008.9 },
    { date: "2026-11-29", val: 1006.5 },
    { date: "2026-11-30", val: 1010.1 },
    { date: "2026-12-01", val: 1014.6 },
    { date: "2026-12-02", val: 1017.3 },
    { date: "2026-12-03", val: 1016.0 },
    { date: "2026-12-04", val: 1012.7 },
];

const historicHumidities: HistoricHumidity[] = [
    { date: "2026-11-25", val: 74 },
    { date: "2026-11-26", val: 79 },
    { date: "2026-11-27", val: 68 },
    { date: "2026-11-28", val: 82 },
    { date: "2026-11-29", val: 86 },
    { date: "2026-11-30", val: 75 },
    { date: "2026-12-01", val: 65 },
    { date: "2026-12-02", val: 70 },
    { date: "2026-12-03", val: 77 },
    { date: "2026-12-04", val: 72 },
];

const historicAirQuality: HistoricAirQuality[] = [
    { date: "2026-11-25", pm25: 18.4, pm10: 29.1 },
    { date: "2026-11-26", pm25: 22.7, pm10: 35.6 },
    { date: "2026-11-27", pm25: 15.2, pm10: 24.8 },
    { date: "2026-11-28", pm25: 28.9, pm10: 44.3 },
    { date: "2026-11-29", pm25: 34.1, pm10: 52.0 },
    { date: "2026-11-30", pm25: 21.5, pm10: 33.4 },
    { date: "2026-12-01", pm25: 14.8, pm10: 22.9 },
    { date: "2026-12-02", pm25: 19.3, pm10: 30.2 },
    { date: "2026-12-03", pm25: 26.0, pm10: 40.5 },
    { date: "2026-12-04", pm25: 17.6, pm10: 27.4 },
];

const historicRain: HistoricRain[] = [
    { date: "2026-11-25", val: 0.0 },
    { date: "2026-11-26", val: 1.2 },
    { date: "2026-11-27", val: 0.4 },
    { date: "2026-11-28", val: 3.8 },
    { date: "2026-11-29", val: 5.1 },
    { date: "2026-11-30", val: 0.8 },
    { date: "2026-12-01", val: 0.0 },
    { date: "2026-12-02", val: 0.2 },
    { date: "2026-12-03", val: 2.5 },
    { date: "2026-12-04", val: 0.6 },
];

const StatisticsView = () => {
    return(
        <section className="flex-1 p-6">
            <div className="w-full text-center text-black border-b border-gray-200 pb-4 mb-6">
                <h1 className="text-2xl font-semibold">Statystyki pogodowe</h1>
            </div>
            <div className="w-full max-w-4xl mx-auto flex flex-col gap-6 rounded-lg">
                <TemperatureChart historicTemperatures={historicTemperatures}/>
                <PressureChart historicPressures={historicPressures}/>
                <HumidityChart historicHumidities={historicHumidities}/>
                <AirQualityChart historicAirQuality={historicAirQuality}/>
                <RainChart historicRain={historicRain}/>
            </div>
            <hr />
        </section>
    );
}

export default StatisticsView;