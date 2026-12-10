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

export type HistoricAirQuality = {
    date: string;
    pm25: number;
    pm10: number;
}

type AirQualityChartProps = {
    historicAirQuality: HistoricAirQuality[];
}

const AirQualityChart = ({historicAirQuality}: AirQualityChartProps) => {
    const labels = historicAirQuality.map((entry: HistoricAirQuality) => entry.date);
    const pm25Data = historicAirQuality.map((entry: HistoricAirQuality) => entry.pm25);
    const pm10Data = historicAirQuality.map((entry: HistoricAirQuality) => entry.pm10);
    return(
        <LineChart
            data={{
                labels: labels,
                datasets: [
                    {
                        label: "PM2.5",
                        data: pm25Data,
                        backgroundColor: "#d68c5f",
                        borderColor: "#d68c5f",
                        borderWidth: 1,
                    },
                    {
                        label: "PM10",
                        data: pm10Data,
                        backgroundColor: "#6b7280",
                        borderColor: "#6b7280",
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
                            text: "Stężenie w µg/m³",
                        }
                    }
                }
            }}
        />
    );
}

export default AirQualityChart;
