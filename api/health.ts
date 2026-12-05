import type { ServerResponse } from 'node:http';
import { isTursoConfigured } from '../server/tursoDb';
import { applySecurityAndCors, sendJson, type VercelReq } from './_utils';

export default function handler(req: VercelReq, res: ServerResponse): void {
  if (applySecurityAndCors(req, res)) return;
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  sendJson(res, 200, {
    ok: true,
    ttsReady: Boolean(process.env.GEMINI_API_KEY?.trim()),
    dbReady: isTursoConfigured(),
  });
}
