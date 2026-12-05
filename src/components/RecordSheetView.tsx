import React from 'react';
import { RotateCcw, Shuffle, ArrowRight } from 'lucide-react';
import {
  BARIS_INFO,
  BarisType,
  HIJAIYYAH_LETTERS,
  RecordSymbol,
} from '../data/alHejaData';

interface RecordSheetViewProps {
  studentName: string;
  onChangeStudentName: (name: string) => void;
  activeBaris: BarisType;
  allRecords: Record<BarisType, Record<string, RecordSymbol>>;
  onUpdateSymbol: (baris: BarisType, letterId: string, symbol: RecordSymbol) => void;
  onResetBaris: (baris: BarisType) => void;
  onStartDrill: (baris: BarisType) => void;
  onStartTest: (baris: BarisType) => void;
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
  studentName,
  onChangeStudentName,
  activeBaris,
  allRecords,
  onUpdateSymbol,
  onResetBaris,
  onStartDrill,
  onStartTest,
}) => {
  const leftColumn = HIJAIYYAH_LETTERS.slice(0, 14);
  const rightColumn = HIJAIYYAH_LETTERS.slice(14, 28);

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
