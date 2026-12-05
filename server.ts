import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  claimFirstTeacherPasscode,
  deleteStudentRecord,
  getAuthStatus,
  getTursoDb,
  isTursoConfigured,
  issueTeacherToken,
  listStudentRecords,
  sanitizeAllBarisRecords,
  sanitizeStudentId,
  sanitizeStudentName,
  upsertStudentRecord,
  verifyTeacherPasscode,
  verifyTeacherToken,
} from './server/tursoDb.ts';

type BarisKey = 'fathah' | 'kasrah' | 'dhommah';

interface FushaLetterSpeechSpec {
  fathah: string;
  kasrah: string;
  dhommah: string;
  makhrajCue: string;
  emphatic?: boolean;
}

const FUSHA_SPEECH_MAP: Record<string, FushaLetterSpeechSpec> = {
  alif: {
    fathah: 'أَ',
    kasrah: 'إِ',
    dhommah: 'أُ',
    makhrajCue: 'Hamzah from deepest throat (glottal stop), light clear vowel (tarqiq).',
  },
  ba: {
    fathah: 'بَ',
    kasrah: 'بِ',
    dhommah: 'بُ',
    makhrajCue: 'Crisp bilabial Ba, light clear vowel (tarqiq).',
  },
  ta: {
    fathah: 'تَ',
    kasrah: 'تِ',
    dhommah: 'تُ',
    makhrajCue: 'Light dental Ta with gentle breath release (hams), tarqiq.',
  },
  tha: {
    fathah: 'ثَ',
    kasrah: 'ثِ',
    dhommah: 'ثُ',
    makhrajCue: 'Interdental Tha with tongue tip softly between upper and lower front teeth (like th in think, never s).',
  },
  jim: {
    fathah: 'جَ',
    kasrah: 'جِ',
    dhommah: 'جُ',
    makhrajCue: 'Standard Classical Fusha Jim from middle of tongue against hard palate (never hard g).',
  },
  ha: {
    fathah: 'حَ',
    kasrah: 'حِ',
    dhommah: 'حُ',
    makhrajCue: 'Voiceless pharyngeal Ha from middle of throat with crisp clean friction, clearly distinct from soft glottal Ha.',
  },
  kho: {
    fathah: 'خَ',
    kasrah: 'خِ',
    dhommah: 'خُ',
    makhrajCue: 'Heavy emphatic uvular Kha from upper throat with tafkhim.',
    emphatic: true,
  },
  dal: {
    fathah: 'دَ',
    kasrah: 'دِ',
    dhommah: 'دُ',
    makhrajCue: 'Crisp light dental Dal (tarqiq).',
  },
  dzal: {
    fathah: 'ذَ',
    kasrah: 'ذِ',
    dhommah: 'ذُ',
    makhrajCue: 'Voiced interdental Dzal with tongue tip gently between upper and lower front teeth (like th in this, never z).',
  },
  ro: {
    fathah: 'رَ',
    kasrah: 'رِ',
    dhommah: 'رُ',
    makhrajCue: 'Alveolar tapped Ra; heavy (tafkhim) on fathah and dhommah, light (tarqiq) on kasrah.',
  },
  zai: {
    fathah: 'زَ',
    kasrah: 'زِ',
    dhommah: 'زُ',
    makhrajCue: 'Crisp voiced sibilant Zai (tarqiq).',
  },
  sin: {
    fathah: 'سَ',
    kasrah: 'سِ',
    dhommah: 'سُ',
    makhrajCue: 'Light sharp sibilant Sin (tarqiq).',
  },
  syin: {
    fathah: 'شَ',
    kasrah: 'شِ',
    dhommah: 'شُ',
    makhrajCue: 'Soft diffused palatal Shin (tafashshi), light vowel.',
  },
  sod: {
    fathah: 'صَ',
    kasrah: 'صِ',
    dhommah: 'صُ',
    makhrajCue: 'Heavy emphatic pharyngealized Sad (tafkhim), raised tongue root.',
    emphatic: true,
  },
  dhod: {
    fathah: 'ضَ',
    kasrah: 'ضِ',
    dhommah: 'ضُ',
    makhrajCue: 'Heavy emphatic Classical Fusha Dhad from side of tongue against upper molars (tafkhim).',
    emphatic: true,
  },
  tho: {
    fathah: 'طَ',
    kasrah: 'طِ',
    dhommah: 'طُ',
    makhrajCue: 'Heavy emphatic pharyngealized Ta (tafkhim), strong dark resonance.',
    emphatic: true,
  },
  zho: {
    fathah: 'ظَ',
    kasrah: 'ظِ',
    dhommah: 'ظُ',
    makhrajCue: 'Heavy emphatic interdental Zha with tongue tip between teeth and raised tongue root (tafkhim).',
    emphatic: true,
  },
  ain: {
    fathah: 'عَ',
    kasrah: 'عِ',
    dhommah: 'عُ',
    makhrajCue: 'Deep voiced pharyngeal Ayn from middle of throat with authentic Fusha throat constriction.',
  },
  ghain: {
    fathah: 'غَ',
    kasrah: 'غِ',
    dhommah: 'غُ',
    makhrajCue: 'Heavy voiced uvular Ghayn from upper throat with tafkhim.',
    emphatic: true,
  },
  fa: {
    fathah: 'فَ',
    kasrah: 'فِ',
    dhommah: 'فُ',
    makhrajCue: 'Crisp labiodental Fa (tarqiq).',
  },
  qof: {
    fathah: 'قَ',
    kasrah: 'قِ',
    dhommah: 'قُ',
    makhrajCue: 'Deep heavy uvular Qaf from back of tongue against soft palate (tafkhim, never light k).',
    emphatic: true,
  },
  kaf: {
    fathah: 'كَ',
    kasrah: 'كِ',
    dhommah: 'كُ',
    makhrajCue: 'Light velar Kaf with slight breath (hams), tarqiq.',
  },
  lam: {
    fathah: 'لَ',
    kasrah: 'لِ',
    dhommah: 'لُ',
    makhrajCue: 'Light alveolar Lam (tarqiq).',
  },
  mim: {
    fathah: 'مَ',
    kasrah: 'مِ',
    dhommah: 'مُ',
    makhrajCue: 'Light bilabial Mim (tarqiq).',
  },
  nun: {
    fathah: 'نَ',
    kasrah: 'نِ',
    dhommah: 'نُ',
    makhrajCue: 'Light alveolar Nun (tarqiq).',
  },
  wau: {
    fathah: 'وَ',
    kasrah: 'وِ',
    dhommah: 'وُ',
    makhrajCue: 'Rounded bilabial Waw (tarqiq).',
  },
  ha_simpul: {
    fathah: 'هَ',
    kasrah: 'هِ',
    dhommah: 'هُ',
    makhrajCue: 'Soft deep glottal Ha from bottom of throat (chest breath), distinct from sharp pharyngeal Ha.',
  },
  ya: {
    fathah: 'يَ',
    kasrah: 'يِ',
    dhommah: 'يُ',
    makhrajCue: 'Light palatal Ya (tarqiq).',
  },
};

const BARIS_VOWEL_CUE: Record<BarisKey, string> = {
  fathah: 'short crisp Fathah vowel (1 harakat open /a/)',
  kasrah: 'short crisp Kasrah vowel (1 harakat /i/)',
  dhommah: 'short crisp Dhommah vowel (1 harakat rounded /u/)',
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CACHE_DIR = '/tmp/alheja-fusha-tts';

// speechMetadata and speechConfig require v1beta on @google/genai >= 3.0.0
const apiKey = process.env.GEMINI_API_KEY?.trim() || '';
const ttsAi = apiKey
  ? new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const memoryCache = new Map<string, Buffer>();
const inFlight = new Map<string, Promise<Buffer>>();

async function ensureCacheDir() {
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
  } catch {
    // Ignore cache dir creation errors
  }
}

async function generateFushaAudio(
  cacheKey: string,
  spokenText: string,
  styleInstruction: string,
  voiceName: 'Charon' | 'Kore'
): Promise<Buffer> {
  const memHit = memoryCache.get(cacheKey);
  if (memHit) return memHit;

  const diskPath = path.join(CACHE_DIR, `${cacheKey}.wav`);
  try {
    const diskBuf = await fs.readFile(diskPath);
    if (diskBuf.length > 44) {
      memoryCache.set(cacheKey, diskBuf);
      return diskBuf;
    }
  } catch {
    // Cache miss
  }

  const pending = inFlight.get(cacheKey);
  if (pending) return pending;

  const task = (async () => {
    if (!ttsAi) {
      throw new Error('GEMINI_API_KEY_NOT_CONFIGURED');
    }

    const response = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: spokenText,
              speechMetadata: {
                style: styleInstruction,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const base64Audio =
      response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error('EMPTY_TTS_AUDIO_RESPONSE');
    }

    const wavBuffer = Buffer.from(base64Audio, 'base64');
    memoryCache.set(cacheKey, wavBuffer);
    await ensureCacheDir();
    fs.writeFile(diskPath, wavBuffer).catch(() => {});
    return wavBuffer;
  })();

  inFlight.set(cacheKey, task);
  try {
    return await task;
  } finally {
    inFlight.delete(cacheKey);
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.use('/api', express.json({ limit: '64kb' }));

  const allowedOrigin = process.env.ALLOWED_ORIGIN?.trim() || '';
  if (allowedOrigin) {
    app.use('/api', (req: Request, res: Response, next: NextFunction) => {
      const reqOrigin = req.headers.origin;
      if (reqOrigin && reqOrigin === allowedOrigin) {
        res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      }
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
      next();
    });
  }

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      ttsReady: Boolean(ttsAi),
      dbReady: isTursoConfigured(),
    });
  });

  const requireTeacherAuth = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const db = await getTursoDb();
      if (!db) {
        res.status(503).json({ error: 'Pangkalan data Turso belum dikonfigurasi.' });
        return;
      }
      const valid = await verifyTeacherToken(db, req.headers.authorization);
      if (!valid) {
        res.status(401).json({ error: 'Sesi guru tidak sah atau telah tamat tempoh.' });
        return;
      }
      next();
    } catch (err) {
      console.error('Auth verification error:', err);
      res.status(500).json({ error: 'Gagal mengesahkan sesi guru.' });
    }
  };

  app.get('/api/auth/status', async (_req: Request, res: Response) => {
    try {
      const db = await getTursoDb();
      if (!db) {
        res.status(503).json({ error: 'Pangkalan data Turso belum dikonfigurasi.' });
        return;
      }
      const status = await getAuthStatus(db);
      res.json(status);
    } catch (err) {
      console.error('Auth status error:', err);
      res.status(500).json({ error: 'Gagal menyemak status pengesahan.' });
    }
  });

  app.post('/api/auth/setup', async (req: Request, res: Response) => {
    try {
      const db = await getTursoDb();
      if (!db) {
        res.status(503).json({ error: 'Pangkalan data Turso belum dikonfigurasi.' });
        return;
      }
      const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
      const outcome = await claimFirstTeacherPasscode(db, passcode);
      if (outcome === 'invalid') {
        res.status(400).json({ error: 'Kata laluan mestilah sekurang-kurangnya 4 aksara.' });
        return;
      }
      if (outcome === 'already_configured') {
        res.status(409).json({ error: 'Kata laluan guru sudah ditetapkan sebelum ini.' });
        return;
      }
      const session = await issueTeacherToken(db);
      res.json(session);
    } catch (err) {
      console.error('Auth setup error:', err);
      res.status(500).json({ error: 'Gagal menetapkan kata laluan guru.' });
    }
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    try {
      const db = await getTursoDb();
      if (!db) {
        res.status(503).json({ error: 'Pangkalan data Turso belum dikonfigurasi.' });
        return;
      }
      const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
      const valid = await verifyTeacherPasscode(db, passcode);
      if (!valid) {
        res.status(401).json({ error: 'Kata laluan guru tidak tepat.' });
        return;
      }
      const session = await issueTeacherToken(db);
      res.json(session);
    } catch (err) {
      console.error('Auth login error:', err);
      res.status(500).json({ error: 'Gagal log masuk.' });
    }
  });

  app.get('/api/students', requireTeacherAuth, async (_req: Request, res: Response) => {
    try {
      const db = await getTursoDb();
      if (!db) {
        res.status(503).json({ error: 'Pangkalan data Turso belum dikonfigurasi.' });
        return;
      }
      const students = await listStudentRecords(db);
      res.json({ students });
    } catch (err) {
      console.error('List students error:', err);
      res.status(500).json({ error: 'Gagal memuat turun rekod murid.' });
    }
  });

  app.put('/api/students/:id', requireTeacherAuth, async (req: Request, res: Response) => {
    try {
      const db = await getTursoDb();
      if (!db) {
        res.status(503).json({ error: 'Pangkalan data Turso belum dikonfigurasi.' });
        return;
      }
      const id = sanitizeStudentId(req.params.id);
      const studentName = sanitizeStudentName(req.body?.studentName);
      if (!id || !studentName) {
        res.status(400).json({ error: 'ID atau nama murid tidak sah.' });
        return;
      }
      const allRecords = sanitizeAllBarisRecords(req.body?.allRecords);
      const student = await upsertStudentRecord(db, id, studentName, allRecords);
      res.json({ student });
    } catch (err) {
      console.error('Upsert student error:', err);
      res.status(500).json({ error: 'Gagal menyimpan rekod murid ke Turso.' });
    }
  });

  app.delete('/api/students/:id', requireTeacherAuth, async (req: Request, res: Response) => {
    try {
      const db = await getTursoDb();
      if (!db) {
        res.status(503).json({ error: 'Pangkalan data Turso belum dikonfigurasi.' });
        return;
      }
      const id = sanitizeStudentId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'ID murid tidak sah.' });
        return;
      }
      const deleted = await deleteStudentRecord(db, id);
      res.json({ deleted });
    } catch (err) {
      console.error('Delete student error:', err);
      res.status(500).json({ error: 'Gagal memadam rekod murid.' });
    }
  });

  app.get('/api/tts', async (req: Request, res: Response) => {
    if (!ttsAi) {
      res.status(503).json({ error: 'TTS service unavailable' });
      return;
    }

    const keywordParam =
      typeof req.query.keyword === 'string' ? req.query.keyword.trim() : '';

    if (keywordParam) {
      const sanitized = keywordParam.replace(/[^a-zA-Z0-9\s'-]/g, '').slice(0, 32);
      if (!sanitized) {
        res.status(400).json({ error: 'Invalid keyword' });
        return;
      }
      const cacheKey = `kw_${sanitized.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
      try {
        const wav = await generateFushaAudio(
          cacheKey,
          sanitized.toLowerCase().replace(/'/g, ''),
          'Clear, warm Bahasa Melayu primary school teacher speaking ONLY the single Malay word gently and distinctly for young children.',
          'Charon'
        );
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.send(wav);
      } catch (err) {
        console.error('Keyword TTS error:', err);
        res.status(502).json({ error: 'Failed to generate keyword audio' });
      }
      return;
    }

    const letterId =
      typeof req.query.letterId === 'string' ? req.query.letterId.trim() : '';
    const baris = typeof req.query.baris === 'string' ? req.query.baris.trim() : '';

    if (
      !letterId ||
      !(letterId in FUSHA_SPEECH_MAP) ||
      (baris !== 'fathah' && baris !== 'kasrah' && baris !== 'dhommah')
    ) {
      res.status(400).json({ error: 'Invalid letterId or baris' });
      return;
    }

    const spec = FUSHA_SPEECH_MAP[letterId];
    const spokenText = spec[baris];
    const vowelCue = BARIS_VOWEL_CUE[baris];
    const roAdjust =
      letterId === 'ro' && baris === 'kasrah'
        ? 'Light tarqiq alveolar Ra with kasrah.'
        : letterId === 'ro'
          ? 'Heavy tafkhim alveolar Ra.'
          : '';

    const styleInstruction = [
      'Authentic Classical Arabic (Fusha) Quranic Qari and Tajwid teacher.',
      'Speak ONLY the exact single short Arabic Hijaiyyah syllable shown, using pure Classical Arabic Fusha pronunciation.',
      'Do NOT name the letter (do not say Alif, Baa, Taa, Tha, Jiim, Ha, Kho, Dal, etc.) and do NOT add extra words.',
      `Use a ${vowelCue} without excessive madd elongation.`,
      roAdjust || spec.makhrajCue,
    ]
      .filter(Boolean)
      .join(' ');

    const cacheKey = `fusha_charon_${letterId}_${baris}`;
    try {
      const wav = await generateFushaAudio(cacheKey, spokenText, styleInstruction, 'Charon');
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(wav);
    } catch (err) {
      console.error('Fusha TTS error:', err);
      res.status(502).json({ error: 'Failed to generate Arabic Fusha audio' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Modul Al-Heja server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
