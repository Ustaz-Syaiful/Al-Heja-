import type { ServerResponse } from 'node:http';
import { getAuthStatus, getTursoDb } from '../../server/tursoDb';
import { applySecurityAndCors, sendJson, type VercelReq } from '../_utils';

export default async function handler(req: VercelReq, res: ServerResponse): Promise<void> {
  if (applySecurityAndCors(req, res)) return;
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  try {
    const db = await getTursoDb();
    if (!db) {
      sendJson(res, 503, { error: 'Pangkalan data Turso belum dikonfigurasi.' });
      return;
    }
    const status = await getAuthStatus(db);
    sendJson(res, 200, status);
  } catch (err) {
    console.error('Vercel auth status error:', err);
    sendJson(res, 500, { error: 'Gagal menyemak status pengesahan.' });
  }
}
