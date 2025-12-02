"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const mongo_1 = require("./db/mongo");
const dotenv_1 = __importDefault(require("dotenv"));
const chat_1 = require("./ws/chat");
const http_1 = __importDefault(require("http"));
dotenv_1.default.config();
const PORT = process.env.PORT ? Number(process.env.PORT) : 5000;
(async () => {
    try {
        await (0, mongo_1.connectToMongo)();
        const server = http_1.default.createServer(app_1.default);
        (0, chat_1.setupChatWS)(server);
        server.listen(PORT, () => {
            console.log(`Server listening on port ${PORT}`);
        });
    }
    catch (err) {
        console.error('Failed to start server:', err);
        process.exit(1);
    }
})();
