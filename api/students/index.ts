import type { ServerResponse } from 'node:http';
import {
  getTursoDb,
  listStudentRecords,
  verifyTeacherToken,
} from '../../server/tursoDb';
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
    const valid = await verifyTeacherToken(db, req.headers.authorization);
    if (!valid) {
      sendJson(res, 401, { error: 'Sesi guru tidak sah atau telah tamat tempoh.' });
      return;
    }
    const students = await listStudentRecords(db);
    sendJson(res, 200, { students });
  } catch (err) {
    console.error('Vercel list students error:', err);
    sendJson(res, 500, { error: 'Gagal memuat turun rekod murid.' });
  }
}
