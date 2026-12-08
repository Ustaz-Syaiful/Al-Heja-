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
  Check,
} from 'lucide-react';
import {
  BARIS_INFO,
  BarisType,
  HIJAIYYAH_LETTERS,
  RecordSymbol,
} from '../data/alHejaData';
import {
  AllBarisRecords,
  AuthStatusResponse,
  loginTeacherPasscode,
  setupInitialTeacherPasscode,
  TursoStudentRecord,
} from '../utils/tursoSync';

interface RecordSheetViewProps {
  students: TursoStudentRecord[];
  studentId: string;
  studentName: string;
  onChangeStudentName: (name: string) => void;
  onSelectStudent: (id: string) => void;
  onCreateStudent: (name: string) => Promise<void>;
  onDeleteStudent: (id: string) => Promise<void>;
  activeBaris: BarisType;
  allRecords: AllBarisRecords;
  onUpdateSymbol: (baris: BarisType, letterId: string, symbol: RecordSymbol) => void;
  onResetBaris: (baris: BarisType) => void;
  onStartDrill: (baris: BarisType) => void;
  onStartTest: (baris: BarisType) => void;
  dbReady: boolean;
  authStatus: AuthStatusResponse | null;
  isAuthenticated: boolean;
  syncBusy: boolean;
  syncError: string | null;
  onAuthSuccess: (token: string) => void;
  onLogoutTeacher: () => void;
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

function getBarisProgress(records: AllBarisRecords, baris: BarisType) {
  const values = Object.values(records[baris]);
  const mastered = values.filter((v) => v === '/' || v === 'M').length;
  const weak = values.filter((v) => v === 'X' || v === 'U').length;
  return { mastered, weak, tested: mastered + weak };
}

function getStudentOverallProgress(records: AllBarisRecords) {
  const fathah = getBarisProgress(records, 'fathah');
  const kasrah = getBarisProgress(records, 'kasrah');
  const dhommah = getBarisProgress(records, 'dhommah');
  const totalMastered = fathah.mastered + kasrah.mastered + dhommah.mastered;
  const totalWeak = fathah.weak + kasrah.weak + dhommah.weak;
  const percentage = Math.round((totalMastered / 84) * 100);
  return { fathah, kasrah, dhommah, totalMastered, totalWeak, percentage };
}

export const RecordSheetView: React.FC<RecordSheetViewProps> = ({
  students,
  studentId,
  studentName,
  onChangeStudentName,
  onSelectStudent,
  onCreateStudent,
  onDeleteStudent,
  activeBaris,
  allRecords,
  onUpdateSymbol,
  onResetBaris,
  onStartDrill,
  onStartTest,
  dbReady,
  authStatus,
  isAuthenticated,
  syncBusy,
  syncError,
  onAuthSuccess,
  onLogoutTeacher,
  onManualSync,
}) => {
  const [passcodeInput, setPasscodeInput] = useState<string>('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [newStudentName, setNewStudentName] = useState<string>('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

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
    await onCreateStudent(trimmed);
    setNewStudentName('');
  };

  const activeStats = getBarisProgress(allRecords, activeBaris);
  const barisMeta = BARIS_INFO[activeBaris];

  const handleCycleSymbol = (letterId: string) => {
    const cur = allRecords[activeBaris][letterId] || null;
    const idx = SYMBOL_CYCLE.indexOf(cur);
    const next = SYMBOL_CYCLE[(idx + 1) % SYMBOL_CYCLE.length];
    onUpdateSymbol(activeBaris, letterId, next);
  };

  const renderBarisProgressCell = (mastered: number, weak: number) => {
    const pct = Math.round((mastered / 28) * 100);
    return (
      <div className="space-y-1 min-w-[96px]">
        <div className="flex items-baseline justify-between gap-2 text-xs tabular-nums">
          <span className="font-semibold text-slate-800">{mastered}/28</span>
          {weak > 0 && (
            <span className="text-[11px] font-medium text-amber-700">{weak} ulang</span>
          )}
        </div>
        <svg
          className="h-1.5 w-full rounded-full bg-slate-100"
          viewBox="0 0 100 6"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {pct > 0 && <rect x="0" y="0" width={pct} height="6" rx="3" fill="#0d9488" />}
        </svg>
      </div>
    );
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
      {/* Header & Active Student Rename + Actions */}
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
              Nama Murid Aktif:
            </label>
            <input
              id="student-name"
              type="text"
              value={studentName}
              onChange={(e) => onChangeStudentName(e.target.value)}
              maxLength={80}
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
              Uji Murid (Ya&apos; → Alif)
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Unified Student Registration & Per-Student Progress Tracker (Always Available) */}
      <section
        aria-label="Pengurusan Murid dan Perkembangan"
        className="rounded-xl border border-slate-200 bg-white overflow-hidden"
      >
        <div className="flex flex-col gap-4 border-b border-slate-200 bg-slate-50/70 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Senarai &amp; Perkembangan Setiap Murid
            </h3>
            <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
              {students.length} murid berdaftar · Pilih murid untuk mengemaskini rekod atau memulakan ujian.
            </p>
          </div>

          <form onSubmit={handleAddStudentSubmit} className="flex flex-wrap items-center gap-2">
            <label htmlFor="new-student-name-input" className="sr-only">
              Masukkan nama murid baharu
            </label>
            <input
              id="new-student-name-input"
              type="text"
              value={newStudentName}
              onChange={(e) => setNewStudentName(e.target.value)}
              maxLength={80}
              placeholder="Masukkan nama murid baharu..."
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 w-full sm:w-64"
            />
            <button
              type="submit"
              disabled={syncBusy || !newStudentName.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Tambah Murid</span>
            </button>
          </form>
        </div>

        {/* Desktop Student Progress Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-white text-xs font-semibold text-slate-500">
                <th className="py-3 px-4">Nama Murid</th>
                <th className="py-3 px-4">Fathah (a)</th>
                <th className="py-3 px-4">Kasrah (i)</th>
                <th className="py-3 px-4">Dhommah (u)</th>
                <th className="py-3 px-4">Keseluruhan</th>
                <th className="py-3 px-4 text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((st) => {
                const isActive = st.id === studentId;
                const progress = getStudentOverallProgress(st.allRecords);
                const isConfirmingDelete = confirmDeleteId === st.id;

                return (
                  <tr
                    key={st.id}
                    className={isActive ? 'bg-teal-50/40' : 'hover:bg-slate-50/70 transition-colors'}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectStudent(st.id)}
                          className="text-left font-semibold text-slate-900 hover:text-teal-800 transition-colors"
                        >
                          {st.studentName.trim() || 'Murid'}
                        </button>
                        {isActive && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-800">
                            <Check className="h-3 w-3" />
                            Aktif
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {renderBarisProgressCell(progress.fathah.mastered, progress.fathah.weak)}
                    </td>
                    <td className="py-3 px-4">
                      {renderBarisProgressCell(progress.kasrah.mastered, progress.kasrah.weak)}
                    </td>
                    <td className="py-3 px-4">
                      {renderBarisProgressCell(progress.dhommah.mastered, progress.dhommah.weak)}
                    </td>
                    <td className="py-3 px-4 tabular-nums">
                      <div className="text-xs font-bold text-slate-900">
                        {progress.totalMastered}/84 ({progress.percentage}%)
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {progress.totalWeak > 0
                          ? `${progress.totalWeak} huruf perlu latih tubi`
                          : progress.totalMastered === 84
                            ? 'Selesai semua baris'
                            : 'Tiada huruf lemah'}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {!isActive && (
                          <button
                            type="button"
                            onClick={() => onSelectStudent(st.id)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
                          >
                            Pilih
                          </button>
                        )}
                        {students.length > 1 && !isConfirmingDelete && (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(st.id)}
                            disabled={syncBusy}
                            aria-label={`Padam rekod ${st.studentName}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 hover:border-red-200 disabled:opacity-40 transition-colors whitespace-nowrap"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Padam</span>
                          </button>
                        )}
                        {isConfirmingDelete && (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteId(null);
                                void onDeleteStudent(st.id);
                              }}
                              disabled={syncBusy}
                              className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 transition-colors whitespace-nowrap"
                            >
                              Sahkan
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors whitespace-nowrap"
                            >
                              Batal
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Student Progress List */}
        <div className="md:hidden divide-y divide-slate-100">
          {students.map((st) => {
            const isActive = st.id === studentId;
            const progress = getStudentOverallProgress(st.allRecords);
            const isConfirmingDelete = confirmDeleteId === st.id;

            return (
              <div
                key={st.id}
                className={`p-4 space-y-3 ${isActive ? 'bg-teal-50/40' : 'bg-white'}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">
                        {st.studentName.trim() || 'Murid'}
                      </span>
                      {isActive && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-800">
                          <Check className="h-3 w-3" />
                          Aktif
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                      Keseluruhan: {progress.totalMastered}/84 ({progress.percentage}%)
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {!isActive && (
                      <button
                        type="button"
                        onClick={() => onSelectStudent(st.id)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        Pilih
                      </button>
                    )}
                    {students.length > 1 && !isConfirmingDelete && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(st.id)}
                        aria-label={`Padam ${st.studentName}`}
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {isConfirmingDelete && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            void onDeleteStudent(st.id);
                          }}
                          className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white"
                        >
                          Sahkan
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600"
                        >
                          Batal
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-1">
                  <div>
                    <div className="text-[11px] text-slate-500 mb-1">Fathah</div>
                    {renderBarisProgressCell(progress.fathah.mastered, progress.fathah.weak)}
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 mb-1">Kasrah</div>
                    {renderBarisProgressCell(progress.kasrah.mastered, progress.kasrah.weak)}
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 mb-1">Dhommah</div>
                    {renderBarisProgressCell(progress.dhommah.mastered, progress.dhommah.weak)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Turso Cloud Sync Panel */}
      {!dbReady ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <Database className="h-4 w-4 text-amber-700 mt-0.5 shrink-0" />
            <div className="space-y-1">
              <div className="text-sm font-bold text-amber-950">
                Simpanan Setempat Sahaja (Pangkalan Data Awan Turso Belum Dikonfigurasi)
              </div>
              <p className="text-xs text-amber-900/90 leading-relaxed">
                Rekod murid kini disimpan di pelayar peranti ini sahaja dan tidak dikongsi ke peranti lain.
                Untuk menyegerakkan rekod antara telefon dan komputer, pastikan pemboleh ubah persekitaran{' '}
                <span className="font-semibold">TURSO_DATABASE_URL</span> dan{' '}
                <span className="font-semibold">TURSO_AUTH_TOKEN</span> telah dimasukkan di tetapan projek
                pelayan (seperti Vercel → Settings → Environment Variables) dan lakukan Redeploy.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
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
                      : 'Log Masuk Guru Untuk Simpanan Awan Turso'}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {authStatus?.mode === 'unclaimed'
                    ? 'Cipta kata laluan guru (minimum 4 aksara) untuk menyegerakkan rekod semua murid ke pangkalan data Turso.'
                    : 'Masukkan kata laluan guru untuk menyimpan rekod peranti ini ke awan Turso serta memuat turun rekod dari peranti lain.'}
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Database className="h-4 w-4 text-teal-700" />
                  <span>Penyegerakan Awan Turso Aktif</span>
                </div>
                <p className="text-xs text-slate-600">
                  Semua perubahan nama murid dan rekod penguasaan disimpan secara automatik ke Turso.
                </p>
                {syncError && (
                  <p className="text-xs font-semibold text-red-700">{syncError}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onManualSync}
                  disabled={syncBusy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{syncBusy ? 'Menyegerakkan...' : 'Segerakkan Semua ke Turso'}</span>
                </button>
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
