import { Telegraf } from "telegraf";
import 'dotenv/config';
import express from 'express';

const app = express();

app.listen(800, () => {
    console.log("Server is running on port 8000.")
})

const bot = new Telegraf(process.env.TELEGRAM_TOKEN ?? " ");

bot.launch();

bot.command('weather', (ctx) => {
    ctx.reply(`Weather for Tarnów: 15 C`);
});

bot.command('stations', (ctx) => {
    ctx.reply('Weather stations in Tarnów: ');
});

bot.telegram.setMyCommands([
    { command: 'weather', description: 'Check current weather' },
    { command: 'stations', description: 'Check weather stations in Tarnów' }
]);

process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))