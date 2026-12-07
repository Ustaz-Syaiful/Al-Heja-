import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Check,
  X,
  Volume2,
  Shuffle,
  CheckSquare,
  Square,
  RotateCcw,
  Eye,
  EyeOff,
  Pause,
  Play,
  Flag,
  ArrowRight,
  Monitor,
  FlipVertical2,
  BarChart3,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BARIS_INFO,
  BarisType,
  HIJAIYYAH_LETTERS,
  HijaiyyahLetter,
  RecordSymbol,
} from '../data/alHejaData';
import { KeywordIllustration } from './KeywordIllustration';
import { EchoRemediationView } from './EchoRemediationView';
import {
  playBetulChime,
  playSalahTone,
  playTickSound,
  playStageCompleteFanfare,
  preloadRemediationPrompt,
  speakLetterSound,
  stopAllAudio,
} from '../utils/audioEngine';

interface DrillSetupAndSessionProps {
  baris: BarisType;
  records: Record<string, RecordSymbol>;
  muted: boolean;
  onUpdateRecords: (updated: Record<string, RecordSymbol>, silent?: boolean) => void;
  onGoToAssessment: () => void;
  onGoToRecords: () => void;
}

interface DrillCardItem {
  letter: HijaiyyahLetter;
  role: 'target' | 'reinforcement';
  reinforcementSlot?: 1 | 2;
  round: number;
  batchRound: number;
}

interface DrillLetterStat {
  history: ('correct' | 'wrong')[];
}

const DURATION_MS = 5000;
const MAX_ATTEMPTS_PER_LETTER = 5;
const BATCH_SIZE = 3;
const EARLIEST_FALLBACK_IDS = ['alif', 'ba', 'ta'] as const;

interface InterleavingPoolResult {
  pool: HijaiyyahLetter[];
  genuineMastered: HijaiyyahLetter[];
  usesFallbackAlifBaTa: boolean;
}

function getInterleavingPool(
  batches: HijaiyyahLetter[][],
  batchIdx: number,
  recordsSnapshot: Record<string, RecordSymbol>
): InterleavingPoolResult {
  const pendingBatchIds = new Set(
    batches.slice(batchIdx).flat().map((l) => l.id)
  );

  const genuineMastered = HIJAIYYAH_LETTERS.filter(
    (l) =>
      !pendingBatchIds.has(l.id) &&
      (recordsSnapshot[l.id] === '/' || recordsSnapshot[l.id] === 'M')
  );

  if (genuineMastered.length >= 3) {
    return {
      pool: genuineMastered,
      genuineMastered,
      usesFallbackAlifBaTa: false,
    };
  }

  const fallbackIdSet = new Set<string>(EARLIEST_FALLBACK_IDS);
  const fallbackPool = HIJAIYYAH_LETTERS.filter((l) =>
    fallbackIdSet.has(l.id)
  );

  return {
    pool: fallbackPool,
    genuineMastered,
    usesFallbackAlifBaTa: true,
  };
}

function statKey(batchIdx: number, letterId: string): string {
  return `${batchIdx}:${letterId}`;
}

function buildLetterBatches(selectedIds: string[]): HijaiyyahLetter[][] {
  const ordered = HIJAIYYAH_LETTERS.filter((l) => selectedIds.includes(l.id));
  const batches: HijaiyyahLetter[][] = [];
  for (let i = 0; i < ordered.length; i += BATCH_SIZE) {
    batches.push(ordered.slice(i, i + BATCH_SIZE));
  }
  return batches;
}

function insertLetterIntoNextBatchesAlphabetically(
  batches: HijaiyyahLetter[][],
  activeBatchIdx: number,
  letterToInsert: HijaiyyahLetter,
  allowIfInCurrentBatch = false
): HijaiyyahLetter[][] {
  const completedAndCurrent = batches.slice(0, activeBatchIdx + 1);
  const upcomingBatches = batches.slice(activeBatchIdx + 1);
  const upcomingFlat = upcomingBatches.flat();

  // Do not duplicate if already queued in upcoming batches (or current batch unless carrying forward)
  if (
    (!allowIfInCurrentBatch && batches[activeBatchIdx]?.some((l) => l.id === letterToInsert.id)) ||
    upcomingFlat.some((l) => l.id === letterToInsert.id)
  ) {
    return batches;
  }

  // Merge into upcoming letters and sort strictly by Hijaiyyah alphabetical order (Alif -> Ya')
  const mergedUpcoming = [...upcomingFlat, letterToInsert].sort(
    (a, b) => a.order - b.order
  );

  const rechunkedUpcoming: HijaiyyahLetter[][] = [];
  for (let i = 0; i < mergedUpcoming.length; i += BATCH_SIZE) {
    rechunkedUpcoming.push(mergedUpcoming.slice(i, i + BATCH_SIZE));
  }

  return [...completedAndCurrent, ...rechunkedUpcoming];
}

export const DrillSetupAndSession: React.FC<DrillSetupAndSessionProps> = ({
  baris,
  records,
  muted,
  onUpdateRecords,
  onGoToAssessment,
  onGoToRecords,
}) => {
  // Determine weak vs mastered from records
  const weakLetters = HIJAIYYAH_LETTERS.filter(
    (l) => records[l.id] === 'X' || records[l.id] === 'U'
  );
  const masteredLetters = HIJAIYYAH_LETTERS.filter(
    (l) => records[l.id] === '/' || records[l.id] === 'M'
  );
  const untestedLetters = HIJAIYYAH_LETTERS.filter((l) => !records[l.id]);

  // Pre-tick all weak letters by default when entering Stage 2
  const [tickedIds, setTickedIds] = useState<string[]>(() =>
    weakLetters.map((l) => l.id)
  );
  const [isDrilling, setIsDrilling] = useState<boolean>(false);

  // Sync pre-ticked list when baris changes or new weak letters arrive (only if not currently drilling)
  useEffect(() => {
    if (!isDrilling) {
      const nextWeak = HIJAIYYAH_LETTERS.filter(
        (l) => records[l.id] === 'X' || records[l.id] === 'U'
      ).map((l) => l.id);
      setTickedIds(nextWeak);
    }
  }, [baris, records, isDrilling]);

  // Active Drill state
  const [sessionBatches, setSessionBatches] = useState<HijaiyyahLetter[][]>([]);
  const [activeBatchIndex, setActiveBatchIndex] = useState<number>(0);
  const [completedBatchIdx, setCompletedBatchIdx] = useState<number | null>(null);
  const [currentCard, setCurrentCard] = useState<DrillCardItem | null>(null);
  const [isCardActive, setIsCardActive] = useState<boolean>(false);
  const [isAllBatchesCompleted, setIsAllBatchesCompleted] = useState<boolean>(false);
  const [remainingMs, setRemainingMs] = useState<number>(DURATION_MS);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [showHintDuringDrill, setShowHintDuringDrill] = useState<boolean>(false);
  const [revealCurrentHint, setRevealCurrentHint] = useState<boolean>(false);
  const [drillStats, setDrillStats] = useState<Record<string, DrillLetterStat>>({});
  const [demotedUlangIds, setDemotedUlangIds] = useState<string[]>([]);
  const [sessionUlangIds, setSessionUlangIds] = useState<string[]>([]);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const [totalRoundsCompleted, setTotalRoundsCompleted] = useState<number>(0);

  // Mod Fon: keep Menguasai / Tidak Menguasai button upright at the bottom for teacher, and rotate the flashcard 180° for the facing student
  const [phoneInvertCardMode, setPhoneInvertCardMode] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [showStatsModal, setShowStatsModal] = useState<boolean>(false);
  const [remediationActive, setRemediationActive] = useState<boolean>(false);

  const expiredNotifiedRef = useRef<boolean>(false);
  const lastWholeSecondRef = useRef<number>(5);
  const lastTargetIdRef = useRef<string | null>(null);
  const lastReinforcementIdRef = useRef<string | null>(null);

  useEffect(() => {
    preloadRemediationPrompt();
  }, []);

  const barisMeta = BARIS_INFO[baris];
  const setupBatches = buildLetterBatches(tickedIds);
  const setupPoolInfo = getInterleavingPool(setupBatches, 0, records);

  const toggleTick = (id: string) => {
    setTickedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const pickRandomFromPool = (
    pool: HijaiyyahLetter[],
    lastId: string | null
  ): HijaiyyahLetter => {
    if (pool.length === 1) return pool[0];
    const filtered = lastId ? pool.filter((l) => l.id !== lastId) : pool;
    const candidates = filtered.length > 0 ? filtered : pool;
    return candidates[Math.floor(Math.random() * candidates.length)];
  };

  // Interleaving random card generator:
  // Pattern: 2 Dikuasai (mastered) sounds -> 1 Tidak Dikuasai (target) sound for every batch (even 1-2 letters)
  const generateNextCard = useCallback(
    (
      nextRound: number,
      nextBatchRound: number,
      batches: HijaiyyahLetter[][],
      batchIdx: number,
      statsSnapshot: Record<string, DrillLetterStat>,
      recordsSnapshot: Record<string, RecordSymbol>
    ): DrillCardItem => {
      const currentBatch = batches[batchIdx] || [];
      const { pool: masteredPool } = getInterleavingPool(
        batches,
        batchIdx,
        recordsSnapshot
      );

      // Step in 3-card cycle per batch: 0 -> Dikuasai/Selang-Seli (1/2), 1 -> Dikuasai/Selang-Seli (2/2), 2 -> Fokus (Tidak Dikuasai)
      const stepInCycle = (nextBatchRound - 1) % 3;
      const shouldShowMastered =
        masteredPool.length > 0 && (stepInCycle === 0 || stepInCycle === 1);

      if (shouldShowMastered) {
        const picked = pickRandomFromPool(
          masteredPool,
          lastReinforcementIdRef.current
        );
        lastReinforcementIdRef.current = picked.id;
        return {
          letter: picked,
          role: 'reinforcement',
          reinforcementSlot: stepInCycle === 0 ? 1 : 2,
          round: nextRound,
          batchRound: nextBatchRound,
        };
      }

      // Target card from active batch (only letters with fewer than 5 total drill attempts)
      const remainingInBatch = currentBatch.filter((l) => {
        const attempts = statsSnapshot[statKey(batchIdx, l.id)]?.history.length || 0;
        return attempts < MAX_ATTEMPTS_PER_LETTER;
      });
      const targetCandidates =
        remainingInBatch.length > 0 ? remainingInBatch : currentBatch;
      const picked = pickRandomFromPool(
        targetCandidates,
        lastTargetIdRef.current
      );
      lastTargetIdRef.current = picked.id;
      return {
        letter: picked,
        role: 'target',
        round: nextRound,
        batchRound: nextBatchRound,
      };
    },
    []
  );

  const startDrillSession = () => {
    if (tickedIds.length === 0) return;
    const batches = buildLetterBatches(tickedIds);
    const initialUlang = tickedIds.filter(
      (id) => records[id] === 'U' || records[id] === '/' || records[id] === 'M'
    );
    lastTargetIdRef.current = null;
    lastReinforcementIdRef.current = null;
    setSessionBatches(batches);
    setActiveBatchIndex(0);
    setCompletedBatchIdx(null);
    setDrillStats({});
    setDemotedUlangIds([]);
    setSessionUlangIds(initialUlang);
    setSessionNotice(null);
    setIsAllBatchesCompleted(false);
    setTotalRoundsCompleted(0);
    setCurrentCard(generateNextCard(1, 1, batches, 0, {}, records));
    setIsCardActive(false);
    stopAllAudio();
    setRemediationActive(false);
    setRemainingMs(DURATION_MS);
    setIsPaused(false);
    setRevealCurrentHint(false);
    expiredNotifiedRef.current = false;
    lastWholeSecondRef.current = 5;
    setIsDrilling(true);
  };

  // 5-second countdown during active drill (only runs once teacher clicks Mula!)
  const isExpired = remainingMs <= 0;

  useEffect(() => {
    if (
      !isDrilling ||
      !isCardActive ||
      !currentCard ||
      completedBatchIdx !== null ||
      isAllBatchesCompleted ||
      isPaused ||
      isExpired ||
      remediationActive
    ) {
      return;
    }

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
  }, [
    isDrilling,
    isCardActive,
    currentCard,
    completedBatchIdx,
    isAllBatchesCompleted,
    isPaused,
    isExpired,
    remediationActive,
    muted,
  ]);

  const handleGradeDrillCard = useCallback(
    (isCorrect: boolean) => {
      if (!currentCard || isAllBatchesCompleted || completedBatchIdx !== null) return;

      if (isCorrect) {
        playBetulChime(muted);
      }

      const letterId = currentCard.letter.id;
      const key = statKey(activeBatchIndex, letterId);
      let nextStats = drillStats;
      let nextRecords: Record<string, RecordSymbol> = records;
      let nextBatches = sessionBatches;
      let notice: string | null = null;

      // Rule 1: If a reinforcement letter is marked Tidak Menguasai ->
      // - If previously mastered ('/', 'M', or 'U'), record as Ulang ('U') and add to next drill group
      // - If never mastered before (e.g. Alif/Ba/Ta fallback), keep/record as Tidak Menguasai ('X'), never 'U'
      if (currentCard.role === 'reinforcement' && !isCorrect) {
        const priorSymbol = records[letterId];
        const wasPreviouslyMastered =
          priorSymbol === '/' || priorSymbol === 'M' || priorSymbol === 'U';

        if (wasPreviouslyMastered) {
          nextRecords = { ...records, [letterId]: 'U' };
          const nextDemoted = demotedUlangIds.includes(letterId)
            ? demotedUlangIds
            : [...demotedUlangIds, letterId];
          const nextSessionUlang = sessionUlangIds.includes(letterId)
            ? sessionUlangIds
            : [...sessionUlangIds, letterId];
          setDemotedUlangIds(nextDemoted);
          setSessionUlangIds(nextSessionUlang);

          nextBatches = insertLetterIntoNextBatchesAlphabetically(
            sessionBatches,
            activeBatchIndex,
            currentCard.letter,
            false
          );
          setSessionBatches(nextBatches);

          notice = `Huruf ${currentCard.letter.name} direkod sebagai Ulang (U) dan dimasukkan ke kumpulan seterusnya mengikut susunan abjad.`;
          onUpdateRecords(nextRecords, true);
        } else {
          if (priorSymbol !== 'X') {
            nextRecords = { ...records, [letterId]: 'X' };
            onUpdateRecords(nextRecords, true);
          }
          notice = `Huruf selang-seli ${currentCard.letter.name} belum pernah dikuasai dan kekal direkod sebagai Tidak Menguasai (X).`;
        }
      } else if (currentCard.role === 'target') {
        const curStat = drillStats[key] || { history: [] };
        const nextHistory: ('correct' | 'wrong')[] = [
          ...curStat.history,
          isCorrect ? 'correct' : 'wrong',
        ];
        nextStats = {
          ...drillStats,
          [key]: { history: nextHistory },
        };
        setDrillStats(nextStats);

        // Rule 2: Each focus letter is tested max 5 times total.
        // On the 5th test:
        // - Menguasai -> 'M'
        // - Tidak Menguasai -> 'U' (if ulang letter) or 'X', and carry forward alphabetically to the next group if one exists
        if (nextHistory.length >= MAX_ATTEMPTS_PER_LETTER) {
          if (isCorrect) {
            nextRecords = { ...records, [letterId]: 'M' };
            onUpdateRecords(nextRecords, true);
          } else {
            const isUlangOrigin = sessionUlangIds.includes(letterId);
            const hasUpcomingBatch = activeBatchIndex + 1 < sessionBatches.length;

            if (isUlangOrigin) {
              nextRecords = { ...records, [letterId]: 'U' };
            } else {
              nextRecords = { ...records, [letterId]: 'X' };
            }

            if (hasUpcomingBatch) {
              nextBatches = insertLetterIntoNextBatchesAlphabetically(
                sessionBatches,
                activeBatchIndex,
                currentCard.letter,
                true
              );
              setSessionBatches(nextBatches);
              notice = isUlangOrigin
                ? `Huruf ulangan ${currentCard.letter.name} tidak menguasai pada ujian ke-5; dimasukkan ke Kumpulan ${activeBatchIndex + 2} mengikut susunan abjad.`
                : `Huruf ${currentCard.letter.name} tidak menguasai pada ujian ke-5 (X); dimasukkan ke Kumpulan ${activeBatchIndex + 2} mengikut susunan abjad.`;
            } else {
              notice = isUlangOrigin
                ? `Huruf ulangan ${currentCard.letter.name} tidak menguasai pada ujian ke-5 dan direkod sebagai Ulang (U).`
                : `Huruf ${currentCard.letter.name} tidak menguasai pada ujian ke-5 dan direkod sebagai Tidak Menguasai (X).`;
            }
            onUpdateRecords(nextRecords, true);
          }
        }
      }

      // Check if every letter in the active batch has completed its 5 tests
      const currentBatch = nextBatches[activeBatchIndex] || [];
      const batchCompleted =
        currentBatch.length > 0 &&
        currentBatch.every(
          (l) => (nextStats[statKey(activeBatchIndex, l.id)]?.history.length || 0) >= MAX_ATTEMPTS_PER_LETTER
        );

      if (batchCompleted) {
        playStageCompleteFanfare(muted);
        setTotalRoundsCompleted((c) => c + 1);
        setSessionNotice(null);

        if (activeBatchIndex + 1 < nextBatches.length) {
          onUpdateRecords(nextRecords, true);
          setCompletedBatchIdx(activeBatchIndex);
          setIsCardActive(false);
          setRemainingMs(DURATION_MS);
          setIsPaused(false);
          setRevealCurrentHint(false);
          expiredNotifiedRef.current = false;
          lastWholeSecondRef.current = 5;
          return;
        } else {
          setIsAllBatchesCompleted(true);
          onUpdateRecords(nextRecords, false);
          return;
        }
      }

      if (notice) {
        setSessionNotice(notice);
      }

      const nextRound = currentCard.round + 1;
      const nextBatchRound = currentCard.batchRound + 1;
      setTotalRoundsCompleted((c) => c + 1);
      setCurrentCard(
        generateNextCard(
          nextRound,
          nextBatchRound,
          nextBatches,
          activeBatchIndex,
          nextStats,
          nextRecords
        )
      );
      setRemainingMs(DURATION_MS);
      setRevealCurrentHint(false);
      expiredNotifiedRef.current = false;
      lastWholeSecondRef.current = 5;
    },
    [
      currentCard,
      isAllBatchesCompleted,
      completedBatchIdx,
      muted,
      drillStats,
      records,
      demotedUlangIds,
      sessionUlangIds,
      onUpdateRecords,
      sessionBatches,
      activeBatchIndex,
      generateNextCard,
    ]
  );

  const handleContinueToNextBatch = () => {
    if (completedBatchIdx === null || !currentCard) return;
    const nextIdx = completedBatchIdx + 1;
    if (nextIdx >= sessionBatches.length) {
      setCompletedBatchIdx(null);
      setIsAllBatchesCompleted(true);
      return;
    }

    stopAllAudio();
    lastTargetIdRef.current = null;
    setActiveBatchIndex(nextIdx);
    setCompletedBatchIdx(null);
    setRemediationActive(false);
    setSessionNotice(null);
    setCurrentCard(
      generateNextCard(
        currentCard.round + 1,
        1,
        sessionBatches,
        nextIdx,
        drillStats,
        records
      )
    );
    setIsCardActive(false);
    setRemainingMs(DURATION_MS);
    setIsPaused(false);
    setRevealCurrentHint(false);
    expiredNotifiedRef.current = false;
    lastWholeSecondRef.current = 5;
  };

  const handleFinishDrill = () => {
    stopAllAudio();
    if (!isAllBatchesCompleted && completedBatchIdx === null) {
      playStageCompleteFanfare(muted);
    }
    const updatedRecords = { ...records };
    sessionBatches.forEach((batch, bIdx) => {
      batch.forEach((letter) => {
        const st = drillStats[statKey(bIdx, letter.id)];
        if (st && st.history.length >= MAX_ATTEMPTS_PER_LETTER) {
          const lastOutcome = st.history[st.history.length - 1];
          if (lastOutcome === 'correct') {
            updatedRecords[letter.id] = 'M';
          } else {
            updatedRecords[letter.id] = sessionUlangIds.includes(letter.id) ? 'U' : 'X';
          }
        } else if (
          st &&
          st.history.length > 0 &&
          st.history[st.history.length - 1] === 'wrong' &&
          sessionUlangIds.includes(letter.id)
        ) {
          updatedRecords[letter.id] = 'U';
        } else if (demotedUlangIds.includes(letter.id)) {
          updatedRecords[letter.id] = 'U';
        }
      });
    });
    demotedUlangIds.forEach((id) => {
      if (!updatedRecords[id] || updatedRecords[id] === '/') {
        updatedRecords[id] = 'U';
      }
    });
    onUpdateRecords(updatedRecords, false);
    setIsDrilling(false);
    setIsCardActive(false);
    setRemediationActive(false);
    setCompletedBatchIdx(null);
    setIsAllBatchesCompleted(false);
    setShowStatsModal(false);
    setCurrentCard(null);
  };

  const handleTriggerDrillRemediation = useCallback(
    (playTone: boolean) => {
      if (playTone) {
        playSalahTone(muted);
      }
      setRemediationActive(true);
    },
    [muted]
  );

  // Keyboard shortcuts during drill
  useEffect(() => {
    if (!isDrilling || !currentCard || isAllBatchesCompleted || completedBatchIdx !== null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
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
          handleGradeDrillCard(true);
        } else {
          handleTriggerDrillRemediation(false);
        }
      } else if (e.key.toLowerCase() === 'x' && isCardActive) {
        e.preventDefault();
        handleTriggerDrillRemediation(!isExpired);
      } else if (e.key.toLowerCase() === 'a' && isCardActive) {
        e.preventDefault();
        speakLetterSound(currentCard.letter, baris, { muted });
      } else if (e.key.toLowerCase() === 'h' && isCardActive) {
        e.preventDefault();
        setRevealCurrentHint((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isDrilling,
    isCardActive,
    isAllBatchesCompleted,
    completedBatchIdx,
    remediationActive,
    currentCard,
    isExpired,
    handleGradeDrillCard,
    handleTriggerDrillRemediation,
    baris,
    muted,
  ]);

  if (isDrilling && currentCard) {
    const entry = currentCard.letter[baris];
    const progressFraction = remainingMs / DURATION_MS;
    const secondsDisplay = (remainingMs / 1000).toFixed(1);
    const showIllustrationNow = showHintDuringDrill || revealCurrentHint;
    const currentBatch = sessionBatches[activeBatchIndex] || [];
    const activePoolInfo = getInterleavingPool(
      sessionBatches,
      activeBatchIndex,
      records
    );
    const isCurrentReinforcementMastered =
      currentCard.role === 'reinforcement' &&
      (records[currentCard.letter.id] === '/' ||
        records[currentCard.letter.id] === 'M');

    const renderDrillGradingButton = () => {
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
            onClick={() => handleGradeDrillCard(true)}
            className="flex w-full min-h-[64px] sm:min-h-[68px] items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-3 sm:px-5 text-base sm:text-xl font-bold text-white shadow-sm hover:bg-emerald-700 active:scale-[0.99] transition-all"
          >
            <Check className="h-5 w-5 sm:h-7 sm:w-7 stroke-[3] shrink-0" />
            <span>Menguasai ({secondsDisplay}s)</span>
          </button>
          <button
            type="button"
            onClick={() => handleTriggerDrillRemediation(true)}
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
          onClick={() => handleTriggerDrillRemediation(false)}
          className="flex w-full min-h-[64px] sm:min-h-[68px] items-center justify-center gap-3 rounded-2xl bg-red-600 px-5 text-lg sm:text-xl font-bold text-white shadow-sm hover:bg-red-700 active:scale-[0.99] transition-all"
        >
          <X className="h-6 w-6 sm:h-7 sm:w-7 stroke-[3] shrink-0" />
          <span>Tidak Menguasai (X)</span>
        </motion.button>
      );
    };

    const renderTargetStatsList = () => (
      <div className="space-y-4">
        {sessionBatches.map((batch, bIdx) => {
          const isActiveBatch = bIdx === activeBatchIndex && !isAllBatchesCompleted;
          const isCompletedBatch =
            isAllBatchesCompleted ||
            bIdx < activeBatchIndex ||
            batch.every(
              (l) =>
                (drillStats[statKey(bIdx, l.id)]?.history.length || 0) >=
                MAX_ATTEMPTS_PER_LETTER
            );

          return (
            <div key={bIdx} className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span
                  className={`font-bold ${
                    isCompletedBatch
                      ? 'text-emerald-700'
                      : isActiveBatch
                        ? 'text-teal-800'
                        : 'text-slate-400'
                  }`}
                >
                  Kumpulan {bIdx + 1} ({batch.length} huruf)
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  {isCompletedBatch
                    ? 'Selesai 5/5'
                    : isActiveBatch
                      ? 'Sedang Diuji'
                      : 'Menunggu'}
                </span>
              </div>

              {batch.map((letter) => {
                const st = drillStats[statKey(bIdx, letter.id)] || { history: [] };
                const lEntry = letter[baris];
                const attempts = st.history.length;
                const wrongCount = st.history.filter((h) => h === 'wrong').length;
                const lastOutcome = st.history[attempts - 1] || null;
                const isFinished = attempts >= MAX_ATTEMPTS_PER_LETTER;
                const isMasteredNow = isFinished && lastOutcome === 'correct';
                const isFailedNow = isFinished && lastOutcome === 'wrong';
                const isUlangLetter =
                  !isMasteredNow &&
                  (sessionUlangIds.includes(letter.id) || records[letter.id] === 'U');
                const isCurrent =
                  !isAllBatchesCompleted &&
                  completedBatchIdx === null &&
                  bIdx === activeBatchIndex &&
                  currentCard.letter.id === letter.id;

                return (
                  <div
                    key={`${bIdx}-${letter.id}`}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 ${
                      isCurrent
                        ? 'border-amber-400 bg-amber-50/70'
                        : isMasteredNow
                          ? 'border-emerald-200 bg-emerald-50/50'
                          : isFailedNow
                            ? isUlangLetter
                              ? 'border-amber-200 bg-amber-50/40'
                              : 'border-red-200 bg-red-50/40'
                            : isActiveBatch
                              ? 'border-slate-200 bg-white'
                              : 'border-slate-100 bg-slate-50/60 opacity-85'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-arabic text-2xl font-bold text-slate-900 w-8 text-center">
                        {lEntry.glyph}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="text-sm font-semibold text-slate-900">
                            {letter.name}{' '}
                            <span className="text-xs font-normal text-slate-500">
                              (/{lEntry.phonetic}/)
                            </span>
                          </p>
                          {isUlangLetter && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                              Ulang (U)
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex items-center gap-1">
                          {Array.from({ length: MAX_ATTEMPTS_PER_LETTER }).map((_, dotIdx) => {
                            const result = st.history[dotIdx];
                            return (
                              <span
                                key={dotIdx}
                                className={`h-1.5 w-4 rounded-full ${
                                  result === 'correct'
                                    ? 'bg-emerald-600'
                                    : result === 'wrong'
                                      ? 'bg-red-500'
                                      : 'bg-slate-200'
                                }`}
                              />
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-semibold tabular-nums">
                      <span
                        className={
                          isMasteredNow
                            ? 'text-emerald-700'
                            : isFailedNow
                              ? isUlangLetter
                                ? 'text-amber-800'
                                : 'text-red-700'
                              : 'text-slate-700'
                        }
                      >
                        {attempts}/{MAX_ATTEMPTS_PER_LETTER}
                      </span>
                      {isMasteredNow ? (
                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                          M
                        </span>
                      ) : isFailedNow ? (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            isUlangLetter
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {isUlangLetter ? 'U' : 'X'}
                        </span>
                      ) : (
                        wrongCount > 0 && (
                          <span className="text-red-700">({wrongCount} ✗)</span>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}

        {demotedUlangIds.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
            <p className="text-xs font-bold text-amber-900">
              Direkod Sebagai Ulang (U) &amp; Dimasukkan ke Kumpulan Seterusnya ({demotedUlangIds.length})
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5" dir="rtl">
              {demotedUlangIds.map((id) => {
                const l = HIJAIYYAH_LETTERS.find((item) => item.id === id);
                if (!l) return null;
                return (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-white px-2 py-0.5 text-xs font-bold text-amber-900"
                  >
                    <span className="font-arabic text-base">{l[baris].glyph}</span>
                    <span dir="ltr">({l.name})</span>
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );

    if (completedBatchIdx !== null) {
      const completedNum = completedBatchIdx + 1;
      const nextNum = completedBatchIdx + 2;
      const completedLetters = sessionBatches[completedBatchIdx] || [];
      const nextLetters = sessionBatches[completedBatchIdx + 1] || [];
      const completedLetterIds = new Set(completedLetters.map((l) => l.id));
      const nextHasUlang = nextLetters.some(
        (l) => sessionUlangIds.includes(l.id) || records[l.id] === 'U'
      );
      const nextHasCarriedFailed = nextLetters.some(
        (l) => completedLetterIds.has(l.id) && records[l.id] === 'X'
      );
      const nextPoolInfo = getInterleavingPool(
        sessionBatches,
        completedBatchIdx + 1,
        records
      );

      const completedOutcomes = completedLetters.map((letter) => {
        const st = drillStats[statKey(completedBatchIdx, letter.id)] || { history: [] };
        const lastOutcome = st.history[st.history.length - 1];
        const mastered = lastOutcome === 'correct';
        const isUlang = !mastered && sessionUlangIds.includes(letter.id);
        return { letter, mastered, isUlang, st };
      });
      const allGroupMastered = completedOutcomes.every((item) => item.mastered);
      const failedCount = completedOutcomes.filter((item) => !item.mastered).length;

      return (
        <div className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-y-auto bg-[#F8FAFC] text-[#0F172A]">
          <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center p-4 sm:p-6 text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.18 }}
              className="w-full rounded-2xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h2 className="mt-4 text-xl sm:text-2xl font-bold text-slate-900">
                {allGroupMastered
                  ? `Tahniah! Murid Berjaya Menguasai Huruf-Huruf Kumpulan ${completedNum}`
                  : `Kumpulan ${completedNum} Selesai (${MAX_ATTEMPTS_PER_LETTER} Ujian Setiap Huruf)`}
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                {allGroupMastered ? (
                  <>
                    Kesemua {completedLetters.length} huruf dalam Kumpulan {completedNum} telah diuji sebanyak{' '}
                    <strong>{MAX_ATTEMPTS_PER_LETTER} kali</strong> dan menguasai pada ujian ke-{MAX_ATTEMPTS_PER_LETTER}, direkodkan sebagai{' '}
                    <strong>Menguasai Lancar (M)</strong>.
                  </>
                ) : (
                  <>
                    Kesemua {completedLetters.length} huruf dalam Kumpulan {completedNum} telah diuji sebanyak{' '}
                    <strong>{MAX_ATTEMPTS_PER_LETTER} kali</strong>.{' '}
                    {failedCount} huruf yang belum menguasai pada ujian ke-{MAX_ATTEMPTS_PER_LETTER} dibawa ke Kumpulan {nextNum} mengikut susunan abjad.
                  </>
                )}
              </p>

              {/* Completed letters in group with 5th attempt outcome */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5" dir="rtl">
                {completedOutcomes.map(({ letter, mastered, isUlang }) => (
                  <div
                    key={letter.id}
                    className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 ${
                      mastered
                        ? 'border-emerald-200 bg-emerald-50/80'
                        : isUlang
                          ? 'border-amber-300 bg-amber-50'
                          : 'border-red-200 bg-red-50/80'
                    }`}
                  >
                    <span
                      className={`font-arabic text-3xl font-bold ${
                        mastered
                          ? 'text-emerald-900'
                          : isUlang
                            ? 'text-amber-900'
                            : 'text-red-900'
                      }`}
                    >
                      {letter[baris].glyph}
                    </span>
                    <div className="text-left" dir="ltr">
                      <p className="text-xs font-bold text-slate-900">{letter.name}</p>
                      <p
                        className={`text-[11px] font-semibold ${
                          mastered
                            ? 'text-emerald-700'
                            : isUlang
                              ? 'text-amber-800'
                              : 'text-red-700'
                        }`}
                      >
                        {mastered
                          ? 'Menguasai (M)'
                          : isUlang
                            ? 'Ulang (U)'
                            : 'Tidak Menguasai (X)'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Next Group Preview (sorted alphabetically, including any carried-forward X or U letters) */}
              {nextLetters.length > 0 && (
                <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-left">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-700">
                      Seterusnya: Kumpulan {nextNum} ({nextLetters.length} huruf · Susunan Abjad)
                    </p>
                    {(nextHasUlang || nextHasCarriedFailed) && (
                      <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                        Termasuk Huruf Susulan
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2" dir="rtl">
                    {nextLetters.map((letter) => {
                      const isUlang =
                        sessionUlangIds.includes(letter.id) || records[letter.id] === 'U';
                      const isCarriedX =
                        !isUlang && completedLetterIds.has(letter.id) && records[letter.id] === 'X';
                      return (
                        <div
                          key={letter.id}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                            isUlang
                              ? 'border-amber-300 bg-amber-50'
                              : isCarriedX
                                ? 'border-red-200 bg-red-50/70'
                                : 'border-slate-200 bg-white'
                          }`}
                        >
                          <span className="font-arabic text-2xl font-bold text-slate-900">
                            {letter[baris].glyph}
                          </span>
                          <div className="text-left" dir="ltr">
                            <p className="text-xs font-bold text-slate-900">{letter.name}</p>
                            <p
                              className={`text-[10px] font-semibold ${
                                isUlang
                                  ? 'text-amber-800'
                                  : isCarriedX
                                    ? 'text-red-700'
                                    : 'text-slate-500'
                              }`}
                            >
                              {isUlang
                                ? 'Ulang (U)'
                                : isCarriedX
                                  ? 'Tidak Menguasai (X)'
                                  : 'Fokus Baharu'}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-xs text-teal-800">
                    {nextPoolInfo.usesFallbackAlifBaTa ? (
                      <>
                        Kurang dari 3 huruf dikuasai — disulam selang-seli dengan{' '}
                        <strong>Alif, Ba dan Ta sahaja</strong> (2 bunyi selang-seli → 1 bunyi fokus)
                        {nextLetters.length < BATCH_SIZE
                          ? `, walaupun baki kumpulan tinggal ${nextLetters.length} huruf.`
                          : '.'}
                      </>
                    ) : (
                      <>
                        Disulam selang-seli dengan{' '}
                        <strong>{nextPoolInfo.genuineMastered.length} huruf yang telah dikuasai</strong>{' '}
                        (2 bunyi dikuasai → 1 bunyi fokus)
                        {nextLetters.length < BATCH_SIZE
                          ? `, walaupun baki kumpulan tinggal ${nextLetters.length} huruf.`
                          : '.'}
                      </>
                    )}
                  </p>
                  {(nextHasUlang || nextHasCarriedFailed) && (
                    <p className="mt-1.5 text-xs text-amber-900">
                      Huruf yang tidak dikuasai atau perlu diulang daripada kumpulan sebelumnya dimasukkan ke dalam Kumpulan {nextNum} mengikut susunan abjad.
                    </p>
                  )}
                </div>
              )}

              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleContinueToNextBatch}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-sm sm:text-base font-bold text-white hover:bg-teal-800 transition-colors shadow-sm"
                >
                  <span>Teruskan Latih Tubi ke Kumpulan {nextNum}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleFinishDrill}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <span>Tamat &amp; Simpan Rekod</span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      );
    }

    if (isAllBatchesCompleted) {
      const uniqueDrilledIds = new Set(sessionBatches.flat().map((l) => l.id));
      let masteredFinal = 0;
      let notMasteredFinal = 0;
      let ulangFinal = 0;

      uniqueDrilledIds.forEach((id) => {
        const sym = records[id];
        if (sym === 'M' || sym === '/') masteredFinal += 1;
        else if (sym === 'U') ulangFinal += 1;
        else notMasteredFinal += 1;
      });

      const allMasteredFinal = notMasteredFinal === 0 && ulangFinal === 0;

      return (
        <div className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-hidden bg-[#F8FAFC] text-[#0F172A]">
          <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center p-6 text-center">
            <div className="w-full rounded-2xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h2 className="mt-4 text-2xl font-bold text-slate-900">
                {allMasteredFinal
                  ? 'Tahniah! Semua Kumpulan Latih Tubi Selesai'
                  : 'Semua Kumpulan Latih Tubi Selesai'}
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                {allMasteredFinal ? (
                  <>
                    Kesemua {uniqueDrilledIds.size} huruf fokus telah menamatkan{' '}
                    <strong>{MAX_ATTEMPTS_PER_LETTER}× ujian</strong> setiap satu dan direkodkan sebagai{' '}
                    <strong>Menguasai Lancar (M)</strong>.
                  </>
                ) : (
                  <>
                    Kesemua {uniqueDrilledIds.size} huruf fokus telah diuji sebanyak{' '}
                    <strong>{MAX_ATTEMPTS_PER_LETTER} kali</strong>: {masteredFinal} Menguasai (M)
                    {notMasteredFinal > 0 ? `, ${notMasteredFinal} Tidak Menguasai (X)` : ''}
                    {ulangFinal > 0 ? `, ${ulangFinal} Ulang (U)` : ''}.
                  </>
                )}
              </p>

              <div className="mt-5 max-h-56 overflow-y-auto text-left rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                {renderTargetStatsList()}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleFinishDrill}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
                >
                  Simpan Rekod &amp; Kembali
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-hidden bg-[#F8FAFC] text-[#0F172A]">
        {/* Compact Status & Controls Bar */}
        <div className="shrink-0 border-b border-slate-200 bg-white/95 px-3 sm:px-6 py-2">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span
                className={`font-bold truncate ${
                  !isCardActive
                    ? 'text-slate-900'
                    : currentCard.role === 'target'
                      ? 'text-amber-700'
                      : 'text-teal-700'
                }`}
              >
                {!isCardActive
                  ? `Kumpulan ${activeBatchIndex + 1}/${sessionBatches.length} · Sedia`
                  : remediationActive
                    ? `Ulangan 5× (${currentCard.letter.name})`
                    : currentCard.role === 'target'
                      ? `Fokus Kumpulan ${activeBatchIndex + 1}/${sessionBatches.length}`
                      : isCurrentReinforcementMastered
                        ? `Dikuasai (${currentCard.reinforcementSlot || 1}/2)`
                        : `Selang-Seli (${currentCard.reinforcementSlot || 1}/2)`}
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-700 font-medium tabular-nums whitespace-nowrap">
                Pusingan #{currentCard.round}
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="hidden sm:inline text-slate-500 tabular-nums whitespace-nowrap">
                {totalRoundsCompleted} selesai
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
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
                onClick={() => setShowStatsModal(true)}
                className="inline-flex lg:hidden items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                title="Lihat prestasi huruf fokus"
              >
                <BarChart3 className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={handleFinishDrill}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>Tamat</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Fit-Screen Stage */}
        <div className="flex-1 min-h-0 mx-auto w-full max-w-6xl px-3 sm:px-6 py-3 sm:py-4 flex flex-col lg:grid lg:grid-cols-12 lg:gap-6">
          {/* Left Card Column */}
          <div className="flex-1 min-h-0 flex flex-col lg:col-span-7">
            {sessionNotice && (
              <div className="shrink-0 mb-2 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900">
                <div className="flex items-center gap-2 min-w-0">
                  <AlertCircle className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                  <span className="truncate">{sessionNotice}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSessionNotice(null)}
                  className="text-[11px] font-bold text-amber-800 hover:underline shrink-0"
                >
                  Tutup
                </button>
              </div>
            )}

            {remediationActive ? (
              <EchoRemediationView
                letter={currentCard.letter}
                baris={baris}
                muted={muted}
                phoneInvertCardMode={phoneInvertCardMode}
                onComplete={() => {
                  setRemediationActive(false);
                  handleGradeDrillCard(false);
                }}
              />
            ) : (
              <>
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
                    Bersedia Untuk Latih Tubi {barisMeta.label}
                  </h3>
                  <p className="mt-2 max-w-sm text-sm text-slate-600">
                    {activePoolInfo.usesFallbackAlifBaTa ? (
                      <>
                        Kumpulan {activeBatchIndex + 1} ({currentBatch.length} huruf fokus) disulam selang-seli dengan 2 bunyi daripada <strong>Alif, Ba dan Ta sahaja</strong> sebelum 1 bunyi fokus. Tekan butang <strong>Mula</strong> di bawah apabila murid sudah bersedia.
                      </>
                    ) : (
                      <>
                        Kumpulan {activeBatchIndex + 1} ({currentBatch.length} huruf fokus) tetap disulam selang-seli dengan 2 bunyi huruf yang telah dikuasai sebelum 1 bunyi fokus. Tekan butang <strong>Mula</strong> di bawah apabila murid sudah bersedia.
                      </>
                    )}
                  </p>
                </div>
              ) : (
                <>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${currentCard.letter.id}-${currentCard.round}`}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.14 }}
                      className={`flex-1 min-h-0 grid gap-3 sm:gap-5 items-stretch ${
                        showIllustrationNow ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                      } ${phoneInvertCardMode ? 'rotate-180' : ''}`}
                    >
                      <div
                        className={`flex flex-col items-center justify-center rounded-2xl border px-4 py-3 min-h-0 ${
                          currentCard.role === 'target'
                            ? 'border-amber-300 bg-amber-50/80'
                            : isCurrentReinforcementMastered
                              ? 'border-emerald-200 bg-emerald-50/50'
                              : 'border-teal-200 bg-teal-50/50'
                        }`}
                      >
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

                  {/* Compact Helper Row */}
                  <div className="shrink-0 mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => speakLetterSound(currentCard.letter, baris, { muted })}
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
                        onClick={() => {
                          setRemainingMs(DURATION_MS);
                          setIsPaused(false);
                          expiredNotifiedRef.current = false;
                          lastWholeSecondRef.current = 5;
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                      >
                        <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
                        <span>5s</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Bottom Progress Bar + Upright Menguasai / Tidak Menguasai Grading Button */}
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
              {renderDrillGradingButton()}
            </div>
              </>
            )}
          </div>

          {/* Desktop Right Live Drill Progress Panel */}
          <div className="hidden lg:flex lg:col-span-5 flex-col min-h-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="shrink-0 border-b border-slate-100 pb-2.5 mb-3">
              <h3 className="text-sm font-bold text-slate-900">
                Kemajuan Kumpulan Latih Tubi (Maksimum 5× Ujian)
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                2 bunyi dikuasai → 1 bunyi fokus. Setiap huruf hanya diuji 5 kali; keputusan ujian ke-5 menentukan rekod (M / X / U).
              </p>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto pr-1">
              {renderTargetStatsList()}
            </div>
          </div>
        </div>

        {/* Mobile / Mod Fon Stats Modal */}
        {showStatsModal && (
          <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-slate-900/50 p-3 sm:p-6">
            <div className="w-full max-w-lg rounded-2xl bg-white p-4 sm:p-5 shadow-xl max-h-[85dvh] flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Kemajuan Kumpulan Latih Tubi
                  </h3>
                  <p className="text-xs text-slate-500 tabular-nums">
                    Kumpulan {activeBatchIndex + 1}/{sessionBatches.length} · {totalRoundsCompleted} pusingan selesai
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowStatsModal(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Tutup
                </button>
              </div>
              <div className="overflow-y-auto">{renderTargetStatsList()}</div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Stage 2: Teacher Tick Selection View
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Peringkat 2 · Pemilihan Huruf Latih Tubi</span>
            <span aria-hidden="true">·</span>
            <span>{barisMeta.label}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {tickedIds.length} huruf dipilih ({setupBatches.length} kumpulan)
            </span>
          </div>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Tick Huruf Yang Akan Diuji Untuk Latih Tubi Murid
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onGoToRecords}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            Lihat Lembaran Rekod
          </button>

          <button
            type="button"
            onClick={startDrillSession}
            disabled={tickedIds.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 shadow-sm"
          >
            <Shuffle className="h-4 w-4" />
            Mula Latih Tubi Berselang-Seli ({tickedIds.length})
          </button>
        </div>
      </div>

      {/* Prompt if user hasn't run Stage 1 yet */}
      {untestedLetters.length === HIJAIYYAH_LETTERS.length && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
          <div className="text-sm text-amber-950">
            <strong>Belum ada rekod ujian pengesanan untuk Baris {barisMeta.label}.</strong> Anda digalakkan menjalankan Ujian 5 Saat (Ya&apos; → Alif) dahulu supaya sistem dapat mengenal pasti huruf yang belum dikuasai secara automatik — atau tick huruf di bawah secara manual.
          </div>
          <button
            type="button"
            onClick={onGoToAssessment}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0"
          >
            Jalankan Ujian (Ya&apos; → Alif)
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Selection Grid Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left: Weak / Focus Letters */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Huruf Untuk Latih Tubi (Tick Guru)
              </h3>
              <p className="text-xs text-slate-500">
                {weakLetters.length > 0
                  ? `${weakLetters.length} huruf dikesan tidak menguasai / ulang. Guru boleh tick atau buang tick mengikut fokus.`
                  : 'Pilih mana-mana huruf yang ingin difokuskan dalam pusingan latih tubi.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {weakLetters.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTickedIds(weakLetters.map((l) => l.id))}
                  className="text-xs font-semibold text-teal-700 hover:underline whitespace-nowrap"
                >
                  Tick Semua Tidak Menguasai &amp; Ulang
                </button>
              )}
              {tickedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTickedIds([])}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 whitespace-nowrap"
                >
                  Kosongkan
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {HIJAIYYAH_LETTERS.map((letter) => {
              const isTicked = tickedIds.includes(letter.id);
              const sym = records[letter.id];
              const isWeak = sym === 'X' || sym === 'U';
              const lEntry = letter[baris];

              return (
                <button
                  key={letter.id}
                  type="button"
                  onClick={() => toggleTick(letter.id)}
                  className={`flex items-center justify-between rounded-xl border p-3 text-left transition-all ${
                    isTicked
                      ? 'border-teal-600 bg-teal-50/80 ring-1 ring-teal-600'
                      : isWeak
                        ? 'border-red-200 bg-red-50/40 hover:bg-red-50'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-arabic text-2xl font-bold text-slate-900">
                      {lEntry.glyph}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {letter.name}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {sym === 'X'
                          ? 'Tidak Menguasai'
                          : sym === 'U'
                            ? 'Ulang (U)'
                            : sym === '/' || sym === 'M'
                              ? 'Dikuasai'
                              : lEntry.keyword}
                      </p>
                    </div>
                  </div>
                  {isTicked ? (
                    <CheckSquare className="h-4 w-4 text-teal-700 shrink-0" />
                  ) : (
                    <Square className="h-4 w-4 text-slate-300 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Batch Preview + Mastered Pool Summary & Interleaving Explanation */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900">
              Susunan Latih Tubi Berselang-Seli
            </h3>
            <div className="mt-3 space-y-3 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-100 text-xs font-bold text-emerald-800">
                  1
                </span>
                <p>
                  <strong className="text-slate-900">2 Bunyi Selang-Seli Sebelum 1 Fokus:</strong> Jika murid belum menguasai atau hanya menguasai kurang daripada 3 huruf, latih tubi disulam dengan <strong>Alif, Ba dan Ta sahaja</strong>. Apabila murid telah menguasai 3 huruf atau lebih ({masteredLetters.length} huruf dikuasai), semua huruf yang telah dikuasai disulam seperti biasa.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-amber-100 text-xs font-bold text-amber-800">
                  2
                </span>
                <p>
                  <strong className="text-slate-900">3 Huruf Awal Dahulu (Ujian 5× Sahaja):</strong> Latih tubi bermula dengan Kumpulan 1 (3 huruf fokus). Setiap bunyi huruf diuji <strong>5 kali sahaja</strong> tanpa perlu diulang semula walaupun terdapat kesilapan pada ujian awal.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-red-100 text-xs font-bold text-red-800">
                  3
                </span>
                <p>
                  <strong className="text-slate-900">Susunan Abjad Ke Kumpulan Seterusnya:</strong> Jika pada ujian ke-5 ada huruf yang tidak dikuasai (<strong>X</strong>) atau perlu diulang (<strong>U</strong>), huruf tersebut dimasukkan ke dalam kumpulan seterusnya mengikut susunan abjad (Alif → Ya&apos;).
                </p>
              </div>
            </div>

            {setupBatches.length > 0 && (
              <div className="mt-5 border-t border-slate-100 pt-4 space-y-2.5">
                <p className="text-xs font-semibold text-slate-700">
                  Agihan Kumpulan Latih Tubi ({setupBatches.length} kumpulan)
                </p>
                {setupBatches.map((batch, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2"
                  >
                    <span className="text-xs font-semibold text-slate-700">
                      Kumpulan {idx + 1} {idx === 0 ? '(Mula)' : ''}
                    </span>
                    <div className="flex items-center gap-1.5" dir="rtl">
                      {batch.map((l) => {
                        const isUlang = records[l.id] === 'U';
                        return (
                          <span
                            key={l.id}
                            title={isUlang ? `${l.name} · Ulang (U)` : l.name}
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-arabic text-lg font-bold text-slate-900 ${
                              isUlang
                                ? 'border-amber-400 bg-amber-100/80'
                                : 'border-amber-200 bg-amber-50'
                            }`}
                          >
                            <span>{l[baris].glyph}</span>
                            {isUlang && (
                              <span
                                dir="ltr"
                                className="font-sans text-[10px] font-bold text-amber-900"
                              >
                                U
                              </span>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold text-slate-700">
                Huruf Dalam Kolam Selang-Seli ({setupPoolInfo.pool.length})
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5" dir="rtl">
                {setupPoolInfo.pool.map((l) => {
                  const isMastered =
                    records[l.id] === '/' || records[l.id] === 'M';
                  return (
                    <span
                      key={l.id}
                      title={
                        isMastered
                          ? `${l.name} · Dikuasai`
                          : `${l.name} · Selang-seli huruf terawal`
                      }
                      className={`inline-flex items-center justify-center rounded-md border px-2.5 py-1 font-arabic text-lg font-bold ${
                        isMastered
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                          : 'border-teal-200 bg-teal-50 text-teal-900'
                      }`}
                    >
                      {l[baris].glyph}
                    </span>
                  );
                })}
              </div>
              {setupPoolInfo.usesFallbackAlifBaTa && (
                <p className="mt-2 text-xs text-teal-800">
                  {setupPoolInfo.genuineMastered.length === 0
                    ? 'Tiada huruf dikuasai lagi — latih tubi disulam selang-seli dengan huruf Alif, Ba dan Ta sahaja.'
                    : 'Murid menguasai kurang daripada 3 huruf — latih tubi disulam selang-seli dengan huruf Alif, Ba dan Ta sahaja.'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
