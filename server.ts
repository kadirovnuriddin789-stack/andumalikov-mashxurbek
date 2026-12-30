import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface AiChatBody {
  message?: unknown;
  history?: unknown;
  courseContext?: unknown;
  userContext?: unknown;
}

app.post('/api/ai/chat', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as AiChatBody;
    const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

    if (!rawMessage) {
      res.status(400).json({ error: 'Savol matni boʻsh boʻlmasligi kerak.' });
      return;
    }

    if (rawMessage.length > 2000) {
      res.status(400).json({ error: 'Savol juda uzun. Iltimos, 2000 belgidan qisqaroq yozing.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Gemini API kaliti sozlanmagan. Iltimos, Settings > Secrets boʻlimida GEMINI_API_KEY ni tekshiring.',
      });
      return;
    }

    const historyItems: ChatTurn[] = Array.isArray(body.history)
      ? body.history
          .filter(
            (item): item is ChatTurn =>
              typeof item === 'object' &&
              item !== null &&
              ((item as ChatTurn).role === 'user' || (item as ChatTurn).role === 'assistant') &&
              typeof (item as ChatTurn).content === 'string' &&
              (item as ChatTurn).content.trim().length > 0,
          )
          .slice(-8)
      : [];

    const courseContext =
      typeof body.courseContext === 'string' ? body.courseContext.slice(0, 1200) : '';
    const userContext =
      typeof body.userContext === 'string' ? body.userContext.slice(0, 600) : '';

    const systemInstruction = [
      'Sen "Bilim AI" onlayn taʼlim platformasining aqlli va doʻstona oʻzbek tilidagi sunʼiy intellekt ustozisan.',
      'Barcha javoblaringni sof, ravon va tushunarli oʻzbek tilida (lotin yozuvida) ber.',
      'Foydalanuvchilarga kurs tanlash, mavzularni sodda tushuntirish, misollar keltirish, amaliy mashqlar berish va oʻqish rejasini tuzishda yordam ber.',
      'Agar foydalanuvchi oʻz kursi, muddati yoki roʻyxatdan oʻtish haqida soʻrasa, quyidagi kontekstga tayanib aniq javob ber.',
      'Javoblaringni loʻnda, tartibli va foydali qilib yoz (keraksiz uzun kirish soʻzlarisiz).',
      'Platformadagi mavjud kurslar: 1) Sunʼiy intellekt asoslari (1 oy 290 000 soʻm), 2) Python dasturlash (1 oy 350 000 soʻm), 3) Zamonaviy UI/UX va Web-dizayn (1 oy 320 000 soʻm), 4) Digital Marketing va SMM (1 oy 260 000 soʻm), 5) Grafik dizayn va brending (1 oy 280 000 soʻm), 6) IT uchun Ingliz tili (1 oy 220 000 soʻm).',
      courseContext ? `Hozirgi kurs konteksti: ${courseContext}` : '',
      userContext ? `Foydalanuvchi konteksti: ${userContext}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const inputSteps = [
      ...historyItems.map((turn) =>
        turn.role === 'user'
          ? {
              type: 'user_input' as const,
              content: [{ type: 'text' as const, text: turn.content.slice(0, 1200) }],
            }
          : {
              type: 'model_output' as const,
              content: [{ type: 'text' as const, text: turn.content.slice(0, 1500) }],
            },
      ),
      {
        type: 'user_input' as const,
        content: [{ type: 'text' as const, text: rawMessage }],
      },
    ];

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: historyItems.length > 0 ? inputSteps : rawMessage,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'Sunʼiy intellektdan javob olinmadi. Qayta urinib koʻring.' });
      return;
    }

    res.json({ reply });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server xatosi yuz berdi.';
    console.error('AI chat error:', message);
    if (message.includes('403') || message.toLowerCase().includes('api_key_invalid')) {
      res.status(502).json({
        error: 'Gemini API kaliti yaroqsiz. Iltimos, Settings > Secrets panelini tekshiring.',
      });
      return;
    }
    if (message.includes('429')) {
      res.status(429).json({
        error: 'Hozircha soʻrovlar limiti tugagan. Bir ozdan soʻng qayta urinib koʻring.',
      });
      return;
    }
    res.status(500).json({ error: 'Sunʼiy intellekt xizmati bilan bogʻlanishda xato yuz berdi.' });
  }
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bilim AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
