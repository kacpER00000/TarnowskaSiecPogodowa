import * as tf from "@tensorflow/tfjs";
import * as fs from "fs/promises";
import * as path from "path";
import type { Reading } from "../models/readings.model.js";

export interface WeatherPrediction {
    timestamp: Date;
    temperature: number;
    pressure: number;
    humidity: number;
    rainPerHour: number;
}

interface NormalizationStats {
    min: number[];
    max: number[];
}

export class WeatherPredictor {
    private model: tf.Sequential | null = null;
    private stats: NormalizationStats | null = null;
    private readonly windowSize: number;
    private readonly horizon: number;
    private readonly numFeatures = 15;
    private readonly targetIndices = [0, 2, 3, 9] as const;

    constructor(windowSize = 12, horizon = 6) {
        this.windowSize = windowSize;
        this.horizon = horizon;
    }

    private extractFeatures(reading: Reading): number[] {
        const windDirectionRadians = (reading.windDirection * Math.PI) / 180;
        const date = new Date(reading.createdAt);
        const hour = date.getHours() + date.getMinutes() / 60;
        const hourRadians = (hour * 2 * Math.PI) / 24;

        return [
            reading.temperature,
            reading.feelTemperature,
            reading.pressure,
            reading.humidity,
            reading.dewPoint,
            reading.windCurrentSpeed,
            reading.windGustSpeed,
            Math.sin(windDirectionRadians),
            Math.cos(windDirectionRadians),
            reading.rainPerHour,
            reading.indexUV,
            reading.pm25,
            reading.pm10,
            Math.sin(hourRadians),
            Math.cos(hourRadians),
        ];
    }

    private computeStats(data: number[][]): NormalizationStats {
        const min = new Array<number>(this.numFeatures).fill(Infinity);
        const max = new Array<number>(this.numFeatures).fill(-Infinity);

        for (const row of data) {
            for (let i = 0; i < this.numFeatures; i++) {
                const value = row[i] ?? 0;
                const currentMin = min[i] ?? Infinity;
                const currentMax = max[i] ?? -Infinity;
                if (value < currentMin) min[i] = value;
                if (value > currentMax) max[i] = value;
            }
        }
        return { min, max };
    }

    private normalizeRow(row: number[], stats: NormalizationStats): number[] {
        return row.map((value, index) => {
            const minValue = stats.min[index] ?? 0;
            const maxValue = stats.max[index] ?? 0;
            const range = maxValue - minValue;
            return range === 0 ? 0 : (value - minValue) / range;
        });
    }

    private denormalizeStep(normalizedTargets: number[], timestamp: Date): WeatherPrediction {
        if (!this.stats) throw new Error("Missing normalization stats.");

        const denormalizeValue = (value: number, featureIndex: number) => {
            const minValue = this.stats!.min[featureIndex] ?? 0;
            const maxValue = this.stats!.max[featureIndex] ?? 0;
            const range = maxValue - minValue;
            return value * range + minValue;
        };

        return {
            timestamp,
            temperature: denormalizeValue(normalizedTargets[0] ?? 0, this.targetIndices[0]),
            pressure: denormalizeValue(normalizedTargets[1] ?? 0, this.targetIndices[1]),
            humidity: Math.min(100, Math.max(0, denormalizeValue(normalizedTargets[2] ?? 0, this.targetIndices[2]))),
            rainPerHour: Math.max(0, denormalizeValue(normalizedTargets[3] ?? 0, this.targetIndices[3])),
        };
    }

    private buildModel(): tf.Sequential {
        const model = tf.sequential();

        model.add(
            tf.layers.lstm({
                units: 64,
                inputShape: [this.windowSize, this.numFeatures],
                returnSequences: false,
            })
        );

        model.add(tf.layers.dropout({ rate: 0.2 }));
        model.add(tf.layers.dense({ units: 32, activation: "relu" }));
        model.add(tf.layers.dense({ units: this.horizon * this.targetIndices.length }));

        model.compile({
            optimizer: tf.train.adam(0.003),
            loss: "meanSquaredError",
        });

        return model;
    }

    async train(readings: Reading[], epochs = 40, batchSize = 32): Promise<void> {
        if (readings.length < this.windowSize + this.horizon) {
            throw new Error(`At least ${this.windowSize + this.horizon} readings are required.`);
        }

        const sorted = [...readings].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

        const rawFeatures = sorted.map((r) => this.extractFeatures(r));
        this.stats = this.computeStats(rawFeatures);
        const normalized = rawFeatures.map((row) => this.normalizeRow(row, this.stats!));

        const xs: number[][][] = [];
        const ys: number[][] = [];

        for (let i = 0; i <= normalized.length - this.windowSize - this.horizon; i++) {
            const window = normalized.slice(i, i + this.windowSize);
            const futureSteps = normalized.slice(i + this.windowSize, i + this.windowSize + this.horizon);
            const target = futureSteps.flatMap((step) => this.targetIndices.map((idx) => step[idx] ?? 0));

            xs.push(window);
            ys.push(target);
        }

        const xTensor = tf.tensor3d(xs);
        const yTensor = tf.tensor2d(ys);

        this.model = this.buildModel();

        try {
            await this.model.fit(xTensor, yTensor, {
                epochs,
                batchSize,
                validationSplit: 0.2,
                shuffle: true,
            });
        } finally {
            xTensor.dispose();
            yTensor.dispose();
        }
    }

    predict(recentReadings: Reading[]): WeatherPrediction[] {
        if (!this.model || !this.stats) {
            throw new Error("Model has not been trained yet.");
        }
        if (recentReadings.length < this.windowSize) {
            throw new Error(`Provide at least ${this.windowSize} recent readings.`);
        }

        const lastWindow = [...recentReadings]
            .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
            .slice(-this.windowSize);

        const lastReading = lastWindow[lastWindow.length - 1];
        if (!lastReading) {
            throw new Error("No readings available.");
        }

        const normalizedWindow = lastWindow.map((r) => this.normalizeRow(this.extractFeatures(r), this.stats!));

        const predictionArray = tf.tidy(() => {
            const inputTensor = tf.tensor3d([normalizedWindow]);
            const outputTensor = this.model!.predict(inputTensor) as tf.Tensor;
            return Array.from(outputTensor.dataSync());
        });

        const lastTimestamp = new Date(lastReading.createdAt).getTime();
        const numTargets = this.targetIndices.length;
        const predictions: WeatherPrediction[] = [];

        for (let step = 0; step < this.horizon; step++) {
            const slice = predictionArray.slice(step * numTargets, (step + 1) * numTargets);
            const timestamp = new Date(lastTimestamp + (step + 1) * 60 * 60 * 1000);
            predictions.push(this.denormalizeStep(slice, timestamp));
        }

        return predictions;
    }

    async save(dirPath: string): Promise<void> {
        if (!this.model || !this.stats) {
            throw new Error("Model has not been trained yet.");
        }

        await fs.mkdir(dirPath, { recursive: true });
        await fs.writeFile(path.join(dirPath, "stats.json"), JSON.stringify(this.stats));

        await this.model.save(
            tf.io.withSaveHandler(async (artifacts) => {
                await fs.writeFile(
                    path.join(dirPath, "model.json"),
                    JSON.stringify({
                        modelTopology: artifacts.modelTopology,
                        weightSpecs: artifacts.weightSpecs,
                    })
                );

                if (artifacts.weightData) {
                    const weightBuffer = Array.isArray(artifacts.weightData)
                        ? Buffer.concat(artifacts.weightData.map((buf) => Buffer.from(buf)))
                        : Buffer.from(artifacts.weightData);
                    await fs.writeFile(path.join(dirPath, "weights.bin"), weightBuffer);
                }

                return {
                    modelArtifactsInfo: {
                        dateSaved: new Date(),
                        modelTopologyType: "JSON",
                    },
                };
            })
        );
    }

    async load(dirPath: string): Promise<void> {
        const statsRaw = await fs.readFile(path.join(dirPath, "stats.json"), "utf-8");
        this.stats = JSON.parse(statsRaw) as NormalizationStats;

        const modelRaw = await fs.readFile(path.join(dirPath, "model.json"), "utf-8");
        const { modelTopology, weightSpecs } = JSON.parse(modelRaw) as {
            modelTopology: Record<string, unknown>;
            weightSpecs: tf.io.WeightsManifestEntry[];
        };

        const weightsBuffer = await fs.readFile(path.join(dirPath, "weights.bin"));
        const weightData = weightsBuffer.buffer.slice(
            weightsBuffer.byteOffset,
            weightsBuffer.byteOffset + weightsBuffer.byteLength
        );

        this.model = (await tf.loadLayersModel(
            tf.io.fromMemory({
                modelTopology,
                weightSpecs,
                weightData,
            })
        )) as tf.Sequential;
    }
}
