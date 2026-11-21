import 'dotenv/config';
import { Telegraf } from "telegraf";
import express from 'express';
import type {MeshDTO, StationDTO} from "./types/types.js";
import {meshService, stationService} from "./container.js";

const app = express();

app.listen(800, () => {
    console.log("Server is running on port 8000.")
})

const bot = new Telegraf(process.env.TELEGRAM_TOKEN ?? " ");

bot.launch();

bot.command('weather', (ctx) => {
    ctx.reply(`Weather for Tarnów: 15 C`);
});

bot.command('meshes', async (ctx) => {
    try {
        console.log('1. Wywołano /meshes');
        const meshes: MeshDTO[] = await meshService.getAll();
        console.log('2. Pobrano meshes:', meshes?.length);

        if (!meshes || meshes.length === 0) {
            return await ctx.reply('Brak dostępnych meshy.');
        }

        const msg = meshes
            .map((mesh) => `Name: ${mesh.name}\nid: ${mesh.id}\n================`)
            .join('\n');

        await ctx.reply('Weather meshes:\n' + msg);
    } catch (err) {
        console.error('Błąd w /meshes:', err);
        await ctx.reply('Wystąpił błąd przy pobieraniu danych.');
    }
});

bot.command('stations', async (ctx) => {
    const meshId = ctx.payload;
    const stations: StationDTO[] = await stationService.getByMeshId(meshId);
    let msg: string = ''
    for(const station of stations) {
        msg += `Name: ${station.name}
        id: ${station.id}\n
        lat: ${station.lat}
        lng: ${station.lng}\n
        elevation: ${station.elevation}\n
        meshId: ${station.meshId}\n`;
    }
    ctx.reply(`Weather stations in mesh ${meshId}:\n${msg}`);
});

bot.telegram.setMyCommands([
    { command: 'weather', description: 'Check current weather' },
    { command: 'stations', description: 'Check weather stations in mesh' }
]);

process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))
