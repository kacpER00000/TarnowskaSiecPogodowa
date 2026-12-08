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

export type HistoricTemperature = {
    date: string;
    val: number;
}

type TemperatureChartProps = {
    historicTemperatures: HistoricTemperature[];
}

const TemperatureChart = ({historicTemperatures}: TemperatureChartProps) => {
    const labels = historicTemperatures.map((entry: HistoricTemperature) => entry.date);
    const temperatureData = historicTemperatures.map((entry: HistoricTemperature) => entry.val);
    return(
        <div className="flex flex-col gap-5 border border-[#aab9d4] p-5 rounded-lg">
            <h1 className="text-center font-semibold tracking-tight text-xl">Wykres historycznych wartości temperatury</h1>
            <DatePickerWithRange/>
            <LineChart
                data={{
                    labels: labels,
                    datasets: [
                        {
                            label: "Temperatura",
                            data: temperatureData,
                            backgroundColor: "#d65f5f",
                            borderColor: "#d65f5f",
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
                                text: "Temperatura w ℃",
                            }
                        }
                    }
                }}
            />
        </div>
    );
}

export default TemperatureChart;