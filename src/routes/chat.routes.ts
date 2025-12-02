import { Router, Request, Response, NextFunction } from 'express';

const router = Router();

router.post('/chat', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { messages } = req.body || {};
    if (!Array.isArray(messages)) return res.status(400).json({ message: 'messages[] requerido' });
    const apiKey = (process.env.OPENAI_API_KEY || '').trim();
    if (!apiKey) return res.status(500).json({ message: 'Falta OPENAI_API_KEY' });
    if (!apiKey.startsWith('sk-')) return res.status(500).json({ message: 'Formato de OPENAI_API_KEY inválido' });

    // Llamada simple (no streaming) como respaldo
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: (messages as any[])
          .filter((m) => typeof m?.text === 'string' && m.text.trim() && (m.role === 'user' || m.role === 'system'))
          .map((m) => ({ role: m.role, content: m.text })),
      }),
    });
    const text = await r.text();
    let j: any;
    try { j = text ? JSON.parse(text) : {}; } catch { j = { raw: text }; }
    if (!r.ok) {
      console.error('OpenAI REST error', r.status, j);
      return res.status(r.status).json(j);
    }
    const content = j.choices?.[0]?.message?.content || '';
    res.json({ content });
  } catch (err) {
    next(err);
  }
});

export default router;