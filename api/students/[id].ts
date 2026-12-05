import type { ServerResponse } from 'node:http';
import {
  deleteStudentRecord,
  getTursoDb,
  sanitizeAllBarisRecords,
  sanitizeStudentId,
  sanitizeStudentName,
  upsertStudentRecord,
  verifyTeacherToken,
} from '../../server/tursoDb';
import {
  applySecurityAndCors,
  readJsonBody,
  sendJson,
  type VercelReq,
} from '../_utils';

export default async function handler(req: VercelReq, res: ServerResponse): Promise<void> {
  if (applySecurityAndCors(req, res)) return;
  if (req.method !== 'PUT' && req.method !== 'DELETE') {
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

    const rawQueryId = Array.isArray(req.query?.id) ? req.query?.id[0] : req.query?.id;
    const rawUrlId =
      !rawQueryId && req.url
        ? decodeURIComponent(
            new URL(req.url, 'http://localhost').pathname.split('/').filter(Boolean).pop() || ''
          )
        : '';
    const id = sanitizeStudentId(rawQueryId || rawUrlId);
    if (!id) {
      sendJson(res, 400, { error: 'ID murid tidak sah.' });
      return;
    }

    if (req.method === 'DELETE') {
      const deleted = await deleteStudentRecord(db, id);
      sendJson(res, 200, { deleted });
      return;
    }

    const body = await readJsonBody(req);
    const studentName = sanitizeStudentName(body.studentName);
    if (!studentName) {
      sendJson(res, 400, { error: 'Nama murid tidak sah.' });
      return;
    }
    const allRecords = sanitizeAllBarisRecords(body.allRecords);
    const student = await upsertStudentRecord(db, id, studentName, allRecords);
    sendJson(res, 200, { student });
  } catch (err) {
    if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, { error: 'Saiz data terlalu besar.' });
      return;
    }
    console.error('Vercel student mutation error:', err);
    sendJson(res, 500, { error: 'Gagal memproses rekod murid di Turso.' });
  }
}
