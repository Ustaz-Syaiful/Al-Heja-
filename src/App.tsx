import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Volume2, VolumeX, CheckCircle2, UserPlus, Users, X } from 'lucide-react';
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
  AllBarisRecords,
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
const TEACHER_TOKEN_STORAGE_KEY = 'modul_al_heja_teacher_token_v1';

function loadStoredTeacherToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const token = window.localStorage.getItem(TEACHER_TOKEN_STORAGE_KEY);
    return token && token.trim() ? token.trim() : null;
  } catch {
    return null;
  }
}

function saveStoredTeacherToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (token && token.trim()) {
      window.localStorage.setItem(TEACHER_TOKEN_STORAGE_KEY, token.trim());
    } else {
      window.localStorage.removeItem(TEACHER_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage write errors
  }
}

interface PersistedMultiState {
  activeStudentId: string;
  students: TursoStudentRecord[];
}

interface LegacyPersistedState {
  studentId?: string;
  studentName?: string;
  allRecords?: Partial<AllBarisRecords>;
}

function createEmptyRecords(): AllBarisRecords {
  return {
    fathah: {},
    kasrah: {},
    dhommah: {},
  };
}

function normalizeRecords(raw?: Partial<AllBarisRecords> | null): AllBarisRecords {
  return {
    fathah: raw?.fathah ? { ...raw.fathah } : {},
    kasrah: raw?.kasrah ? { ...raw.kasrah } : {},
    dhommah: raw?.dhommah ? { ...raw.dhommah } : {},
  };
}

function hasStudentProgress(rec: AllBarisRecords): boolean {
  return (
    Object.keys(rec.fathah).length > 0 ||
    Object.keys(rec.kasrah).length > 0 ||
    Object.keys(rec.dhommah).length > 0
  );
}

function isUntouchedDefaultStudent(student: TursoStudentRecord): boolean {
  return (
    student.id === 'murid-1' &&
    student.studentName.trim() === 'Murid 1' &&
    !hasStudentProgress(student.allRecords)
  );
}

function mergeBarisRecords(
  cloudRec: AllBarisRecords,
  localRec: AllBarisRecords,
  preferLocal: boolean
): AllBarisRecords {
  const merged = createEmptyRecords();
  for (const baris of ['fathah', 'kasrah', 'dhommah'] as BarisType[]) {
    const cMap = cloudRec[baris] || {};
    const lMap = localRec[baris] || {};
    const keys = new Set([...Object.keys(cMap), ...Object.keys(lMap)]);
    for (const k of keys) {
      const cVal = cMap[k] ?? null;
      const lVal = lMap[k] ?? null;
      if (lVal !== null && cVal !== null) {
        merged[baris][k] = preferLocal ? lVal : cVal;
      } else {
        const chosen = preferLocal ? (lVal ?? cVal) : (cVal ?? lVal);
        if (chosen !== null) {
          merged[baris][k] = chosen;
        }
      }
    }
  }
  return merged;
}

function areRecordsEqual(a: AllBarisRecords, b: AllBarisRecords): boolean {
  for (const baris of ['fathah', 'kasrah', 'dhommah'] as BarisType[]) {
    const mapA = a[baris] || {};
    const mapB = b[baris] || {};
    const keys = new Set([...Object.keys(mapA), ...Object.keys(mapB)]);
    for (const k of keys) {
      if ((mapA[k] ?? null) !== (mapB[k] ?? null)) {
        return false;
      }
    }
  }
  return true;
}

function createDefaultStudent(): TursoStudentRecord {
  return {
    id: 'murid-1',
    studentName: 'Murid 1',
    allRecords: createEmptyRecords(),
    updatedAt: new Date().toISOString(),
  };
}

function loadInitialState(): PersistedMultiState {
  const fallbackStudent = createDefaultStudent();
  if (typeof window === 'undefined') {
    return { activeStudentId: fallbackStudent.id, students: [fallbackStudent] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedMultiState> & LegacyPersistedState;

      if (Array.isArray(parsed.students) && parsed.students.length > 0) {
        const cleanedStudents: TursoStudentRecord[] = parsed.students
          .filter((item): item is TursoStudentRecord => Boolean(item && typeof item.id === 'string'))
          .map((item) => ({
            id: item.id,
            studentName: (item.studentName || 'Murid').slice(0, 80),
            allRecords: normalizeRecords(item.allRecords),
            updatedAt: item.updatedAt || new Date().toISOString(),
          }));

        if (cleanedStudents.length > 0) {
          const validActive = cleanedStudents.some((s) => s.id === parsed.activeStudentId)
            ? (parsed.activeStudentId as string)
            : cleanedStudents[0].id;
          return { activeStudentId: validActive, students: cleanedStudents };
        }
      }

      // Migrate legacy v1 single-student format
      if (parsed.studentId || parsed.studentName || parsed.allRecords) {
        const migrated: TursoStudentRecord = {
          id: parsed.studentId || 'murid-1',
          studentName: (parsed.studentName || 'Murid 1').slice(0, 80),
          allRecords: normalizeRecords(parsed.allRecords),
          updatedAt: new Date().toISOString(),
        };
        return { activeStudentId: migrated.id, students: [migrated] };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return { activeStudentId: fallbackStudent.id, students: [fallbackStudent] };
}

export default function App() {
  const [initialState] = useState<PersistedMultiState>(() => loadInitialState());
  const [activeView, setActiveView] = useState<AppView>('study');
  const [activeBaris, setActiveBaris] = useState<BarisType>('fathah');
  const [students, setStudents] = useState<TursoStudentRecord[]>(initialState.students);
  const [activeStudentId, setActiveStudentId] = useState<string>(initialState.activeStudentId);
  const [muted, setMuted] = useState<boolean>(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Quick student add UI in toolbar
  const [showQuickAdd, setShowQuickAdd] = useState<boolean>(false);
  const [quickAddName, setQuickAddName] = useState<string>('');

  // Turso cloud sync state (token persisted safely in localStorage so reloads keep cloud sync active)
  const [dbReady, setDbReady] = useState<boolean>(false);
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [teacherToken, setTeacherToken] = useState<string | null>(() => loadStoredTeacherToken());
  const [syncBusy, setSyncBusy] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const skipNextAutoSyncRef = useRef<boolean>(false);
  const studentsRef = useRef<TursoStudentRecord[]>(students);
  studentsRef.current = students;
  const activeStudentIdRef = useRef<string>(activeStudentId);
  activeStudentIdRef.current = activeStudentId;

  const activeStudent =
    students.find((s) => s.id === activeStudentId) ?? students[0] ?? createDefaultStudent();
  const studentId = activeStudent.id;
  const studentName = activeStudent.studentName;
  const allRecords = activeStudent.allRecords;

  useEffect(() => {
    try {
      const payload: PersistedMultiState = { activeStudentId, students };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage write errors
    }
  }, [activeStudentId, students]);

  const syncStudentToTurso = useCallback(
    async (
      token: string,
      id: string,
      name: string,
      recordsPayload: AllBarisRecords
    ): Promise<TursoStudentRecord | null> => {
      const trimmedName = name.trim().slice(0, 80) || 'Murid 1';
      setSyncBusy(true);
      setSyncError(null);
      const res = await saveTursoStudent(token, id, trimmedName, recordsPayload);
      setSyncBusy(false);

      if ('error' in res) {
        if (res.unauthorized) {
          saveStoredTeacherToken(null);
          setTeacherToken(null);
        }
        setSyncError(res.error);
        return null;
      }

      return res.student;
    },
    []
  );

  const reconcileWithTurso = useCallback(
    async (token: string, silentOnUnauthorized = false) => {
      setSyncBusy(true);
      setSyncError(null);

      const listRes = await fetchTursoStudents(token);
      if ('error' in listRes) {
        setSyncBusy(false);
        if (listRes.unauthorized) {
          saveStoredTeacherToken(null);
          setTeacherToken(null);
          if (!silentOnUnauthorized) {
            setSyncError(listRes.error);
          }
          return false;
        }
        setSyncError(listRes.error);
        return false;
      }

      const cloudStudents = listRes.students;
      const mergedMap = new Map<string, TursoStudentRecord>();
      for (const cs of cloudStudents) {
        mergedMap.set(cs.id, cs);
      }

      const toUpload: TursoStudentRecord[] = [];
      for (const ls of studentsRef.current) {
        const existing = mergedMap.get(ls.id);
        const localHasData = !isUntouchedDefaultStudent(ls);

        if (!existing) {
          if (localHasData || cloudStudents.length === 0) {
            mergedMap.set(ls.id, ls);
            toUpload.push(ls);
          }
          continue;
        }

        if (!localHasData) {
          continue;
        }

        if (isUntouchedDefaultStudent(existing)) {
          mergedMap.set(ls.id, ls);
          toUpload.push(ls);
          continue;
        }

        const localTime = Date.parse(ls.updatedAt) || 0;
        const cloudTime = Date.parse(existing.updatedAt) || 0;
        const preferLocal = localTime > cloudTime;
        const mergedRecords = mergeBarisRecords(existing.allRecords, ls.allRecords, preferLocal);
        const mergedName =
          preferLocal && ls.studentName.trim()
            ? ls.studentName.trim().slice(0, 80)
            : existing.studentName;

        const mergedStudent: TursoStudentRecord = {
          id: existing.id,
          studentName: mergedName,
          allRecords: mergedRecords,
          updatedAt: preferLocal ? ls.updatedAt : existing.updatedAt,
        };
        mergedMap.set(existing.id, mergedStudent);

        if (
          mergedName !== existing.studentName ||
          !areRecordsEqual(mergedRecords, existing.allRecords)
        ) {
          toUpload.push(mergedStudent);
        }
      }

      for (const item of toUpload) {
        const uploaded = await syncStudentToTurso(token, item.id, item.studentName, item.allRecords);
        if (uploaded) {
          mergedMap.set(uploaded.id, uploaded);
        }
      }

      const mergedList = Array.from(mergedMap.values());
      if (mergedList.length > 0) {
        skipNextAutoSyncRef.current = true;
        setStudents(mergedList);
        if (!mergedMap.has(activeStudentIdRef.current)) {
          setActiveStudentId(mergedList[0].id);
        }
      }
      setSyncBusy(false);
      return true;
    },
    [syncStudentToTurso]
  );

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
        const savedToken = loadStoredTeacherToken();
        if (mounted && savedToken) {
          setTeacherToken(savedToken);
          await reconcileWithTurso(savedToken, true);
        }
      }
    });
    return () => {
      mounted = false;
    };
  }, [reconcileWithTurso]);

  // Debounced automatic save to Turso when signed in and active student's name/records change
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
    saveStoredTeacherToken(token);
    setTeacherToken(token);
    setAuthStatus({ configured: true, mode: authStatus?.mode === 'env' ? 'env' : 'claimed' });
    const ok = await reconcileWithTurso(token, false);
    if (ok) {
      setBannerMessage('Penyegerakan awan Turso aktif dan rekod murid telah dikemaskini.');
    }
  };

  const handleManualSyncAll = async () => {
    if (!teacherToken) return;
    const ok = await reconcileWithTurso(teacherToken, false);
    if (ok) {
      setBannerMessage('Semua rekod murid berjaya disegerakkan dengan awan Turso.');
    }
  };

  const handleLogoutTeacher = () => {
    saveStoredTeacherToken(null);
    setTeacherToken(null);
    setSyncError(null);
  };

  const handleSelectStudent = (idToSelect: string) => {
    const target = students.find((s) => s.id === idToSelect);
    if (!target) return;
    if (dbReady && teacherToken && studentId !== target.id) {
      void syncStudentToTurso(teacherToken, studentId, studentName, allRecords);
    }
    skipNextAutoSyncRef.current = true;
    setActiveStudentId(target.id);
    setBannerMessage(`Profil murid "${target.studentName}" dipilih.`);
  };

  const handleCreateStudent = async (newName: string) => {
    const cleanName = newName.trim().slice(0, 80);
    if (!cleanName) return;

    const newId = slugifyStudentId(cleanName);
    const freshStudent: TursoStudentRecord = {
      id: newId,
      studentName: cleanName,
      allRecords: createEmptyRecords(),
      updatedAt: new Date().toISOString(),
    };

    skipNextAutoSyncRef.current = true;
    setStudents((prev) => [freshStudent, ...prev]);
    setActiveStudentId(newId);

    if (dbReady && teacherToken) {
      await syncStudentToTurso(teacherToken, newId, cleanName, freshStudent.allRecords);
      setBannerMessage(`Profil murid "${cleanName}" didaftarkan dan disimpan ke Turso.`);
    } else {
      setBannerMessage(`Profil murid "${cleanName}" berjaya ditambah dan diaktifkan.`);
    }
  };

  const handleDeleteStudent = async (idToDelete: string) => {
    if (students.length <= 1) return;
    const target = students.find((s) => s.id === idToDelete);

    if (dbReady && teacherToken) {
      setSyncBusy(true);
      setSyncError(null);
      const res = await deleteTursoStudent(teacherToken, idToDelete);
      setSyncBusy(false);
      if (!res.ok) {
        if (res.unauthorized) {
          saveStoredTeacherToken(null);
          setTeacherToken(null);
        }
        setSyncError(res.error || 'Gagal memadam rekod.');
        return;
      }
    }

    const remaining = students.filter((s) => s.id !== idToDelete);
    if (remaining.length === 0) return;

    setStudents(remaining);
    if (activeStudentId === idToDelete) {
      skipNextAutoSyncRef.current = true;
      setActiveStudentId(remaining[0].id);
    }
    if (target) {
      setBannerMessage(`Rekod murid "${target.studentName}" telah dipadam.`);
    }
  };

  const handleRenameActiveStudent = (rawName: string) => {
    const nextName = rawName.slice(0, 80);
    const now = new Date().toISOString();
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId ? { ...s, studentName: nextName, updatedAt: now } : s
      )
    );
  };

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickAddName.trim();
    if (!trimmed) return;
    void handleCreateStudent(trimmed);
    setQuickAddName('');
    setShowQuickAdd(false);
  };

  const updateActiveRecords = (updater: (prev: AllBarisRecords) => AllBarisRecords) => {
    const now = new Date().toISOString();
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? { ...s, allRecords: updater(s.allRecords), updatedAt: now }
          : s
      )
    );
  };

  const handleCompleteAssessment = (results: Record<string, RecordSymbol>) => {
    updateActiveRecords((prev) => {
      const prevBaris = prev[activeBaris];
      const merged: Record<string, RecordSymbol> = {};
      for (const [letterId, sym] of Object.entries(results)) {
        if (sym === 'X') {
          const hadMasteredBefore =
            prevBaris[letterId] === '/' ||
            prevBaris[letterId] === 'M' ||
            prevBaris[letterId] === 'U';
          merged[letterId] = hadMasteredBefore ? 'U' : 'X';
        } else {
          merged[letterId] = sym;
        }
      }
      return {
        ...prev,
        [activeBaris]: merged,
      };
    });

    const values = Object.values(results);
    const mastered = values.filter((v) => v === '/' || v === 'M').length;
    const weak = values.filter((v) => v === 'X' || v === 'U').length;
    const localNote = !dbReady
      ? ' (Disimpan di peranti ini sahaja kerana simpanan awan belum dikonfigurasi.)'
      : !teacherToken
        ? ' (Disimpan di peranti ini sahaja — log masuk guru di Rekod Murid untuk simpanan awan.)'
        : '';

    setBannerMessage(
      `Ujian ${BARIS_INFO[activeBaris].label} (${studentName || 'Murid'}) selesai: ${mastered} huruf dikuasai dan ${weak} huruf dikenal pasti untuk latih tubi.${localNote}`
    );
    setActiveView('drill');
  };

  const handleUpdateRecordsForBaris = (
    updated: Record<string, RecordSymbol>,
    silent?: boolean
  ) => {
    updateActiveRecords((prev) => ({
      ...prev,
      [activeBaris]: updated,
    }));
    if (!silent) {
      const localNote =
        dbReady && !teacherToken
          ? ' (Disimpan di peranti ini sahaja — log masuk guru di Rekod Murid untuk simpanan awan.)'
          : '';
      setBannerMessage(
        `Rekod latih tubi bagi Baris ${BARIS_INFO[activeBaris].label} (${studentName || 'Murid'}) telah dikemaskini.${localNote}`
      );
    }
  };

  const handleUpdateSingleSymbol = (
    baris: BarisType,
    letterId: string,
    symbol: RecordSymbol
  ) => {
    updateActiveRecords((prev) => ({
      ...prev,
      [baris]: {
        ...prev[baris],
        [letterId]: symbol,
      },
    }));
  };

  const handleResetBaris = (baris: BarisType) => {
    updateActiveRecords((prev) => ({
      ...prev,
      [baris]: {},
    }));
    setBannerMessage(
      `Rekod Baris ${BARIS_INFO[baris].label} (${studentName || 'Murid'}) telah diset semula.`
    );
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

      {/* Workspace Category & Student Switcher Toolbar */}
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

          {/* Student Switcher, Quick-Add, Quiet Progress Metadata & Audio Control */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-1.5">
              <label htmlFor="toolbar-student-select" className="sr-only">
                Pilih murid aktif
              </label>
              <div className="relative flex items-center">
                <Users className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
                <select
                  id="toolbar-student-select"
                  value={studentId}
                  onChange={(e) => handleSelectStudent(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white pl-8 pr-7 py-1.5 text-xs font-semibold text-slate-800 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 max-w-[170px] truncate"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.studentName.trim() || 'Murid'}
                    </option>
                  ))}
                </select>
              </div>

              {!showQuickAdd ? (
                <button
                  type="button"
                  onClick={() => setShowQuickAdd(true)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-50 hover:border-teal-200 transition-colors whitespace-nowrap shrink-0"
                  title="Tambah nama murid baharu"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Murid</span>
                </button>
              ) : (
                <form onSubmit={handleQuickAddSubmit} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={quickAddName}
                    onChange={(e) => setQuickAddName(e.target.value)}
                    placeholder="Nama murid baharu"
                    aria-label="Nama murid baharu"
                    maxLength={80}
                    autoFocus
                    className="rounded-lg border border-teal-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 w-36 sm:w-44"
                  />
                  <button
                    type="submit"
                    disabled={!quickAddName.trim()}
                    className="rounded-lg bg-teal-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
                  >
                    Tambah
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowQuickAdd(false);
                      setQuickAddName('');
                    }}
                    aria-label="Batal tambah murid"
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-slate-800 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </div>

            <div className="hidden lg:flex items-center gap-2">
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
            students={students}
            studentId={studentId}
            studentName={studentName}
            onChangeStudentName={handleRenameActiveStudent}
            onSelectStudent={handleSelectStudent}
            onCreateStudent={handleCreateStudent}
            onDeleteStudent={handleDeleteStudent}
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
            syncBusy={syncBusy}
            syncError={syncError}
            onAuthSuccess={handleTeacherAuthenticated}
            onLogoutTeacher={handleLogoutTeacher}
            onManualSync={() => {
              void handleManualSyncAll();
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
