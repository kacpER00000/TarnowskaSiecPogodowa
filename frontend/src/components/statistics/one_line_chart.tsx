"use client"
import { ChartDataPointDTO } from "@/src/api";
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


type OneLineChartProps = {
    chartData: ChartDataPointDTO[];
    label: string;
    color: string;
    yLabel: string;
}

const OneLineChart = ({chartData, label, color, yLabel}: OneLineChartProps) => {
    const labels = chartData.map((entry: ChartDataPointDTO) => entry.createdAt);
    const data = chartData.map((entry: ChartDataPointDTO) => entry.value);
    return(
        <LineChart
            data={{
                labels: labels,
                datasets: [
                    {
                        label: label,
                        data: data,
                        backgroundColor: color,
                        borderColor: color,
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
                            text: yLabel,
                        }
                    }
                }
            }}
        />
    );
}

export default OneLineChart;