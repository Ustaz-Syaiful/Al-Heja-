import React, { useState } from 'react';
import {
  RotateCcw,
  Shuffle,
  ArrowRight,
  Database,
  Lock,
  UserPlus,
  Trash2,
  LogOut,
  Save,
} from 'lucide-react';
import {
  BARIS_INFO,
  BarisType,
  HIJAIYYAH_LETTERS,
  RecordSymbol,
} from '../data/alHejaData';
import {
  AuthStatusResponse,
  loginTeacherPasscode,
  setupInitialTeacherPasscode,
  TursoStudentRecord,
} from '../utils/tursoSync';

interface RecordSheetViewProps {
  studentId: string;
  studentName: string;
  onChangeStudentName: (name: string) => void;
  activeBaris: BarisType;
  allRecords: Record<BarisType, Record<string, RecordSymbol>>;
  onUpdateSymbol: (baris: BarisType, letterId: string, symbol: RecordSymbol) => void;
  onResetBaris: (baris: BarisType) => void;
  onStartDrill: (baris: BarisType) => void;
  onStartTest: (baris: BarisType) => void;
  dbReady: boolean;
  authStatus: AuthStatusResponse | null;
  isAuthenticated: boolean;
  tursoStudents: TursoStudentRecord[];
  syncBusy: boolean;
  syncError: string | null;
  onAuthSuccess: (token: string) => void;
  onLogoutTeacher: () => void;
  onSelectTursoStudent: (student: TursoStudentRecord) => void;
  onCreateTursoStudent: (name: string) => Promise<void>;
  onDeleteTursoStudent: (id: string) => Promise<void>;
  onManualSync: () => void;
}

const SYMBOL_CYCLE: RecordSymbol[] = [null, '/', 'X', 'U', 'M'];

function getSymbolStyle(sym: RecordSymbol): {
  label: string;
  classes: string;
} {
  switch (sym) {
    case '/':
      return {
        label: '/',
        classes: 'bg-emerald-50 text-emerald-800 border-emerald-200 font-bold',
      };
    case 'M':
      return {
        label: 'M',
        classes: 'bg-teal-700 text-white border-teal-700 font-bold',
      };
    case 'X':
      return {
        label: 'X',
        classes: 'bg-red-50 text-red-700 border-red-200 font-bold',
      };
    case 'U':
      return {
        label: 'U',
        classes: 'bg-amber-50 text-amber-800 border-amber-200 font-bold',
      };
    default:
      return {
        label: '—',
        classes: 'bg-white text-slate-300 border-slate-200 hover:border-slate-300',
      };
  }
}

export const RecordSheetView: React.FC<RecordSheetViewProps> = ({
  studentId,
  studentName,
  onChangeStudentName,
  activeBaris,
  allRecords,
  onUpdateSymbol,
  onResetBaris,
  onStartDrill,
  onStartTest,
  dbReady,
  authStatus,
  isAuthenticated,
  tursoStudents,
  syncBusy,
  syncError,
  onAuthSuccess,
  onLogoutTeacher,
  onSelectTursoStudent,
  onCreateTursoStudent,
  onDeleteTursoStudent,
  onManualSync,
}) => {
  const [passcodeInput, setPasscodeInput] = useState<string>('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [newStudentName, setNewStudentName] = useState<string>('');

  const leftColumn = HIJAIYYAH_LETTERS.slice(0, 14);
  const rightColumn = HIJAIYYAH_LETTERS.slice(14, 28);

  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (authStatus?.mode === 'unclaimed') {
      if (passcodeInput.length < 4) {
        setAuthError('Kata laluan mestilah sekurang-kurangnya 4 aksara.');
        return;
      }
      if (passcodeInput !== confirmPasscodeInput) {
        setAuthError('Pengesahan kata laluan tidak sepadan.');
        return;
      }
      setAuthLoading(true);
      const res = await setupInitialTeacherPasscode(passcodeInput);
      setAuthLoading(false);
      if ('error' in res) {
        setAuthError(res.error);
        return;
      }
      setPasscodeInput('');
      setConfirmPasscodeInput('');
      onAuthSuccess(res.token);
      return;
    }

    setAuthLoading(true);
    const res = await loginTeacherPasscode(passcodeInput);
    setAuthLoading(false);
    if ('error' in res) {
      setAuthError(res.error);
      return;
    }
    setPasscodeInput('');
    onAuthSuccess(res.token);
  };

  const handleAddStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newStudentName.trim();
    if (!trimmed) return;
    await onCreateTursoStudent(trimmed);
    setNewStudentName('');
  };

  const countStats = (baris: BarisType) => {
    const rec = allRecords[baris];
    const values = Object.values(rec);
    const mastered = values.filter((v) => v === '/' || v === 'M').length;
    const weak = values.filter((v) => v === 'X' || v === 'U').length;
    return { mastered, weak, tested: mastered + weak };
  };

  const activeStats = countStats(activeBaris);
  const barisMeta = BARIS_INFO[activeBaris];

  const handleCycleSymbol = (letterId: string) => {
    const cur = allRecords[activeBaris][letterId] || null;
    const idx = SYMBOL_CYCLE.indexOf(cur);
    const next = SYMBOL_CYCLE[(idx + 1) % SYMBOL_CYCLE.length];
    onUpdateSymbol(activeBaris, letterId, next);
  };

  const renderHalfTable = (letters: typeof HIJAIYYAH_LETTERS, startIdx: number) => (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
            <th className="py-2.5 px-3 w-12 tabular-nums">Bil</th>
            <th className="py-2.5 px-3">Huruf ({barisMeta.label})</th>
            <th className="py-2.5 px-3">Kata Kunci</th>
            <th className="py-2.5 px-3 text-center w-24">Rekod</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {letters.map((letter, idx) => {
            const sym = allRecords[activeBaris][letter.id] || null;
            const style = getSymbolStyle(sym);
            const entry = letter[activeBaris];

            return (
              <tr key={letter.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-2 px-3 text-xs text-slate-400 tabular-nums">
                  {startIdx + idx + 1}
                </td>
                <td className="py-2 px-3">
                  <div className="flex items-center gap-3">
                    <span className="font-arabic text-2xl font-bold text-slate-900 w-7 text-center">
                      {entry.glyph}
                    </span>
                    <span className="font-medium text-slate-800">{letter.name}</span>
                  </div>
                </td>
                <td className="py-2 px-3 text-xs font-medium text-slate-500">
                  {entry.keyword}
                </td>
                <td className="py-2 px-3 text-center">
                  <button
                    type="button"
                    onClick={() => handleCycleSymbol(letter.id)}
                    title="Klik untuk tukar tanda rekod (/, X, U, M)"
                    className={`inline-flex h-8 w-12 items-center justify-center rounded-md border text-xs transition-colors ${style.classes}`}
                  >
                    {style.label}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header & Student Info */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Lembaran Rekod Modul Al-Heja</span>
            <span aria-hidden="true">·</span>
            <span>{barisMeta.label}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {activeStats.mastered} Menguasai · {activeStats.weak} Perlu Latih Tubi
            </span>
          </div>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Rekod Penguasaan Huruf Murid
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="student-name" className="text-xs font-medium text-slate-600 whitespace-nowrap">
              Nama Murid:
            </label>
            <input
              id="student-name"
              type="text"
              value={studentName}
              onChange={(e) => onChangeStudentName(e.target.value)}
              placeholder="Contoh: Ahmad"
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 w-44"
            />
          </div>

          <button
            type="button"
            onClick={() => onResetBaris(activeBaris)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
            Set Semula {barisMeta.label}
          </button>

          {activeStats.weak > 0 ? (
            <button
              type="button"
              onClick={() => onStartDrill(activeBaris)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Latih Tubi ({activeStats.weak} Huruf)
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onStartTest(activeBaris)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              Uji Murid (Ya' → Alif)
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Turso Cloud Sync Panel (shown when Turso backend is configured) */}
      {dbReady && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
          {!isAuthenticated ? (
            <form
              onSubmit={handlePasscodeSubmit}
              className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Lock className="h-4 w-4 text-teal-700" />
                  <span>
                    {authStatus?.mode === 'unclaimed'
                      ? 'Tetapkan Kata Laluan Guru (Kali Pertama) — Turso'
                      : 'Log Masuk Guru Untuk Simpanan Turso'}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {authStatus?.mode === 'unclaimed'
                    ? 'Cipta kata laluan guru (minimum 4 aksara) untuk melindungi rekod murid dalam pangkalan data Turso.'
                    : 'Masukkan kata laluan guru untuk memuatkan dan menyegerakkan rekod murid dengan Turso.'}
                </p>
                {authError && (
                  <p className="text-xs font-semibold text-red-700">{authError}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="password"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Kata laluan guru"
                  aria-label="Kata laluan guru"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 w-44"
                  required
                />
                {authStatus?.mode === 'unclaimed' && (
                  <input
                    type="password"
                    value={confirmPasscodeInput}
                    onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                    placeholder="Sahkan kata laluan"
                    aria-label="Sahkan kata laluan"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 w-44"
                    required
                  />
                )}
                <button
                  type="submit"
                  disabled={authLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  <Database className="h-3.5 w-3.5" />
                  <span>
                    {authLoading
                      ? 'Memproses...'
                      : authStatus?.mode === 'unclaimed'
                        ? 'Tetapkan & Buka Turso'
                        : 'Buka Rekod Turso'}
                  </span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Database className="h-4 w-4 text-teal-700" />
                  <span>Senarai Murid Dalam Turso ({tursoStudents.length})</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onManualSync}
                    disabled={syncBusy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100 disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{syncBusy ? 'Menyimpan...' : 'Simpan ke Turso'}</span>
                  </button>
                  {tursoStudents.length > 1 && (
                    <button
                      type="button"
                      onClick={() => void onDeleteTursoStudent(studentId)}
                      disabled={syncBusy}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50 transition-colors whitespace-nowrap"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Padam Murid</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onLogoutTeacher}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Log Keluar</span>
                  </button>
                </div>
              </div>

              {syncError && (
                <p className="text-xs font-semibold text-red-700">{syncError}</p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {tursoStudents.map((st) => {
                    const isActive = st.id === studentId;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => onSelectTursoStudent(st)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          isActive
                            ? 'border-teal-700 bg-teal-700 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {st.studentName}
                      </button>
                    );
                  })}
                </div>

                <form onSubmit={handleAddStudentSubmit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    placeholder="Nama murid baharu"
                    aria-label="Nama murid baharu"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 w-40"
                  />
                  <button
                    type="submit"
                    disabled={syncBusy || !newStudentName.trim()}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40 transition-colors whitespace-nowrap"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>Tambah Murid</span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Legend matching Page 4 of MODUL AL-HEJA PDF */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-9 items-center justify-center rounded border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-800">
              /
            </span>
            <span className="text-xs font-bold text-slate-900">Menguasai (/)</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            Menyebut dengan tepat bunyi huruf dalam tempoh 5 saat.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-9 items-center justify-center rounded border border-red-200 bg-red-50 text-xs font-bold text-red-700">
              X
            </span>
            <span className="text-xs font-bold text-slate-900">Tidak Menguasai</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            Tidak dapat menyebut bunyi huruf dalam tempoh 5 saat.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-9 items-center justify-center rounded border border-amber-200 bg-amber-50 text-xs font-bold text-amber-800">
              U
            </span>
            <span className="text-xs font-bold text-slate-900">Ulang Semula (U)</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            Gagap, lambat, atau huruf dikuasai yang ditanda tidak menguasai semasa latih tubi.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-9 items-center justify-center rounded border border-teal-700 bg-teal-700 text-xs font-bold text-white">
              M
            </span>
            <span className="text-xs font-bold text-slate-900">Menguasai Lancar</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            Menguasai dengan lancar bacaan bunyi huruf selepas latih tubi.
          </p>
        </div>
      </div>

      {/* Two-Column Rekod Table matching PDF layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {renderHalfTable(leftColumn, 0)}
        {renderHalfTable(rightColumn, 14)}
      </div>
    </div>
  );
};
