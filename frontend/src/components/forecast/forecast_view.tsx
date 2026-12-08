import ForecastCard from "@/src/components/forecast/forecast_card";

export type MockForecast = {
    time: string;
    date: string;
    temp: number;
    pressure: number;
    humidity: number;
    rainPerHour: number;
}

const forecast: MockForecast[] = [
    {
        time: "10:00",
        date: "01.01.2026",
        temp: -1.0,
        pressure: 1000,
        humidity: 10,
        rainPerHour: 10,
    },
    {
        time: "10:00",
        date: "01.01.2026",
        temp: -1.0,
        pressure: 1000,
        humidity: 10,
        rainPerHour: 10,
    },
    {
        time: "10:00",
        date: "01.01.2026",
        temp: -1.0,
        pressure: 1000,
        humidity: 10,
        rainPerHour: 10,
    },
    {
        time: "10:00",
        date: "01.01.2026",
        temp: -1.0,
        pressure: 1000,
        humidity: 10,
        rainPerHour: 10,
    },
    {
        time: "10:00",
        date: "01.01.2026",
        temp: -1.0,
        pressure: 1000,
        humidity: 10,
        rainPerHour: 10,
    },
    {
        time: "10:00",
        date: "01.01.2026",
        temp: -1.0,
        pressure: 1000,
        humidity: 10,
        rainPerHour: 10,
    }
]

const ForecastView = () => {
    return (
        <section className="flex-1 p-6">
            <div className="w-full text-center text-black border-b border-gray-200 pb-4 mb-6">
                <h1 className="text-2xl font-semibold">Prognoza pogody na następne 6 godzin</h1>
            </div>

            <div className="w-full max-w-4xl mx-auto flex flex-col bg-[#264D92] gap-3 p-5 rounded-xl">
                {forecast.map((item, index) => (
                    <ForecastCard key={index} forecast={item} />
                ))}
            </div>
        </section>
    );
};
export default ForecastView;