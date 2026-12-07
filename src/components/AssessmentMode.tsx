import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Check,
  X,
  Volume2,
  Pause,
  Play,
  RotateCcw,
  Eye,
  EyeOff,
  Clock,
  ArrowRight,
  Smartphone,
  Monitor,
  LayoutGrid,
  FlipVertical2,
  LogOut,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BARIS_INFO,
  BarisType,
  REVERSE_LETTERS,
  RecordSymbol,
} from '../data/alHejaData';
import { KeywordIllustration } from './KeywordIllustration';
import { EchoRemediationView } from './EchoRemediationView';
import {
  playBetulChime,
  playSalahTone,
  playStageCompleteFanfare,
  playTickSound,
  preloadRemediationPrompt,
  speakLetterSound,
  stopAllAudio,
} from '../utils/audioEngine';

interface AssessmentModeProps {
  baris: BarisType;
  muted: boolean;
  onCompleteAssessment: (results: Record<string, RecordSymbol>) => void;
}

const DURATION_MS = 5000;

export const AssessmentMode: React.FC<AssessmentModeProps> = ({
  baris,
  muted,
  onCompleteAssessment,
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [results, setResults] = useState<Record<string, RecordSymbol>>({});
  const [remainingMs, setRemainingMs] = useState<number>(DURATION_MS);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [isCardActive, setIsCardActive] = useState<boolean>(false);
  const [showHintDuringTest, setShowHintDuringTest] = useState<boolean>(false);
  const [revealCurrentHint, setRevealCurrentHint] = useState<boolean>(false);

  // Mod Fon: keep Betul/Salah button upright at the bottom for teacher, and rotate the flashcard 180° for the facing student
  const [phoneInvertCardMode, setPhoneInvertCardMode] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  // Drawer to view 28-letter progress grid on mobile/fit-screen
  const [showProgressModal, setShowProgressModal] = useState<boolean>(false);
  const [enableEchoOnFail, setEnableEchoOnFail] = useState<boolean>(false);
  const [remediationActive, setRemediationActive] = useState<boolean>(false);

  const expiredNotifiedRef = useRef<boolean>(false);
  const lastWholeSecondRef = useRef<number>(5);

  const currentLetter = REVERSE_LETTERS[currentIndex];
  const entry = currentLetter[baris];
  const barisMeta = BARIS_INFO[baris];
  const isExpired = remainingMs <= 0;

  useEffect(() => {
    preloadRemediationPrompt();
  }, []);

  // Reset state cleanly if baris changes
  useEffect(() => {
    stopAllAudio();
    setCurrentIndex(0);
    setResults({});
    setRemainingMs(DURATION_MS);
    setIsPaused(false);
    setHasStarted(false);
    setIsCardActive(false);
    setRevealCurrentHint(false);
    setShowProgressModal(false);
    setRemediationActive(false);
    expiredNotifiedRef.current = false;
    lastWholeSecondRef.current = 5;
  }, [baris]);

  // 5-second countdown engine (only runs once teacher clicks Mula!)
  useEffect(() => {
    if (!hasStarted || !isCardActive || isPaused || isExpired || remediationActive) return;

    let lastTime = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      const delta = now - lastTime;
      lastTime = now;

      setRemainingMs((prev) => {
        const next = Math.max(0, prev - delta);
        const wholeSec = Math.ceil(next / 1000);
        if (wholeSec !== lastWholeSecondRef.current && wholeSec > 0 && wholeSec <= 2) {
          playTickSound(muted);
        }
        lastWholeSecondRef.current = wholeSec;

        if (next === 0 && !expiredNotifiedRef.current) {
          expiredNotifiedRef.current = true;
          playSalahTone(muted);
        }
        return next;
      });
    }, 50);

    return () => window.clearInterval(interval);
  }, [hasStarted, isCardActive, isPaused, isExpired, remediationActive, muted]);

  const advanceWithResult = useCallback(
    (symbol: '/' | 'X') => {
      const updated = {
        ...results,
        [currentLetter.id]: symbol,
      };
      setResults(updated);

      if (symbol === '/') {
        playBetulChime(muted);
      }

      if (currentIndex + 1 >= REVERSE_LETTERS.length) {
        playStageCompleteFanfare(muted);
        setHasStarted(false);
        setIsCardActive(false);
        onCompleteAssessment(updated);
        return;
      }

      setCurrentIndex((prev) => prev + 1);
      setRemainingMs(DURATION_MS);
      setRevealCurrentHint(false);
      expiredNotifiedRef.current = false;
      lastWholeSecondRef.current = 5;
    },
    [results, currentLetter.id, currentIndex, muted, onCompleteAssessment]
  );

  const handleResetTimer = useCallback(() => {
    setRemainingMs(DURATION_MS);
    setIsPaused(false);
    expiredNotifiedRef.current = false;
    lastWholeSecondRef.current = 5;
  }, []);

  const handleRestartAssessment = () => {
    stopAllAudio();
    setCurrentIndex(0);
    setResults({});
    setRemainingMs(DURATION_MS);
    setIsPaused(false);
    setHasStarted(true);
    setIsCardActive(false);
    setRevealCurrentHint(false);
    setShowProgressModal(false);
    setRemediationActive(false);
    expiredNotifiedRef.current = false;
    lastWholeSecondRef.current = 5;
  };

  const handleFailLetter = useCallback(
    (playTone: boolean) => {
      if (playTone) {
        playSalahTone(muted);
      }
      if (enableEchoOnFail) {
        setRemediationActive(true);
      } else {
        advanceWithResult('X');
      }
    },
    [muted, enableEchoOnFail, advanceWithResult]
  );

  // Keyboard shortcuts for teacher speed
  useEffect(() => {
    if (!hasStarted) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'Escape') {
        setShowProgressModal(false);
        return;
      }
      if (remediationActive) return;

      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (!isCardActive) {
          setIsCardActive(true);
          return;
        }
        if (!isExpired) {
          advanceWithResult('/');
        } else {
          handleFailLetter(false);
        }
      } else if (e.key.toLowerCase() === 'x' && isCardActive) {
        e.preventDefault();
        handleFailLetter(!isExpired);
      } else if (e.key.toLowerCase() === 'a' && isCardActive) {
        e.preventDefault();
        speakLetterSound(currentLetter, baris, { muted });
      } else if (e.key.toLowerCase() === 'h' && isCardActive) {
        e.preventDefault();
        setRevealCurrentHint((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    hasStarted,
    isCardActive,
    isExpired,
    remediationActive,
    advanceWithResult,
    handleFailLetter,
    currentLetter,
    baris,
    muted,
  ]);

  const progressFraction = remainingMs / DURATION_MS;
  const secondsDisplay = (remainingMs / 1000).toFixed(1);
  const completedCount = Object.keys(results).length;
  const masteredCount = Object.values(results).filter((r) => r === '/' || r === 'M').length;
  const weakCount = Object.values(results).filter((r) => r === 'X' || r === 'U').length;
  const showIllustrationNow = showHintDuringTest || revealCurrentHint;

  // Standard upright grading / Mula button at the bottom for teacher
  const renderGradingButton = () => {
    if (!isCardActive) {
      return (
        <button
          type="button"
          onClick={() => setIsCardActive(true)}
          className="flex w-full min-h-[64px] sm:min-h-[68px] items-center justify-center gap-3 rounded-2xl bg-teal-700 px-5 text-lg sm:text-xl font-bold text-white shadow-sm hover:bg-teal-800 active:scale-[0.99] transition-all"
        >
          <Play className="h-6 w-6 sm:h-7 sm:w-7 fill-current shrink-0" />
          <span>Mula — Tunjuk Huruf &amp; Masa 5s</span>
        </button>
      );
    }

    return !isExpired ? (
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => advanceWithResult('/')}
          className="flex w-full min-h-[64px] sm:min-h-[68px] items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-3 sm:px-5 text-base sm:text-xl font-bold text-white shadow-sm hover:bg-emerald-700 active:scale-[0.99] transition-all"
        >
          <Check className="h-5 w-5 sm:h-7 sm:w-7 stroke-[3] shrink-0" />
          <span>Menguasai ({secondsDisplay}s)</span>
        </button>
        <button
          type="button"
          onClick={() => handleFailLetter(true)}
          className="flex w-full min-h-[64px] sm:min-h-[68px] items-center justify-center gap-2 rounded-2xl bg-red-600 px-3 sm:px-5 text-base sm:text-xl font-bold text-white shadow-sm hover:bg-red-700 active:scale-[0.99] transition-all"
        >
          <X className="h-5 w-5 sm:h-7 sm:w-7 stroke-[3] shrink-0" />
          <span>Tidak Menguasai (X)</span>
        </button>
      </div>
    ) : (
      <motion.button
        type="button"
        initial={{ scale: 0.98, opacity: 0.85 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.14 }}
        onClick={() => handleFailLetter(false)}
        className="flex w-full min-h-[64px] sm:min-h-[68px] items-center justify-center gap-3 rounded-2xl bg-red-600 px-5 text-lg sm:text-xl font-bold text-white shadow-sm hover:bg-red-700 active:scale-[0.99] transition-all"
      >
        <X className="h-6 w-6 sm:h-7 sm:w-7 stroke-[3] shrink-0" />
        <span>Tidak Menguasai — Masa Tamat (X)</span>
      </motion.button>
    );
  };

  // Reusable Progress Tracker Grid
  const renderProgressGrid = () => (
    <div className="grid grid-cols-4 gap-2">
      {REVERSE_LETTERS.map((letter, idx) => {
        const status = results[letter.id];
        const isCurrent = hasStarted && idx === currentIndex;
        const lEntry = letter[baris];

        return (
          <div
            key={letter.id}
            className={`flex flex-col items-center justify-center rounded-xl border py-1.5 px-1 text-center transition-colors ${
              isCurrent
                ? 'border-teal-600 bg-teal-50 ring-1 ring-teal-600'
                : status === '/'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : status === 'X'
                    ? 'border-red-200 bg-red-50 text-red-900'
                    : 'border-slate-200 bg-slate-50/50 text-slate-600'
            }`}
          >
            <span className="font-arabic text-lg sm:text-xl font-bold leading-tight">
              {lEntry.glyph}
            </span>
            <div className="mt-0.5 flex items-center gap-1 text-[10px] sm:text-[11px] font-medium">
              <span className="truncate max-w-[42px]">{letter.name}</span>
              {status === '/' && <Check className="h-3 w-3 text-emerald-700 shrink-0" />}
              {status === 'X' && <X className="h-3 w-3 text-red-700 shrink-0" />}
            </div>
          </div>
        );
      })}
    </div>
  );

  // ACTIVE FIT-SCREEN FULL-VIEWPORT TEST STAGE
  if (hasStarted) {
    return (
      <div className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-hidden bg-[#F8FAFC] text-[#0F172A]">
        {/* Compact Status & Controls Strip */}
        <div className="shrink-0 border-b border-slate-200 bg-white/95 px-3 sm:px-6 py-2">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="font-bold text-slate-900 truncate">
                {barisMeta.label}{' '}
                {remediationActive
                  ? `· Ulangan 5× (${currentLetter.name})`
                  : isCardActive
                    ? `· ${currentLetter.name}`
                    : '· Sedia'}
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-600 tabular-nums whitespace-nowrap">
                {currentIndex + 1}/{REVERSE_LETTERS.length}
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                ·
              </span>
              <span
                className={`hidden sm:inline font-mono text-xs font-bold tabular-nums ${
                  !isCardActive
                    ? 'text-slate-500'
                    : isExpired
                      ? 'text-red-600'
                      : remainingMs <= 2000
                        ? 'text-amber-600'
                        : 'text-teal-700'
                }`}
              >
                {!isCardActive ? '5.0s' : isExpired ? '0.0s' : `${secondsDisplay}s`}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setEnableEchoOnFail((v) => !v)}
                title="Benarkan atau tidak sistem mengulang bunyi huruf 5 kali apabila Tidak Menguasai ditekan"
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  enableEchoOnFail
                    ? 'border-teal-600 bg-teal-50 text-teal-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {enableEchoOnFail ? 'Ulang 5×: Aktif' : 'Ulang 5×: Tidak'}
                </span>
                <span className="sm:hidden">
                  {enableEchoOnFail ? '5× Ya' : '5× Tidak'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPhoneInvertCardMode((v) => !v)}
                title="Terbalikkan kad huruf 180° menghadap murid (Mod Fon)"
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  phoneInvertCardMode
                    ? 'border-teal-600 bg-teal-50 text-teal-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {phoneInvertCardMode ? (
                  <FlipVertical2 className="h-3.5 w-3.5" />
                ) : (
                  <Monitor className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">
                  {phoneInvertCardMode ? 'Mod Fon: Kad Terbalik' : 'Mod Biasa: Kad Tegak'}
                </span>
                <span className="sm:hidden">
                  {phoneInvertCardMode ? 'Kad Terbalik' : 'Kad Tegak'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowProgressModal(true)}
                className="inline-flex lg:hidden items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                title="Lihat kemajuan 28 huruf"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="tabular-nums">{completedCount}/28</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  setRemediationActive(false);
                  setHasStarted(false);
                  setIsCardActive(false);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5 text-slate-500" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Fit-Screen Stage */}
        <div className="flex-1 min-h-0 mx-auto w-full max-w-6xl px-3 sm:px-6 py-3 sm:py-4 flex flex-col lg:grid lg:grid-cols-12 lg:gap-6">
          {/* Flashcard Column */}
          <div className="flex-1 min-h-0 flex flex-col lg:col-span-7">
            {remediationActive ? (
              <EchoRemediationView
                letter={currentLetter}
                baris={baris}
                muted={muted}
                phoneInvertCardMode={phoneInvertCardMode}
                onComplete={() => {
                  setRemediationActive(false);
                  advanceWithResult('X');
                }}
              />
            ) : (
              <>
                {/* Giant Fit-Screen Flashcard (flips 180deg when phoneInvertCardMode is active) */}
                <div className="flex-1 min-h-0 flex flex-col rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 shadow-sm">
              {!isCardActive ? (
                <div
                  className={`flex-1 min-h-0 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/80 px-6 py-6 text-center ${
                    phoneInvertCardMode ? 'rotate-180' : ''
                  }`}
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                    <Clock className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 text-xl sm:text-2xl font-bold text-slate-900">
                    Bersedia Untuk Ujian {barisMeta.label}
                  </h3>
                  <p className="mt-2 max-w-sm text-sm text-slate-600">
                    Halakan skrin kepada murid. Apabila murid sudah bersedia, guru tekan butang <strong>Mula</strong> di bawah untuk memaparkan huruf dan memulakan masa 5 saat.
                  </p>
                </div>
              ) : (
                <>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${currentLetter.id}-${baris}`}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.14 }}
                      className={`flex-1 min-h-0 grid gap-3 sm:gap-5 items-stretch ${
                        showIllustrationNow
                          ? 'grid-cols-1 sm:grid-cols-2'
                          : 'grid-cols-1'
                      } ${phoneInvertCardMode ? 'rotate-180' : ''}`}
                    >
                      {/* Arabic Glyph Box */}
                      <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 min-h-0">
                        <span
                          dir="rtl"
                          className="font-arabic text-[clamp(6.5rem,22vh,12.5rem)] font-bold leading-none text-slate-900 select-none"
                        >
                          {entry.glyph}
                        </span>
                        <div
                          dir="rtl"
                          className="mt-2 sm:mt-4 font-arabic text-[clamp(1.5rem,4vh,2.5rem)] font-bold tracking-wide text-slate-700"
                        >
                          {entry.forms}
                        </div>
                      </div>

                      {/* Optional Illustration Hint Box */}
                      {showIllustrationNow && (
                        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4 min-h-0">
                          <KeywordIllustration
                            keyword={entry.keyword}
                            className="w-36 h-36 sm:w-44 sm:h-44 max-h-[24vh] rounded-2xl shadow-sm border border-slate-100"
                          />
                          <p className="mt-2 font-display text-lg sm:text-xl font-extrabold text-slate-900">
                            <span className="text-red-600">{entry.syllablePrefix}</span>
                            <span>{entry.syllableRest}</span>
                          </p>
                          <p className="text-xs text-slate-500">
                            Sebutan: /{entry.phonetic}/
                          </p>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  {/* Compact Helper Controls Bar inside Card */}
                  <div className="shrink-0 mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => speakLetterSound(currentLetter, baris, { muted })}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                      >
                        <Volume2 className="h-3.5 w-3.5 text-teal-700" />
                        <span>Audio</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRevealCurrentHint((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                      >
                        {showIllustrationNow ? (
                          <EyeOff className="h-3.5 w-3.5 text-slate-500" />
                        ) : (
                          <Eye className="h-3.5 w-3.5 text-slate-500" />
                        )}
                        <span>{showIllustrationNow ? 'Tutup Gambar' : 'Gambar'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setIsPaused((p) => !p)}
                        disabled={isExpired}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
                      >
                        {isPaused ? (
                          <>
                            <Play className="h-3.5 w-3.5 text-teal-700" />
                            <span>Sambung</span>
                          </>
                        ) : (
                          <>
                            <Pause className="h-3.5 w-3.5 text-slate-500" />
                            <span>Jeda</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleResetTimer}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                      >
                        <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
                        <span>5s</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleRestartAssessment}
                        className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                      >
                        <span>Ulang Ya&apos;</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Bottom Progress Bar + Upright Betul/Salah Grading Button */}
            <div className="shrink-0 mt-3 space-y-2.5">
              <div className="flex items-center gap-3">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full transition-colors duration-150 ${
                      isExpired
                        ? 'bg-red-600'
                        : remainingMs <= 2000
                          ? 'bg-amber-500'
                          : 'bg-emerald-600'
                    }`}
                    style={{ width: `${Math.max(0, progressFraction * 100)}%` }}
                  />
                </div>
                <span
                  className={`font-mono text-xs font-bold tabular-nums w-16 text-right ${
                    isExpired
                      ? 'text-red-600'
                      : remainingMs <= 2000
                        ? 'text-amber-600'
                        : 'text-teal-700'
                  }`}
                >
                  {isExpired ? 'Tamat' : `${secondsDisplay}s`}
                </span>
              </div>
              {renderGradingButton()}
            </div>
              </>
            )}
          </div>

          {/* Desktop Right Side: Live Progress Tracker */}
          <div className="hidden lg:flex lg:col-span-5 flex-col min-h-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="shrink-0 flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Kemajuan Ujian (Ya&apos; → Alif)
                </h3>
                <p className="text-xs text-slate-500 tabular-nums">
                  {completedCount}/28 diuji · {masteredCount} Menguasai · {weakCount} Tidak Menguasai
                </p>
              </div>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto pr-1">
              {renderProgressGrid()}
            </div>
          </div>
        </div>

        {/* Modal Drawer for Progress Grid on Phone / Mod Fon */}
        {showProgressModal && (
          <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-slate-900/50 p-3 sm:p-6">
            <div className="w-full max-w-lg rounded-2xl bg-white p-4 sm:p-5 shadow-xl max-h-[85dvh] flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Kemajuan Ujian (Ya&apos; → Alif)
                  </h3>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {completedCount}/28 diuji · {masteredCount} Menguasai · {weakCount} Tidak Menguasai
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowProgressModal(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Tutup
                </button>
              </div>
              <div className="overflow-y-auto">{renderProgressGrid()}</div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // PRE-START SETUP / INTRO VIEW
  return (
    <div className="space-y-6">
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Peringkat 1 · Ujian Pengesanan</span>
            <span aria-hidden="true">·</span>
            <span>{barisMeta.label}</span>
            <span aria-hidden="true">·</span>
            <span>Urutan Ya&apos; (ي) → Alif (ا)</span>
          </div>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Ujian Bacaan 5 Saat (Fit-Screen &amp; Mod Fon)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setEnableEchoOnFail((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              enableEchoOnFail
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Volume2 className="h-3.5 w-3.5" />
            {enableEchoOnFail
              ? 'Ulangan 5× Jika Salah: Aktif'
              : 'Ulangan 5× Jika Salah: Tidak Aktif'}
          </button>

          <button
            type="button"
            onClick={() => setPhoneInvertCardMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              phoneInvertCardMode
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            {phoneInvertCardMode ? 'Mod Fon: Kad Huruf Terbalik' : 'Mod Skrin Biasa: Kad Tegak'}
          </button>

          <button
            type="button"
            onClick={() => setShowHintDuringTest((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {showHintDuringTest ? (
              <Eye className="h-3.5 w-3.5 text-teal-700" />
            ) : (
              <EyeOff className="h-3.5 w-3.5 text-slate-500" />
            )}
            {showHintDuringTest ? 'Ilustrasi: Sentiasa Papar' : 'Ilustrasi: Sembunyi Semasa Ujian'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
              <Clock className="h-8 w-8" />
            </div>
            <h3 className="mt-5 text-2xl font-bold text-slate-900">
              Sedia Menguji Huruf {barisMeta.label}?
            </h3>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-600">
              Ujian bermula daripada huruf akhir{' '}
              <strong className="font-arabic text-lg text-slate-900 mx-1">
                {REVERSE_LETTERS[0][baris].glyph}
              </strong>{' '}
              (Ya&apos;) hingga huruf awal{' '}
              <strong className="font-arabic text-lg text-slate-900 mx-1">
                {REVERSE_LETTERS[27][baris].glyph}
              </strong>{' '}
              (Alif) dalam paparan skrin penuh (fit-screen).
            </p>

            <div className="mx-auto mt-6 grid max-w-lg grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                  <Check className="h-4 w-4" />
                  Dalam Tempoh 5 Saat
                </div>
                <p className="mt-1 text-xs text-emerald-900/80">
                  Tekan <strong>Menguasai (✓)</strong> jika tepat, atau terus tekan <strong>Tidak Menguasai (✗)</strong> jika murid tersalah baca sebelum masa tamat.
                </p>
              </div>
              <div className="rounded-xl border border-red-200 bg-red-50/60 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-red-800">
                  <X className="h-4 w-4" />
                  Selepas Tamat / Tidak Menguasai
                </div>
                <p className="mt-1 text-xs text-red-900/80">
                  Selepas 5 saat tamat, hanya butang <strong>Tidak Menguasai (✗)</strong> kekal. Secara asal sistem terus merekod <strong>X</strong> ke huruf seterusnya; guru boleh aktifkan <strong>Ulangan 5× Jika Salah</strong> di atas jika mahu ulangan 5 kali.
                </p>
              </div>
            </div>

            <div className="mx-auto mt-4 max-w-lg rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left text-xs text-slate-600 flex items-start gap-2.5">
              <Smartphone className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-900">Mod Fon (Kad Huruf Terbalik):</strong> Aktif secara automatik pada telefon. Kad huruf dipusingkan 180° menghadap murid apabila guru mencondongkan telefon, manakala butang Menguasai / Tidak Menguasai kekal di bawah di hujung jari guru.
              </span>
            </div>

            <button
              type="button"
              onClick={() => setHasStarted(true)}
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-7 py-3.5 text-base font-semibold text-white hover:bg-teal-800 transition-colors shadow-sm"
            >
              Mula Ujian Skrin Penuh (Ya&apos; → Alif)
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Susunan Ujian (Ya&apos; → Alif)
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                28 huruf akan diuji secara berurutan terbalik.
              </p>
            </div>
          </div>
          <div className="mt-4">{renderProgressGrid()}</div>
        </div>
      </div>
    </div>
  );
};
