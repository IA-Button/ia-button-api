"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const test_routes_1 = __importDefault(require("./routes/test.routes"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const users_routes_1 = __importDefault(require("./routes/users.routes"));
const chat_routes_1 = __importDefault(require("./routes/chat.routes"));
const transcribe_routes_1 = __importDefault(require("./routes/transcribe.routes"));
const app = (0, express_1.default)();
// Middlewares base
app.use(express_1.default.json());
// CORS básico (sin dependencia externa)
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    if (req.method === 'OPTIONS')
        return res.sendStatus(204);
    next();
});
// Rutas
app.use(test_routes_1.default);
app.use(auth_routes_1.default);
app.use(users_routes_1.default);
app.use(chat_routes_1.default);
app.use(transcribe_routes_1.default);
exports.default = app;
