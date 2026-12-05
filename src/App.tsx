import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Volume2, VolumeX, CheckCircle2 } from 'lucide-react';
import {
  BARIS_INFO,
  BarisType,
  RecordSymbol,
} from './data/alHejaData';
import { StudyMode } from './components/StudyMode';
import { AssessmentMode } from './components/AssessmentMode';
import { DrillSetupAndSession } from './components/DrillSetupAndSession';
import { RecordSheetView } from './components/RecordSheetView';
import {
  AuthStatusResponse,
  checkBackendHealth,
  deleteTursoStudent,
  fetchAuthStatus,
  fetchTursoStudents,
  saveTursoStudent,
  slugifyStudentId,
  TursoStudentRecord,
} from './utils/tursoSync';

type AppView = 'study' | 'assessment' | 'drill' | 'records';

const STORAGE_KEY = 'modul_al_heja_state_v1';

interface PersistedState {
  studentId: string;
  studentName: string;
  allRecords: Record<BarisType, Record<string, RecordSymbol>>;
}

const EMPTY_RECORDS: Record<BarisType, Record<string, RecordSymbol>> = {
  fathah: {},
  kasrah: {},
  dhommah: {},
};

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') {
    return { studentId: 'murid-1', studentName: 'Murid 1', allRecords: EMPTY_RECORDS };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        studentId: parsed.studentId || 'murid-1',
        studentName: parsed.studentName || 'Murid 1',
        allRecords: {
          fathah: parsed.allRecords?.fathah || {},
          kasrah: parsed.allRecords?.kasrah || {},
          dhommah: parsed.allRecords?.dhommah || {},
        },
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { studentId: 'murid-1', studentName: 'Murid 1', allRecords: EMPTY_RECORDS };
}

export default function App() {
  const [initialState] = useState<PersistedState>(() => loadInitialState());
  const [activeView, setActiveView] = useState<AppView>('study');
  const [activeBaris, setActiveBaris] = useState<BarisType>('fathah');
  const [studentId, setStudentId] = useState<string>(initialState.studentId);
  const [studentName, setStudentName] = useState<string>(initialState.studentName);
  const [allRecords, setAllRecords] = useState<Record<BarisType, Record<string, RecordSymbol>>>(
    initialState.allRecords
  );
  const [muted, setMuted] = useState<boolean>(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Turso cloud sync state (auth token stays in React memory only)
  const [dbReady, setDbReady] = useState<boolean>(false);
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [teacherToken, setTeacherToken] = useState<string | null>(null);
  const [tursoStudents, setTursoStudents] = useState<TursoStudentRecord[]>([]);
  const [syncBusy, setSyncBusy] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const skipNextAutoSyncRef = useRef<boolean>(false);

  useEffect(() => {
    try {
      const payload: PersistedState = { studentId, studentName, allRecords };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage write errors
    }
  }, [studentId, studentName, allRecords]);

  // Preload browser speechSynthesis voices cleanly & check if Turso backend is ready
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    let mounted = true;
    checkBackendHealth().then(async (health) => {
      if (!mounted) return;
      setDbReady(health.dbReady);
      if (health.dbReady) {
        const status = await fetchAuthStatus();
        if (mounted && status) {
          setAuthStatus(status);
        }
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const syncStudentToTurso = useCallback(
    async (
      token: string,
      id: string,
      name: string,
      recordsPayload: Record<BarisType, Record<string, RecordSymbol>>
    ) => {
      const trimmedName = name.trim() || 'Murid 1';
      setSyncBusy(true);
      setSyncError(null);
      const res = await saveTursoStudent(token, id, trimmedName, recordsPayload);
      setSyncBusy(false);

      if ('error' in res) {
        if (res.unauthorized) {
          setTeacherToken(null);
        }
        setSyncError(res.error);
        return;
      }

      setTursoStudents((prev) => {
        const exists = prev.some((s) => s.id === res.student.id);
        if (exists) {
          return prev.map((s) => (s.id === res.student.id ? res.student : s));
        }
        return [res.student, ...prev];
      });
    },
    []
  );

  // Debounced automatic save to Turso when signed in and records/name change
  useEffect(() => {
    if (!dbReady || !teacherToken) return;
    if (skipNextAutoSyncRef.current) {
      skipNextAutoSyncRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      void syncStudentToTurso(teacherToken, studentId, studentName, allRecords);
    }, 550);
    return () => window.clearTimeout(timer);
  }, [dbReady, teacherToken, studentId, studentName, allRecords, syncStudentToTurso]);

  const handleTeacherAuthenticated = async (token: string) => {
    setTeacherToken(token);
    setAuthStatus({ configured: true, mode: authStatus?.mode === 'env' ? 'env' : 'claimed' });
    setSyncBusy(true);
    setSyncError(null);

    const listRes = await fetchTursoStudents(token);
    if ('error' in listRes) {
      setSyncBusy(false);
      if (listRes.unauthorized) {
        setTeacherToken(null);
      }
      setSyncError(listRes.error);
      return;
    }

    const students = listRes.students;
    if (students.length === 0) {
      // Seed Turso with the active local student record
      await syncStudentToTurso(token, studentId, studentName, allRecords);
      return;
    }

    setTursoStudents(students);
    const matching = students.find((s) => s.id === studentId);
    const hasLocalProgress =
      Object.keys(allRecords.fathah).length > 0 ||
      Object.keys(allRecords.kasrah).length > 0 ||
      Object.keys(allRecords.dhommah).length > 0;

    if (matching) {
      skipNextAutoSyncRef.current = true;
      setStudentId(matching.id);
      setStudentName(matching.studentName);
      setAllRecords(matching.allRecords);
    } else if (!hasLocalProgress) {
      const first = students[0];
      skipNextAutoSyncRef.current = true;
      setStudentId(first.id);
      setStudentName(first.studentName);
      setAllRecords(first.allRecords);
    } else {
      await syncStudentToTurso(token, studentId, studentName, allRecords);
    }
    setSyncBusy(false);
  };

  const handleLogoutTeacher = () => {
    setTeacherToken(null);
    setTursoStudents([]);
    setSyncError(null);
  };

  const handleSelectTursoStudent = (student: TursoStudentRecord) => {
    skipNextAutoSyncRef.current = true;
    setStudentId(student.id);
    setStudentName(student.studentName);
    setAllRecords(student.allRecords);
    setBannerMessage(`Rekod murid "${student.studentName}" dimuatkan daripada Turso.`);
  };

  const handleCreateTursoStudent = async (newName: string) => {
    if (!teacherToken) return;
    const cleanName = newName.trim();
    if (!cleanName) return;
    const newId = slugifyStudentId(cleanName);
    const freshRecords: Record<BarisType, Record<string, RecordSymbol>> = {
      fathah: {},
      kasrah: {},
      dhommah: {},
    };
    skipNextAutoSyncRef.current = true;
    setStudentId(newId);
    setStudentName(cleanName);
    setAllRecords(freshRecords);
    await syncStudentToTurso(teacherToken, newId, cleanName, freshRecords);
    setBannerMessage(`Profil murid "${cleanName}" ditambah ke Turso.`);
  };

  const handleDeleteTursoStudent = async (idToDelete: string) => {
    if (!teacherToken) return;
    setSyncBusy(true);
    setSyncError(null);
    const res = await deleteTursoStudent(teacherToken, idToDelete);
    setSyncBusy(false);

    if (!res.ok) {
      if (res.unauthorized) setTeacherToken(null);
      setSyncError(res.error || 'Gagal memadam rekod.');
      return;
    }

    const remaining = tursoStudents.filter((s) => s.id !== idToDelete);
    setTursoStudents(remaining);

    if (studentId === idToDelete) {
      if (remaining.length > 0) {
        const next = remaining[0];
        skipNextAutoSyncRef.current = true;
        setStudentId(next.id);
        setStudentName(next.studentName);
        setAllRecords(next.allRecords);
      } else {
        skipNextAutoSyncRef.current = true;
        setStudentId('murid-1');
        setStudentName('Murid 1');
        setAllRecords(EMPTY_RECORDS);
      }
    }
  };

  const handleCompleteAssessment = (results: Record<string, RecordSymbol>) => {
    setAllRecords((prev) => ({
      ...prev,
      [activeBaris]: results,
    }));

    const values = Object.values(results);
    const mastered = values.filter((v) => v === '/' || v === 'M').length;
    const weak = values.filter((v) => v === 'X' || v === 'U').length;

    setBannerMessage(
      `Ujian ${BARIS_INFO[activeBaris].label} (Ya' → Alif) selesai: ${mastered} huruf dikuasai dan ${weak} huruf dikenal pasti untuk latih tubi.`
    );
    setActiveView('drill');
  };

  const handleUpdateRecordsForBaris = (
    updated: Record<string, RecordSymbol>,
    silent?: boolean
  ) => {
    setAllRecords((prev) => ({
      ...prev,
      [activeBaris]: updated,
    }));
    if (!silent) {
      setBannerMessage(
        `Rekod latih tubi bagi Baris ${BARIS_INFO[activeBaris].label} telah dikemaskini.`
      );
    }
  };

  const handleUpdateSingleSymbol = (
    baris: BarisType,
    letterId: string,
    symbol: RecordSymbol
  ) => {
    setAllRecords((prev) => ({
      ...prev,
      [baris]: {
        ...prev[baris],
        [letterId]: symbol,
      },
    }));
  };

  const handleResetBaris = (baris: BarisType) => {
    setAllRecords((prev) => ({
      ...prev,
      [baris]: {},
    }));
    setBannerMessage(`Rekod Baris ${BARIS_INFO[baris].label} telah diset semula.`);
  };

  const currentBarisRecords = allRecords[activeBaris];
  const masteredCount = Object.values(currentBarisRecords).filter(
    (v) => v === '/' || v === 'M'
  ).length;
  const weakCount = Object.values(currentBarisRecords).filter(
    (v) => v === 'X' || v === 'U'
  ).length;

  const navItems: { id: AppView; label: string }[] = [
    { id: 'study', label: 'Kad Belajar' },
    { id: 'assessment', label: 'Ujian 5 Saat' },
    { id: 'drill', label: 'Latih Tubi' },
    { id: 'records', label: 'Rekod Murid' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 py-4">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => {
              setBannerMessage(null);
              setActiveView('study');
            }}
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left"
          >
            Modul Al-Heja
          </button>

          {/* Zone 2: Concise single-line text nav links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setBannerMessage(null);
                    setActiveView(item.id);
                  }}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-teal-700 text-teal-800 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setBannerMessage(null);
                setActiveView('assessment');
              }}
              className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              Uji Murid
            </button>
          </div>
        </div>

        {/* Mobile Secondary Nav (single-line scrollable row) */}
        <div className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-slate-100 px-4 py-2.5 text-xs font-medium">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setBannerMessage(null);
                  setActiveView(item.id);
                }}
                className={`whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
                  isActive
                    ? 'border-teal-700 text-teal-800 font-semibold'
                    : 'border-transparent text-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Workspace Category Toolbar (Baris Fathah / Kasrah / Dhommah + Audio Control) */}
      <section className="border-b border-slate-200 bg-white/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-3.5">
          {/* Interactive Baris Segmented Control */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">
              Kategori Baris:
            </span>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['fathah', 'kasrah', 'dhommah'] as BarisType[]).map((barisKey) => {
                const info = BARIS_INFO[barisKey];
                const isSelected = activeBaris === barisKey;
                return (
                  <button
                    key={barisKey}
                    type="button"
                    onClick={() => {
                      setBannerMessage(null);
                      setActiveBaris(barisKey);
                    }}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                      isSelected
                        ? info.activeTabClass
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {info.label} ({info.vowelSound.toUpperCase()})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quiet Unboxed Student Metadata + Audio Mute Control */}
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <div className="hidden sm:flex items-center gap-2">
              <span className="font-medium text-slate-800">{studentName}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{masteredCount}/28 dikuasai</span>
              {weakCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-red-700 tabular-nums">
                    {weakCount} perlu latih tubi
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              aria-label={muted ? 'Aktifkan bunyi audio' : 'Senyapkan audio'}
            >
              {muted ? (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-red-600" />
                  Audio Senyap
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-teal-700" />
                  Audio Aktif
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Stage */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-6 sm:py-8">
        {bannerMessage && (
          <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
              <span>{bannerMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setBannerMessage(null)}
              className="text-xs font-semibold text-emerald-800 hover:underline whitespace-nowrap shrink-0"
            >
              Tutup
            </button>
          </div>
        )}

        {activeView === 'study' && (
          <StudyMode
            baris={activeBaris}
            records={currentBarisRecords}
            muted={muted}
            onStartTest={() => {
              setBannerMessage(null);
              setActiveView('assessment');
            }}
          />
        )}

        {activeView === 'assessment' && (
          <AssessmentMode
            baris={activeBaris}
            muted={muted}
            onCompleteAssessment={handleCompleteAssessment}
          />
        )}

        {activeView === 'drill' && (
          <DrillSetupAndSession
            baris={activeBaris}
            records={currentBarisRecords}
            muted={muted}
            onUpdateRecords={handleUpdateRecordsForBaris}
            onGoToAssessment={() => {
              setBannerMessage(null);
              setActiveView('assessment');
            }}
            onGoToRecords={() => {
              setBannerMessage(null);
              setActiveView('records');
            }}
          />
        )}

        {activeView === 'records' && (
          <RecordSheetView
            studentId={studentId}
            studentName={studentName}
            onChangeStudentName={setStudentName}
            activeBaris={activeBaris}
            allRecords={allRecords}
            onUpdateSymbol={handleUpdateSingleSymbol}
            onResetBaris={handleResetBaris}
            onStartDrill={(b) => {
              setActiveBaris(b);
              setBannerMessage(null);
              setActiveView('drill');
            }}
            onStartTest={(b) => {
              setActiveBaris(b);
              setBannerMessage(null);
              setActiveView('assessment');
            }}
            dbReady={dbReady}
            authStatus={authStatus}
            isAuthenticated={Boolean(teacherToken)}
            tursoStudents={tursoStudents}
            syncBusy={syncBusy}
            syncError={syncError}
            onAuthSuccess={handleTeacherAuthenticated}
            onLogoutTeacher={handleLogoutTeacher}
            onSelectTursoStudent={handleSelectTursoStudent}
            onCreateTursoStudent={handleCreateTursoStudent}
            onDeleteTursoStudent={handleDeleteTursoStudent}
            onManualSync={() => {
              if (teacherToken) {
                void syncStudentToTurso(teacherToken, studentId, studentName, allRecords);
              }
            }}
          />
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-4 text-xs text-slate-500">
          <span>
            Modul Al-Heja · Asas Bacaan Huruf Hija&apos;iyyah (Fathah, Kasrah, Dhommah)
          </span>
          <span>
            Kaedah Pengesanan Ya&apos; → Alif &amp; Latih Tubi Berselang-Seli Rawak
          </span>
        </div>
      </footer>
    </div>
  );
}
