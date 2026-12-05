import { BarisType, RecordSymbol } from '../data/alHejaData';

export type AllBarisRecords = Record<BarisType, Record<string, RecordSymbol>>;

export interface TursoStudentRecord {
  id: string;
  studentName: string;
  allRecords: AllBarisRecords;
  updatedAt: string;
}

export interface AuthStatusResponse {
  configured: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

export async function checkBackendHealth(): Promise<{
  ok: boolean;
  dbReady: boolean;
}> {
  try {
    const res = await fetch(apiUrl('/api/health'));
    if (!res.ok) return { ok: false, dbReady: false };
    const data = (await res.json()) as { ok?: boolean; dbReady?: boolean };
    return { ok: Boolean(data.ok), dbReady: Boolean(data.dbReady) };
  } catch {
    return { ok: false, dbReady: false };
  }
}

export async function fetchAuthStatus(): Promise<AuthStatusResponse | null> {
  try {
    const res = await fetch(apiUrl('/api/auth/status'));
    if (!res.ok) return null;
    return (await res.json()) as AuthStatusResponse;
  } catch {
    return null;
  }
}

export async function setupInitialTeacherPasscode(
  passcode: string
): Promise<{ token: string } | { error: string }> {
  try {
    const res = await fetch(apiUrl('/api/auth/setup'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const data = (await res.json()) as { token?: string; error?: string };
    if (!res.ok || !data.token) {
      return { error: data.error || 'Gagal menetapkan kata laluan.' };
    }
    return { token: data.token };
  } catch {
    return { error: 'Gagal menghubungi pelayan.' };
  }
}

export async function loginTeacherPasscode(
  passcode: string
): Promise<{ token: string } | { error: string }> {
  try {
    const res = await fetch(apiUrl('/api/auth/login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const data = (await res.json()) as { token?: string; error?: string };
    if (!res.ok || !data.token) {
      return { error: data.error || 'Kata laluan tidak sah.' };
    }
    return { token: data.token };
  } catch {
    return { error: 'Gagal menghubungi pelayan.' };
  }
}

export async function fetchTursoStudents(
  token: string
): Promise<{ students: TursoStudentRecord[] } | { error: string; unauthorized?: boolean }> {
  try {
    const res = await fetch(apiUrl('/api/students'), {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      return { error: 'Sesi tamat tempoh. Sila log masuk semula.', unauthorized: true };
    }
    const data = (await res.json()) as { students?: TursoStudentRecord[]; error?: string };
    if (!res.ok) {
      return { error: data.error || 'Gagal memuat turun senarai murid.' };
    }
    return { students: data.students || [] };
  } catch {
    return { error: 'Gagal menghubungi pelayan.' };
  }
}

export async function saveTursoStudent(
  token: string,
  id: string,
  studentName: string,
  allRecords: AllBarisRecords
): Promise<{ student: TursoStudentRecord } | { error: string; unauthorized?: boolean }> {
  try {
    const res = await fetch(apiUrl(`/api/students/${encodeURIComponent(id)}`), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ studentName, allRecords }),
    });
    if (res.status === 401) {
      return { error: 'Sesi tamat tempoh. Sila log masuk semula.', unauthorized: true };
    }
    const data = (await res.json()) as { student?: TursoStudentRecord; error?: string };
    if (!res.ok || !data.student) {
      return { error: data.error || 'Gagal menyimpan rekod ke Turso.' };
    }
    return { student: data.student };
  } catch {
    return { error: 'Gagal menghubungi pelayan.' };
  }
}

export async function deleteTursoStudent(
  token: string,
  id: string
): Promise<{ ok: boolean; error?: string; unauthorized?: boolean }> {
  try {
    const res = await fetch(apiUrl(`/api/students/${encodeURIComponent(id)}`), {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      return { ok: false, error: 'Sesi tamat tempoh.', unauthorized: true };
    }
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      return { ok: false, error: data.error || 'Gagal memadam rekod.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Gagal menghubungi pelayan.' };
  }
}

export function slugifyStudentId(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || 'murid'}-${suffix}`;
}
