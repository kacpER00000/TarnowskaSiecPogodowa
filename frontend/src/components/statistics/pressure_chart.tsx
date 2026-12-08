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

export type HistoricPressure = {
    date: string;
    val: number;
}

type PressureChartProps = {
    historicPressures: HistoricPressure[];
}

const PressureChart = ({historicPressures}: PressureChartProps) => {
    const labels = historicPressures.map((entry: HistoricPressure) => entry.date);
    const pressureData = historicPressures.map((entry: HistoricPressure) => entry.val);
    return(
        <div className="flex flex-col gap-5 border border-[#aab9d4] p-5 rounded-lg">
            <h1 className="text-center font-semibold tracking-tight text-xl">Wykres historycznych wartości ciśnienia</h1>
            <DatePickerWithRange/>
            <LineChart
                data={{
                    labels: labels,
                    datasets: [
                        {
                            label: "Ciśnienie",
                            data: pressureData,
                            backgroundColor: "#7c5fd6",
                            borderColor: "#7c5fd6",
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
                                text: "Ciśnienie w hPa",
                            }
                        }
                    }
                }}
            />
        </div>
    );
}

export default PressureChart;
