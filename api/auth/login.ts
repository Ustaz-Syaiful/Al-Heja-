import type { ServerResponse } from 'node:http';
import {
  getTursoDb,
  issueTeacherToken,
  verifyTeacherPasscode,
} from '../../server/tursoDb';
import {
  applySecurityAndCors,
  readJsonBody,
  sendJson,
  type VercelReq,
} from '../_utils';

export default async function handler(req: VercelReq, res: ServerResponse): Promise<void> {
  if (applySecurityAndCors(req, res)) return;
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  try {
    const db = await getTursoDb();
    if (!db) {
      sendJson(res, 503, { error: 'Pangkalan data Turso belum dikonfigurasi.' });
      return;
    }
    const body = await readJsonBody(req);
    const passcode = typeof body.passcode === 'string' ? body.passcode : '';
    const valid = await verifyTeacherPasscode(db, passcode);
    if (!valid) {
      sendJson(res, 401, { error: 'Kata laluan guru tidak tepat.' });
      return;
    }
    const session = await issueTeacherToken(db);
    sendJson(res, 200, session);
  } catch (err) {
    if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, { error: 'Saiz data terlalu besar.' });
      return;
    }
    console.error('Vercel auth login error:', err);
    sendJson(res, 500, { error: 'Gagal log masuk.' });
  }
}
