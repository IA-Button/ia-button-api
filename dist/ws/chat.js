"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupChatWS = setupChatWS;
const ws_1 = require("ws");
async function streamOpenAI(messages, onToken, apiKey) {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: 'gpt-4o-mini',
            stream: true,
            messages: messages
                .filter((m) => typeof m?.text === 'string' && m.text.trim() && (m.role === 'user' || m.role === 'system'))
                .map((m) => ({ role: m.role, content: m.text })),
        }),
    });
    if (!r.ok || !r.body) {
        const txt = await r.text();
        throw new Error(`OpenAI error: ${r.status} ${txt}`);
    }
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    for await (const chunk of r.body) {
        buffer += decoder.decode(chunk, { stream: true });
        let idx;
        while ((idx = buffer.indexOf('\n\n')) !== -1) {
            const part = buffer.slice(0, idx);
            buffer = buffer.slice(idx + 2);
            const lines = part.split('\n').filter((l) => l.startsWith('data:'));
            for (const line of lines) {
                const data = line.slice(5).trim().replace(/^:\s*/, '').trim();
                if (!data || data === '[DONE]')
                    continue;
                try {
                    const json = JSON.parse(data);
                    const delta = json?.choices?.[0]?.delta?.content || '';
                    if (delta)
                        onToken(delta);
                }
                catch (_) { /* ignore parse errors */ }
            }
        }
    }
}
function setupChatWS(server) {
    const wss = new ws_1.WebSocketServer({ server, path: '/ws/chat' });
    wss.on('connection', (ws) => {
        ws.on('message', async (raw) => {
            try {
                const msg = JSON.parse(String(raw));
                if (msg?.type !== 'chat')
                    return;
                const apiKey = (process.env.OPENAI_API_KEY || '').trim();
                if (!apiKey) {
                    ws.send(JSON.stringify({ type: 'error', message: 'OPENAI_API_KEY not configured' }));
                    return;
                }
                ws.send(JSON.stringify({ type: 'start' }));
                await streamOpenAI(msg.messages || [], (t) => {
                    try {
                        ws.send(JSON.stringify({ type: 'chunk', content: t }));
                    }
                    catch (_) { }
                }, apiKey);
                ws.send(JSON.stringify({ type: 'done' }));
            }
            catch (err) {
                try {
                    ws.send(JSON.stringify({ type: 'error', message: err?.message || 'ws error' }));
                }
                catch (_) { }
            }
        });
    });
}
