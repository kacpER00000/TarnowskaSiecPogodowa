"use client"
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";
import dynamic from "next/dynamic";
import {DatePickerWithRange} from "@/components/ui/date-picker";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

const LineChart = dynamic(
    () => import("react-chartjs-2").then((mod) => mod.Line),
    { ssr: false }
);

export type HistoricHumidity = {
    date: string;
    val: number;
}

type HumidityChartProps = {
    historicHumidities: HistoricHumidity[];
}

const HumidityChart = ({historicHumidities}: HumidityChartProps) => {
    const labels = historicHumidities.map((entry: HistoricHumidity) => entry.date);
    const humidityData = historicHumidities.map((entry: HistoricHumidity) => entry.val);
    return(
        <div className="flex flex-col gap-5 border border-[#aab9d4] p-5 rounded-lg">
            <h1 className="text-center font-semibold tracking-tight text-xl">Wykres historycznych wartości wilgotności</h1>
            <DatePickerWithRange/>
            <LineChart
                data={{
                    labels: labels,
                    datasets: [
                        {
                            label: "Wilgotność",
                            data: humidityData,
                            backgroundColor: "#4aa3d6",
                            borderColor: "#4aa3d6",
                            borderWidth: 1,
                        }
                    ]
                }}
                options={{
                    scales: {
                        x: {
                            title: {
                                display: true,
                                text: "Data",
                            }
                        },
                        y: {
                            title: {
                                display: true,
                                text: "Wilgotność w %",
                            }
                        }
                    }
                }}
            />
        </div>
    );
}

export default HumidityChart;
