import { ApiError, forecastsApi } from "@/src/api";
import ForecastCard from "@/src/components/forecast/forecast_card";

const ForecastView = async () => {
    let forecast = null;
    try {
        forecast = await forecastsApi.getLatestForecast();
    } catch (error) {
        if (!(error instanceof ApiError && error.status === 404)) {
            throw error;
        }
    }

    return (
        <section className="flex-1 p-6">
            <div className="w-full text-center text-black border-b border-gray-200 pb-4 mb-6">
                <h1 className="text-2xl font-semibold">
                    Prognoza pogody na następne 6 godzin
                </h1>
            </div>

            {!forecast || forecast.predictions.length === 0 ? (
                <p className="text-center text-sm text-gray-500">
                    Brak dostępnej prognozy pogody.
                </p>
            ) : (
                <div className="w-full max-w-4xl mx-auto flex flex-col bg-[#264D92] gap-3 p-5 rounded-xl">
                    {forecast.predictions.map((item, index) => (
                        <ForecastCard key={index} forecast={item} />
                    ))}
                </div>
            )}
        </section>
    );
};

export default ForecastView;
