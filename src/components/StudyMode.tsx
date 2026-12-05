import React, { useEffect, useState } from 'react';
import { Volume2, ChevronLeft, ChevronRight, ArrowLeftRight, LayoutGrid, Square, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BARIS_INFO,
  BarisType,
  HIJAIYYAH_LETTERS,
  HijaiyyahLetter,
  RecordSymbol,
} from '../data/alHejaData';
import { KeywordIllustration } from './KeywordIllustration';
import { preloadLetterSound, speakLetterSound } from '../utils/audioEngine';

interface StudyModeProps {
  baris: BarisType;
  records: Record<string, RecordSymbol>;
  muted: boolean;
  onStartTest: () => void;
}

export const StudyMode: React.FC<StudyModeProps> = ({
  baris,
  records,
  muted,
  onStartTest,
}) => {
  const [viewMode, setViewMode] = useState<'card' | 'grid'>('card');
  const [reverseOrder, setReverseOrder] = useState<boolean>(false);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const orderedLetters = reverseOrder
    ? [...HIJAIYYAH_LETTERS].reverse()
    : HIJAIYYAH_LETTERS;

  const currentLetter: HijaiyyahLetter = orderedLetters[currentIndex] || orderedLetters[0];
  const entry = currentLetter[baris];
  const barisMeta = BARIS_INFO[baris];
  const record = records[currentLetter.id] || null;

  useEffect(() => {
    if (muted) return;
    preloadLetterSound(currentLetter.id, baris);
    const nextLetter = orderedLetters[(currentIndex + 1) % orderedLetters.length];
    if (nextLetter) {
      preloadLetterSound(nextLetter.id, baris);
    }
  }, [currentLetter.id, currentIndex, orderedLetters, baris, muted]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? orderedLetters.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === orderedLetters.length - 1 ? 0 : prev + 1));
  };

  const handleSelectFromGrid = (letterId: string) => {
    const idx = orderedLetters.findIndex((l) => l.id === letterId);
    if (idx !== -1) {
      setCurrentIndex(idx);
      setViewMode('card');
      const letter = orderedLetters[idx];
      speakLetterSound(letter, baris, { includeKeyword: true, muted });
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>{barisMeta.label}</span>
            <span aria-hidden="true">·</span>
            <span>{barisMeta.subtitle}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">28 Huruf Hija'iyyah</span>
          </div>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Kenal Huruf &amp; Petunjuk Gambar Al-Heja
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented View Toggle */}
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setViewMode('card')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'card'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Square className="h-3.5 w-3.5" />
              Kad Besar
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Jadual Gambar
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setReverseOrder((r) => !r);
              setCurrentIndex(0);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 text-slate-500" />
            {reverseOrder ? "Susunan: Ya' → Alif" : "Susunan: Alif → Ya'"}
          </button>

          <button
            type="button"
            onClick={onStartTest}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
          >
            Mula Ujian (Ya' → Alif)
          </button>
        </div>
      </div>

      {viewMode === 'card' ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Main Interactive Flashcard Stage (Left 7 cols) */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${currentLetter.id}-${baris}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm"
              >
                {/* Quiet unboxed top metadata */}
                <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <span className="font-semibold text-slate-900">Huruf {currentLetter.name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Kad {currentIndex + 1} / {orderedLetters.length}
                    </span>
                    {record && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            record === '/' || record === 'M'
                              ? 'font-medium text-emerald-700'
                              : 'font-medium text-red-700'
                          }
                        >
                          {record === 'M'
                            ? 'Menguasai Lancar'
                            : record === '/'
                              ? 'Dikuasai (/)'
                              : record === 'U'
                                ? 'Perlu Ulang (U)'
                                : 'Belum Dikuasai (X)'}
                        </span>
                      </>
                    )}
                  </div>
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    Bunyi: /{entry.phonetic}/
                  </span>
                </div>

                {/* Card Visual Body */}
                <div className="my-6 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                  {/* Arabic Letter Showcase */}
                  <div className="flex flex-col items-center justify-center rounded-xl bg-amber-50/70 border border-amber-200/70 py-8 px-4">
                    <button
                      type="button"
                      onClick={() => speakLetterSound(currentLetter, baris, { muted })}
                      className="group focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-xl px-6 py-2 transition-transform hover:scale-105 active:scale-95"
                      title="Klik untuk dengar bunyi huruf"
                    >
                      <span
                        dir="rtl"
                        className="font-arabic block text-8xl sm:text-9xl font-bold leading-none text-slate-900 select-none"
                      >
                        {entry.glyph}
                      </span>
                    </button>

                    <div
                      dir="rtl"
                      className="mt-5 font-arabic text-2xl sm:text-3xl font-bold tracking-wide text-slate-700"
                    >
                      {entry.forms}
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      Bentuk huruf bersambung
                    </p>
                  </div>

                  {/* Illustration + Syllable Cue */}
                  <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50 border border-slate-200/80 p-5">
                    <KeywordIllustration
                      keyword={entry.keyword}
                      className="w-44 h-44 sm:w-48 sm:h-48 rounded-2xl shadow-sm border border-slate-100"
                    />
                    <div className="mt-4 text-center">
                      <p className="text-xs text-slate-500">Petunjuk Suku Kata Pertama</p>
                      <p className="mt-1 font-display text-2xl font-extrabold tracking-wide text-slate-900">
                        <span className="text-red-600">{entry.syllablePrefix}</span>
                        <span className="text-slate-700">{entry.syllableRest}</span>
                      </p>
                      {entry.note && (
                        <p className="mt-1.5 text-xs text-amber-700 font-medium">
                          {entry.note}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Makhraj Tip */}
                <div className="rounded-lg bg-slate-50 px-4 py-3 text-xs sm:text-sm text-slate-600 flex items-start gap-2.5">
                  <BookOpen className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-800">Cara Sebutan:</strong> {currentLetter.makhrajNote}.
                  </span>
                </div>

                {/* Audio & Navigation Controls */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => speakLetterSound(currentLetter, baris, { muted })}
                      className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Volume2 className="h-4 w-4" />
                      Bunyi Huruf ({entry.phonetic})
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        speakLetterSound(currentLetter, baris, {
                          includeKeyword: true,
                          muted,
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Volume2 className="h-4 w-4 text-teal-700" />
                      Sebut &amp; Perkataan
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrev}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                      aria-label="Huruf sebelumnya"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Sebelum
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                      aria-label="Huruf seterusnya"
                    >
                      Seterusnya
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Quick Picker Deck (5 cols) */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">
                Pilih Huruf ({barisMeta.label})
              </h3>
              <span className="text-xs text-slate-500">
                Klik untuk dengar &amp; paparkan
              </span>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2" dir="rtl">
              {orderedLetters.map((letter, idx) => {
                const isActive = idx === currentIndex;
                const letterEntry = letter[baris];
                const sym = records[letter.id];
                return (
                  <button
                    key={letter.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      speakLetterSound(letter, baris, { muted });
                    }}
                    className={`relative flex flex-col items-center justify-center rounded-xl border py-2.5 px-1 transition-all ${
                      isActive
                        ? 'border-teal-600 bg-teal-50 text-teal-900 ring-1 ring-teal-600'
                        : sym === 'X' || sym === 'U'
                          ? 'border-red-200 bg-red-50/40 text-slate-900 hover:bg-red-50'
                          : sym === '/' || sym === 'M'
                            ? 'border-emerald-200 bg-emerald-50/40 text-slate-900 hover:bg-emerald-50'
                            : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span className="font-arabic text-2xl font-bold leading-tight">
                      {letterEntry.glyph}
                    </span>
                    <span dir="ltr" className="mt-0.5 text-[11px] font-medium text-slate-500 truncate max-w-full">
                      {letter.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* 7x4 Jadual Gambar View matching Modul Al-Heja PDF */
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <p className="text-sm text-slate-600">
              Jadual Gambar Modul Al-Heja (susunan kanan ke kiri). Klik mana-mana kad untuk mendengar sebutan dan petunjuk gambar.
            </p>
            <span className="text-xs font-medium text-slate-500">
              Baris {barisMeta.label} · 28 Kad
            </span>
          </div>

          <div
            dir="rtl"
            className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4"
          >
            {HIJAIYYAH_LETTERS.map((letter) => {
              const lEntry = letter[baris];
              return (
                <button
                  key={letter.id}
                  type="button"
                  onClick={() => handleSelectFromGrid(letter.id)}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left hover:border-teal-500 hover:shadow-sm transition-all"
                >
                  <div className="relative flex w-full items-center justify-center bg-slate-50 p-2.5">
                    <KeywordIllustration
                      keyword={lEntry.keyword}
                      className="w-full h-32 rounded-xl"
                    />
                    <span
                      dir="ltr"
                      className="absolute bottom-2 left-2 rounded bg-white/95 px-2 py-0.5 text-[11px] font-extrabold tracking-wide text-slate-900 shadow-xs"
                    >
                      <span className="text-red-600">{lEntry.syllablePrefix}</span>
                      {lEntry.syllableRest}
                    </span>
                  </div>
                  <div className="flex w-full items-center justify-between bg-amber-50/80 px-3 py-2.5 border-t border-amber-200/60">
                    <span className="font-arabic text-2xl font-bold text-slate-900">
                      {lEntry.glyph}
                    </span>
                    <span className="font-arabic text-sm font-semibold text-slate-700">
                      {lEntry.forms}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
