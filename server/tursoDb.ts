import crypto from 'node:crypto';
import { createClient, type Client } from '@libsql/client';

export type BarisType = 'fathah' | 'kasrah' | 'dhommah';
export type RecordSymbol = '/' | 'X' | 'U' | 'M' | null;
export type AllBarisRecords = Record<BarisType, Record<string, RecordSymbol>>;

export interface StudentRecordRow {
  id: string;
  studentName: string;
  allRecords: AllBarisRecords;
  updatedAt: string;
}

const VALID_LETTER_IDS = new Set<string>([
  'alif',
  'ba',
  'ta',
  'tha',
  'jim',
  'ha',
  'kho',
  'dal',
  'dzal',
  'ro',
  'zai',
  'sin',
  'syin',
  'sod',
  'dhod',
  'tho',
  'zho',
  'ain',
  'ghain',
  'fa',
  'qof',
  'kaf',
  'lam',
  'mim',
  'nun',
  'wau',
  'ha_simpul',
  'ya',
]);

const VALID_BARIS: BarisType[] = ['fathah', 'kasrah', 'dhommah'];
const VALID_SYMBOLS = new Set<RecordSymbol>(['/', 'X', 'U', 'M', null]);

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

let cachedClient: Client | null = null;
let cachedConfigKey = '';
let schemaInitialized = false;
let schemaInitPromise: Promise<void> | null = null;

export function isTursoConfigured(): boolean {
  const url = process.env.TURSO_DATABASE_URL?.trim() || '';
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || '';
  return Boolean(url && authToken);
}

export async function getTursoDb(): Promise<Client | null> {
  const url = process.env.TURSO_DATABASE_URL?.trim() || '';
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || '';
  if (!url || !authToken) {
    return null;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error('Invalid TURSO_DATABASE_URL format');
  }
  if (parsedUrl.protocol !== 'libsql:' && parsedUrl.protocol !== 'https:') {
    throw new Error('Unsupported TURSO_DATABASE_URL protocol');
  }

  const configKey = `${url}::${authToken.slice(0, 8)}`;
  if (!cachedClient || cachedConfigKey !== configKey) {
    cachedClient = createClient({ url, authToken });
    cachedConfigKey = configKey;
    schemaInitialized = false;
    schemaInitPromise = null;
  }

  if (!schemaInitialized) {
    if (!schemaInitPromise) {
      schemaInitPromise = (async () => {
        await cachedClient!.execute(`
          CREATE TABLE IF NOT EXISTS student_records (
            id TEXT PRIMARY KEY,
            student_name TEXT NOT NULL,
            records_json TEXT NOT NULL,
            updated_at TEXT NOT NULL
          )
        `);
        await cachedClient!.execute(`
          CREATE TABLE IF NOT EXISTS app_settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL,
            updated_at TEXT NOT NULL
          )
        `);
        await cachedClient!.execute(`
          CREATE TABLE IF NOT EXISTS teacher_sessions (
            token_hash TEXT PRIMARY KEY,
            expires_at INTEGER NOT NULL
          )
        `);
        schemaInitialized = true;
      })().catch((err) => {
        schemaInitPromise = null;
        throw err;
      });
    }
    await schemaInitPromise;
  }

  return cachedClient;
}

function hashPasscodeScrypt(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscodeScrypt(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  try {
    const expectedBuf = Buffer.from(hexHash, 'hex');
    const actualBuf = crypto.scryptSync(passcode, salt, 64);
    if (expectedBuf.length !== actualBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, actualBuf);
  } catch {
    return false;
  }
}

function verifyConstantTimeString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function getAuthStatus(db: Client): Promise<{
  configured: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
}> {
  const envPasscode = process.env.TEACHER_PASSCODE?.trim();
  if (envPasscode) {
    return { configured: true, mode: 'env' };
  }

  const res = await db.execute({
    sql: 'SELECT value FROM app_settings WHERE key = ? LIMIT 1',
    args: ['teacher_passcode_hash'],
  });
  if (res.rows.length > 0) {
    return { configured: true, mode: 'claimed' };
  }
  return { configured: false, mode: 'unclaimed' };
}

export async function claimFirstTeacherPasscode(
  db: Client,
  passcode: string
): Promise<'claimed' | 'already_configured' | 'invalid'> {
  if (process.env.TEACHER_PASSCODE?.trim()) {
    return 'already_configured';
  }
  if (typeof passcode !== 'string' || passcode.length < 4 || passcode.length > 128) {
    return 'invalid';
  }

  const hashed = hashPasscodeScrypt(passcode);
  const now = new Date().toISOString();
  const result = await db.execute({
    sql: 'INSERT OR IGNORE INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)',
    args: ['teacher_passcode_hash', hashed, now],
  });

  return result.rowsAffected > 0 ? 'claimed' : 'already_configured';
}

export async function verifyTeacherPasscode(
  db: Client,
  passcode: string
): Promise<boolean> {
  if (typeof passcode !== 'string' || passcode.length === 0 || passcode.length > 128) {
    return false;
  }

  const envPasscode = process.env.TEACHER_PASSCODE?.trim();
  if (envPasscode) {
    return verifyConstantTimeString(passcode, envPasscode);
  }

  const res = await db.execute({
    sql: 'SELECT value FROM app_settings WHERE key = ? LIMIT 1',
    args: ['teacher_passcode_hash'],
  });
  if (res.rows.length === 0) {
    return false;
  }
  const stored = String(res.rows[0].value || '');
  return verifyPasscodeScrypt(passcode, stored);
}

function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function issueTeacherToken(
  db: Client
): Promise<{ token: string; expiresAt: number }> {
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashSessionToken(token);

  // Clean up expired sessions opportunistically and insert new session
  await db.execute({
    sql: 'DELETE FROM teacher_sessions WHERE expires_at <= ?',
    args: [now],
  });
  await db.execute({
    sql: 'INSERT INTO teacher_sessions (token_hash, expires_at) VALUES (?, ?)',
    args: [tokenHash, expiresAt],
  });

  return { token, expiresAt };
}

export async function verifyTeacherToken(
  db: Client,
  authHeader: string | undefined
): Promise<boolean> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token || token.length > 256) return false;

  const tokenHash = hashSessionToken(token);
  const res = await db.execute({
    sql: 'SELECT expires_at FROM teacher_sessions WHERE token_hash = ? LIMIT 1',
    args: [tokenHash],
  });
  if (res.rows.length === 0) return false;

  const expiresAt = Number(res.rows[0].expires_at || 0);
  if (Date.now() > expiresAt) {
    await db.execute({
      sql: 'DELETE FROM teacher_sessions WHERE token_hash = ?',
      args: [tokenHash],
    });
    return false;
  }
  return true;
}

export async function revokeTeacherToken(
  db: Client,
  authHeader: string | undefined
): Promise<void> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return;
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token || token.length > 256) return;
  await db.execute({
    sql: 'DELETE FROM teacher_sessions WHERE token_hash = ?',
    args: [hashSessionToken(token)],
  });
}

export function sanitizeStudentId(rawId: unknown): string | null {
  if (typeof rawId !== 'string') return null;
  const trimmed = rawId.trim();
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(trimmed)) return null;
  return trimmed;
}

export function sanitizeStudentName(rawName: unknown): string | null {
  if (typeof rawName !== 'string') return null;
  const trimmed = rawName.trim().slice(0, 80);
  if (trimmed.length === 0) return null;
  return trimmed;
}

export function sanitizeAllBarisRecords(raw: unknown): AllBarisRecords {
  const clean: AllBarisRecords = {
    fathah: {},
    kasrah: {},
    dhommah: {},
  };
  if (!raw || typeof raw !== 'object') {
    return clean;
  }

  const input = raw as Record<string, unknown>;
  for (const baris of VALID_BARIS) {
    const barisObj = input[baris];
    if (!barisObj || typeof barisObj !== 'object') continue;
    for (const [letterId, sym] of Object.entries(barisObj as Record<string, unknown>)) {
      if (!VALID_LETTER_IDS.has(letterId)) continue;
      if (VALID_SYMBOLS.has(sym as RecordSymbol)) {
        clean[baris][letterId] = sym as RecordSymbol;
      }
    }
  }
  return clean;
}

export async function listStudentRecords(db: Client): Promise<StudentRecordRow[]> {
  const res = await db.execute(
    'SELECT id, student_name, records_json, updated_at FROM student_records ORDER BY updated_at DESC'
  );
  return res.rows.map((row) => {
    let parsedRecords: AllBarisRecords = { fathah: {}, kasrah: {}, dhommah: {} };
    try {
      parsedRecords = sanitizeAllBarisRecords(JSON.parse(String(row.records_json || '{}')));
    } catch {
      // Fallback to empty records if malformed
    }
    return {
      id: String(row.id),
      studentName: String(row.student_name),
      allRecords: parsedRecords,
      updatedAt: String(row.updated_at),
    };
  });
}

export async function upsertStudentRecord(
  db: Client,
  id: string,
  studentName: string,
  allRecords: AllBarisRecords
): Promise<StudentRecordRow> {
  const updatedAt = new Date().toISOString();
  const recordsJson = JSON.stringify(allRecords);
  await db.execute({
    sql: `
      INSERT INTO student_records (id, student_name, records_json, updated_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        student_name = excluded.student_name,
        records_json = excluded.records_json,
        updated_at = excluded.updated_at
    `,
    args: [id, studentName, recordsJson, updatedAt],
  });
  return { id, studentName, allRecords, updatedAt };
}

export async function deleteStudentRecord(db: Client, id: string): Promise<boolean> {
  const res = await db.execute({
    sql: 'DELETE FROM student_records WHERE id = ?',
    args: [id],
  });
  return res.rowsAffected > 0;
}
