import type { ServerResponse } from 'node:http';
import {
  claimFirstTeacherPasscode,
  getTursoDb,
  issueTeacherToken,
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
    const outcome = await claimFirstTeacherPasscode(db, passcode);
    if (outcome === 'invalid') {
      sendJson(res, 400, { error: 'Kata laluan mestilah sekurang-kurangnya 4 aksara.' });
      return;
    }
    if (outcome === 'already_configured') {
      sendJson(res, 409, { error: 'Kata laluan guru sudah ditetapkan sebelum ini.' });
      return;
    }
    const session = await issueTeacherToken(db);
    sendJson(res, 200, session);
  } catch (err) {
    if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, { error: 'Saiz data terlalu besar.' });
      return;
    }
    console.error('Vercel auth setup error:', err);
    sendJson(res, 500, { error: 'Gagal menetapkan kata laluan guru.' });
  }
}
