import React, { useState, useEffect } from 'react';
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

type AppView = 'study' | 'assessment' | 'drill' | 'records';

const STORAGE_KEY = 'modul_al_heja_state_v1';

interface PersistedState {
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
    return { studentName: 'Murid 1', allRecords: EMPTY_RECORDS };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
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
  return { studentName: 'Murid 1', allRecords: EMPTY_RECORDS };
}

export default function App() {
  const [initialState] = useState<PersistedState>(() => loadInitialState());
  const [activeView, setActiveView] = useState<AppView>('study');
  const [activeBaris, setActiveBaris] = useState<BarisType>('fathah');
  const [studentName, setStudentName] = useState<string>(initialState.studentName);
  const [allRecords, setAllRecords] = useState<Record<BarisType, Record<string, RecordSymbol>>>(
    initialState.allRecords
  );
  const [muted, setMuted] = useState<boolean>(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const payload: PersistedState = { studentName, allRecords };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage write errors
    }
  }, [studentName, allRecords]);

  // Preload browser speechSynthesis voices cleanly
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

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
