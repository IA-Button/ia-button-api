import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { Blob } from 'buffer'; // keep for older Node
import OpenAI from 'openai';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });
const router = Router();

router.post('/transcribe', upload.single('audio'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const apiKey = (process.env.OPENAI_API_KEY || '').trim();
    if (!apiKey) return res.status(500).json({ message: 'Falta OPENAI_API_KEY' });
    const file = (req as any).file as Express.Multer.File | undefined;
    if (!file) return res.status(400).json({ message: 'Archivo de audio no recibido (campo audio)' });

    // Construimos multipart usando el FormData global de undici para evitar problemas de boundary
    // Intento 1: SDK oficial (mejor compatibilidad con multipart)
    const openai = new OpenAI({ apiKey });
    const GFile: any = (global as any).File;
    const filename = file.originalname || 'audio.m4a';
    const mimetype = file.mimetype || 'audio/m4a';
    const filePart = GFile ? new GFile([file.buffer], filename, { type: mimetype }) : new Blob([file.buffer], { type: mimetype });

    try {
      const tr: any = await (openai as any).audio.transcriptions.create({
        file: filePart,
        model: 'whisper-1',
      });
      return res.json({ text: tr?.text || '' });
    } catch (sdkErr: any) {
      // Reintento con modelo alternativo si el servidor rechazó el multipart
      try {
        const tr2: any = await (openai as any).audio.transcriptions.create({
          file: filePart,
          model: 'gpt-4o-mini-transcribe',
        });
        return res.json({ text: tr2?.text || '' });
      } catch (_) {}
      // Fallback a fetch nativo si el SDK fallara por ambiente
      try {
        const GFormData: any = (global as any).FormData;
        const form: any = new GFormData();
        if (GFile) form.append('file', new GFile([file.buffer], filename, { type: mimetype }));
        else form.append('file', new Blob([file.buffer], { type: mimetype }), filename);
        form.append('model', 'whisper-1');

        const r = await fetch('https://api.openai.com/v1/audio/transcriptions', {
          method: 'POST',
          headers: { Authorization: `Bearer ${apiKey}` } as any,
          body: form as any,
        });
        const text = await r.text();
        let j: any;
        try { j = text ? JSON.parse(text) : {}; } catch { j = { raw: text }; }
        if (!r.ok) {
          console.error('OpenAI transcribe error', r.status, j);
          const message = (j && (j.error?.message || j.message)) || 'Transcripción falló';
          return res.status(r.status).json({ message, error: j });
        }
        return res.json({ text: j.text || '' });
      } catch (err2) {
        console.error('Transcribe fallback error', err2);
        const message = (sdkErr?.error?.message || sdkErr?.message || 'Transcripción falló');
        return res.status(500).json({ message, error: sdkErr });
      }
    }
  } catch (err) {
    next(err);
  }
});

export default router;