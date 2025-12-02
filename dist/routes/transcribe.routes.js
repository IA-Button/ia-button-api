"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const buffer_1 = require("buffer"); // keep for older Node
const openai_1 = __importDefault(require("openai"));
const upload = (0, multer_1.default)({ storage: multer_1.default.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });
const router = (0, express_1.Router)();
router.post('/transcribe', upload.single('audio'), async (req, res, next) => {
    try {
        const apiKey = (process.env.OPENAI_API_KEY || '').trim();
        if (!apiKey)
            return res.status(500).json({ message: 'Falta OPENAI_API_KEY' });
        const file = req.file;
        if (!file)
            return res.status(400).json({ message: 'Archivo de audio no recibido (campo audio)' });
        // Construimos multipart usando el FormData global de undici para evitar problemas de boundary
        // Intento 1: SDK oficial (mejor compatibilidad con multipart)
        const openai = new openai_1.default({ apiKey });
        const GFile = global.File;
        const filename = file.originalname || 'audio.m4a';
        const mimetype = file.mimetype || 'audio/m4a';
        const filePart = GFile ? new GFile([file.buffer], filename, { type: mimetype }) : new buffer_1.Blob([file.buffer], { type: mimetype });
        try {
            const tr = await openai.audio.transcriptions.create({
                file: filePart,
                model: 'whisper-1',
            });
            return res.json({ text: tr?.text || '' });
        }
        catch (sdkErr) {
            // Reintento con modelo alternativo si el servidor rechazó el multipart
            try {
                const tr2 = await openai.audio.transcriptions.create({
                    file: filePart,
                    model: 'gpt-4o-mini-transcribe',
                });
                return res.json({ text: tr2?.text || '' });
            }
            catch (_) { }
            // Fallback a fetch nativo si el SDK fallara por ambiente
            try {
                const GFormData = global.FormData;
                const form = new GFormData();
                if (GFile)
                    form.append('file', new GFile([file.buffer], filename, { type: mimetype }));
                else
                    form.append('file', new buffer_1.Blob([file.buffer], { type: mimetype }), filename);
                form.append('model', 'whisper-1');
                const r = await fetch('https://api.openai.com/v1/audio/transcriptions', {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${apiKey}` },
                    body: form,
                });
                const text = await r.text();
                let j;
                try {
                    j = text ? JSON.parse(text) : {};
                }
                catch {
                    j = { raw: text };
                }
                if (!r.ok) {
                    console.error('OpenAI transcribe error', r.status, j);
                    const message = (j && (j.error?.message || j.message)) || 'Transcripción falló';
                    return res.status(r.status).json({ message, error: j });
                }
                return res.json({ text: j.text || '' });
            }
            catch (err2) {
                console.error('Transcribe fallback error', err2);
                const message = (sdkErr?.error?.message || sdkErr?.message || 'Transcripción falló');
                return res.status(500).json({ message, error: sdkErr });
            }
        }
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
