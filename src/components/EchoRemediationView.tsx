import React, { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  Pause,
  Play,
  RotateCcw,
  ArrowRight,
  Mic,
  CheckCircle2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { BarisType, HijaiyyahLetter } from '../data/alHejaData';
import { KeywordIllustration } from './KeywordIllustration';
import {
  playBetulChime,
  playTickSound,
  preloadLetterSound,
  preloadRemediationPrompt,
  speakLetterSound,
  speakMalayInstructionPrompt,
  stopAllAudio,
} from '../utils/audioEngine';

interface EchoRemediationViewProps {
  letter: HijaiyyahLetter;
  baris: BarisType;
  muted: boolean;
  phoneInvertCardMode: boolean;
  onComplete: () => void;
}

const TOTAL_REPS = 5;
const ECHO_DURATION_MS = 2000;

export const EchoRemediationView: React.FC<EchoRemediationViewProps> = ({
  letter,
  baris,
  muted,
  phoneInvertCardMode,
  onComplete,
}) => {
  const [repIndex, setRepIndex] = useState<number>(1);
  const [phase, setPhase] = useState<'intro' | 'reading' | 'repeating' | 'completed'>('intro');
  const [remainingMs, setRemainingMs] = useState<number>(ECHO_DURATION_MS);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [readTrigger, setReadTrigger] = useState<number>(0);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const prevLetterKeyRef = useRef<string>(`${letter.id}:${baris}`);

  const entry = letter[baris];

  // Preload prompt and target letter sound
  useEffect(() => {
    preloadRemediationPrompt();
    preloadLetterSound(letter.id, baris);
  }, [letter.id, baris]);

  // Reset when letter changes after mount: start with Malay instruction prompt
  useEffect(() => {
    const nextKey = `${letter.id}:${baris}`;
    if (prevLetterKeyRef.current === nextKey) return;
    prevLetterKeyRef.current = nextKey;
    setRepIndex(1);
    setPhase('intro');
    setRemainingMs(ECHO_DURATION_MS);
    setIsPaused(false);
    setReadTrigger((v) => v + 1);
  }, [letter.id, baris]);

  // Stop any lingering audio on unmount
  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, []);

  // Phase 0: Malay voice tells student to follow the correct sound 5 times
  useEffect(() => {
    if (phase !== 'intro' || isPaused) return;

    let cancelled = false;
    speakMalayInstructionPrompt({
      muted,
      onEnded: () => {
        if (cancelled) return;
        setPhase('reading');
      },
    });

    return () => {
      cancelled = true;
      stopAllAudio();
    };
  }, [phase, isPaused, readTrigger, letter.id, baris, muted]);

  // Phase 1: System reads the letter sound, then switches to 2s student echo countdown
  useEffect(() => {
    if (phase !== 'reading' || isPaused) return;

    let cancelled = false;
    speakLetterSound(letter, baris, {
      muted,
      onEnded: () => {
        if (cancelled) return;
        setRemainingMs(ECHO_DURATION_MS);
        setPhase('repeating');
      },
    });

    return () => {
      cancelled = true;
      stopAllAudio();
    };
  }, [phase, isPaused, repIndex, readTrigger, letter, baris, muted]);

  // Phase 2: 2-second countdown for student to repeat the sound
  useEffect(() => {
    if (phase !== 'repeating' || isPaused) return;

    let lastTime = performance.now();
    let completedThisRep = false;

    const interval = window.setInterval(() => {
      const now = performance.now();
      const delta = now - lastTime;
      lastTime = now;

      setRemainingMs((prev) => {
        const next = Math.max(0, prev - delta);
        if (next === 0 && !completedThisRep) {
          completedThisRep = true;
          window.clearInterval(interval);

          window.setTimeout(() => {
            if (repIndex < TOTAL_REPS) {
              playTickSound(muted);
              setRepIndex((r) => r + 1);
              setPhase('reading');
            } else {
              playBetulChime(muted);
              setPhase('completed');
            }
          }, 120);
        }
        return next;
      });
    }, 50);

    return () => window.clearInterval(interval);
  }, [phase, isPaused, repIndex, muted]);

  const handleTogglePause = () => {
    setIsPaused((prev) => {
      const next = !prev;
      if (next && (phase === 'intro' || phase === 'reading')) {
        stopAllAudio();
      } else if (!next && (phase === 'intro' || phase === 'reading')) {
        setReadTrigger((v) => v + 1);
      }
      return next;
    });
  };

  const handleReplayRep = () => {
    setIsPaused(false);
    setRemainingMs(ECHO_DURATION_MS);
    if (phase === 'intro') {
      setReadTrigger((v) => v + 1);
    } else if (phase === 'completed') {
      setRepIndex(1);
      setPhase('reading');
      setReadTrigger((v) => v + 1);
    } else {
      setPhase('reading');
      setReadTrigger((v) => v + 1);
    }
  };

  const handleFinishEarly = () => {
    stopAllAudio();
    onCompleteRef.current();
  };

  const secondsDisplay = (remainingMs / 1000).toFixed(1);
  const progressPct = Math.max(
    0,
    Math.min(100, (remainingMs / ECHO_DURATION_MS) * 100)
  );

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {/* Main Remediation Card (rotates 180° in Mod Fon so student sees both letter & picture hint) */}
      <div
        className={`flex-1 min-h-0 flex flex-col rounded-2xl border-2 bg-white p-3 sm:p-5 shadow-sm ${
          phase === 'completed' ? 'border-emerald-300' : 'border-red-200'
        }`}
      >
        <div
          className={`flex-1 min-h-0 flex flex-col gap-3 ${
            phoneInvertCardMode ? 'rotate-180' : ''
          }`}
        >
          {/* Student-facing Repetition Progress & Phase Banner */}
          <div
            className={`shrink-0 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
              phase === 'completed'
                ? 'border-emerald-200 bg-emerald-50/90'
                : 'border-amber-200 bg-amber-50/80'
            }`}
          >
            <div
              className={`flex items-center gap-2 text-xs sm:text-sm font-bold ${
                phase === 'completed' ? 'text-emerald-950' : 'text-amber-950'
              }`}
            >
              {phase === 'intro' ? (
                <>
                  <Volume2 className="h-4 w-4 text-teal-700 animate-pulse shrink-0" />
                  <span>Sila ikuti sebutan bunyi yang betul ini 5 kali...</span>
                </>
              ) : phase === 'reading' ? (
                <>
                  <Volume2 className="h-4 w-4 text-teal-700 animate-pulse shrink-0" />
                  <span>Dengar Sebutan Sistem...</span>
                </>
              ) : phase === 'repeating' ? (
                <>
                  <Mic className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>Ikut Bacaan Murid ({secondsDisplay}s)</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>Ulangan 5 Kali Selesai! Sedia untuk teruskan.</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-700 mr-1 tabular-nums">
                {phase === 'intro'
                  ? 'Arahan'
                  : phase === 'completed'
                    ? 'Selesai 5/5'
                    : `Ulangan ${repIndex}/${TOTAL_REPS}`}
              </span>
              {Array.from({ length: TOTAL_REPS }).map((_, idx) => {
                const stepNum = idx + 1;
                const isDone =
                  phase === 'completed' ||
                  (phase !== 'intro' && stepNum < repIndex);
                const isCurrent =
                  phase !== 'intro' &&
                  phase !== 'completed' &&
                  stepNum === repIndex;
                return (
                  <span
                    key={stepNum}
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold tabular-nums transition-colors ${
                      isDone
                        ? 'bg-emerald-600 text-white'
                        : isCurrent
                          ? phase === 'reading'
                            ? 'bg-teal-700 text-white ring-2 ring-teal-300'
                            : 'bg-amber-500 text-white ring-2 ring-amber-200'
                          : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {stepNum}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Letter + Picture Hint Grid (Always Both Visible!) */}
          <motion.div
            key={`${letter.id}-${repIndex}`}
            initial={{ opacity: 0.9, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.14 }}
            className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5 items-stretch"
          >
            {/* Arabic Letter Box */}
            <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 min-h-0">
              <span
                dir="rtl"
                className="font-arabic text-[clamp(5.5rem,20vh,11.5rem)] font-bold leading-none text-slate-900 select-none"
              >
                {entry.glyph}
              </span>
              <div
                dir="rtl"
                className="mt-2 sm:mt-3 font-arabic text-[clamp(1.4rem,3.6vh,2.25rem)] font-bold tracking-wide text-slate-700"
              >
                {entry.forms}
              </div>
              <p className="mt-1 text-xs font-semibold text-slate-600">
                {letter.name} · /{entry.phonetic}/
              </p>
            </div>

            {/* Picture Hint Box */}
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4 min-h-0">
              <KeywordIllustration
                keyword={entry.keyword}
                className="w-32 h-32 sm:w-44 sm:h-44 max-h-[22vh] rounded-2xl shadow-sm border border-slate-100"
              />
              <p className="mt-2 font-display text-lg sm:text-xl font-extrabold text-slate-900">
                <span className="text-red-600">{entry.syllablePrefix}</span>
                <span>{entry.syllableRest}</span>
              </p>
              <p className="text-xs text-slate-500">
                Petunjuk Gambar · Sebutan: /{entry.phonetic}/
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom 2-Second Countdown Bar + Upright Teacher Controls */}
      <div className="shrink-0 mt-3 space-y-2.5">
        <div className="flex items-center gap-3">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200">
            <svg
              viewBox="0 0 100 10"
              preserveAspectRatio="none"
              className="h-full w-full block"
              aria-hidden="true"
            >
              <rect
                x="0"
                y="0"
                height="10"
                width={phase !== 'repeating' ? 100 : progressPct}
                className={
                  phase === 'completed'
                    ? 'fill-emerald-600'
                    : phase !== 'repeating'
                      ? 'fill-teal-600'
                      : remainingMs <= 800
                        ? 'fill-amber-500'
                        : 'fill-emerald-600'
                }
              />
            </svg>
          </div>
          <span
            className={`font-mono text-xs font-bold tabular-nums w-24 text-right ${
              phase === 'completed'
                ? 'text-emerald-700'
                : phase !== 'repeating'
                  ? 'text-teal-700'
                  : remainingMs <= 800
                    ? 'text-amber-600'
                    : 'text-emerald-700'
            }`}
          >
            {phase === 'intro'
              ? 'Arahan Awal'
              : phase === 'reading'
                ? 'Sistem Baca'
                : phase === 'completed'
                  ? 'Selesai 5/5'
                  : `${secondsDisplay}s`}
          </span>
        </div>

        {phase === 'completed' ? (
          <div className="grid grid-cols-12 gap-2.5">
            <button
              type="button"
              onClick={handleReplayRep}
              className="col-span-4 flex min-h-[64px] sm:min-h-[68px] items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <RotateCcw className="h-4 w-4 text-teal-700 shrink-0" />
              <span>Ulang 5×</span>
            </button>
            <button
              type="button"
              onClick={handleFinishEarly}
              className="col-span-8 flex min-h-[64px] sm:min-h-[68px] items-center justify-center gap-2 rounded-2xl bg-teal-700 px-5 text-base sm:text-xl font-bold text-white shadow-sm hover:bg-teal-800 active:scale-[0.99] transition-all"
            >
              <span>Teruskan</span>
              <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 shrink-0" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-2.5">
            <button
              type="button"
              onClick={handleTogglePause}
              className="col-span-4 sm:col-span-3 flex min-h-[56px] sm:min-h-[64px] items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              {isPaused ? (
                <>
                  <Play className="h-4 w-4 text-teal-700 fill-current shrink-0" />
                  <span>Sambung</span>
                </>
              ) : (
                <>
                  <Pause className="h-4 w-4 text-slate-600 shrink-0" />
                  <span>Jeda</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReplayRep}
              className="col-span-4 sm:col-span-3 flex min-h-[56px] sm:min-h-[64px] items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <RotateCcw className="h-4 w-4 text-teal-700 shrink-0" />
              <span>Baca Semula</span>
            </button>

            <button
              type="button"
              onClick={handleFinishEarly}
              className="col-span-4 sm:col-span-6 flex min-h-[56px] sm:min-h-[64px] items-center justify-center gap-2 rounded-2xl bg-slate-900 px-3 text-xs sm:text-base font-bold text-white hover:bg-slate-800 transition-colors"
            >
              <span>Langkau &amp; Teruskan</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
