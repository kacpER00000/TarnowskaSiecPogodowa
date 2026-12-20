import { Server } from "socket.io";
import type { Server as HttpServer } from "node:http";

let io: Server | null = null;

export function initSocket(httpServer: HttpServer): Server {
    io = new Server(httpServer, {
        cors: {
            origin: process.env.FRONTEND_URL ?? ["http://localhost:3000", "http://localhost:5173"],
            methods: "*",
            credentials: true
        },
    });
    return io;
}

export function getIO(): Server | null {
    return io;
}
