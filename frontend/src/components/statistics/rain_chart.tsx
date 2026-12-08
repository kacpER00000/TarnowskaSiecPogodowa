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

export type HistoricRain = {
    date: string;
    val: number;
}

type RainChartProps = {
    historicRain: HistoricRain[];
}

const RainChart = ({historicRain}: RainChartProps) => {
    const labels = historicRain.map((entry: HistoricRain) => entry.date);
    const rainData = historicRain.map((entry: HistoricRain) => entry.val);
    return(
        <div className="flex flex-col gap-5 border border-[#aab9d4] p-5 rounded-lg">
            <h1 className="text-center font-semibold tracking-tight text-xl">Wykres historycznych wartości opadów</h1>
            <DatePickerWithRange/>
            <LineChart
                data={{
                    labels: labels,
                    datasets: [
                        {
                            label: "Opady (na godzinę)",
                            data: rainData,
                            backgroundColor: "#264D92",
                            borderColor: "#264D92",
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
                                text: "Opady w mm/h",
                            }
                        }
                    }
                }}
            />
        </div>
    );
}

export default RainChart;
