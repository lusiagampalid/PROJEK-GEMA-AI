import React, { useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import { KAMUS_POKET } from '../game/data';
import { KamusTerm } from '../game/types';
import { SpeakButton } from './SpeakButton';

interface KamusPoketModalProps {
  open: boolean;
  soundMuted?: boolean;
  onClose: () => void;
}

const CATEGORIES: Array<'Semua' | KamusTerm['category']> = [
  'Semua',
  'Perniagaan',
  'Dokumen & Cukai',
  'Simpanan & Harta',
  'Perlindungan',
];

export const KamusPoketModal: React.FC<KamusPoketModalProps> = ({
  open,
  soundMuted = false,
  onClose,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | KamusTerm['category']>('Semua');
  const [query, setQuery] = useState('');

  if (!open) return null;

  const filtered = KAMUS_POKET.filter((item) => {
    const matchesCat = selectedCategory === 'Semua' || item.category === selectedCategory;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      q === '' ||
      item.term.toLowerCase().includes(q) ||
      item.simpleMeaning.toLowerCase().includes(q) ||
      item.kampungExample.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/55 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kamus-poket-title"
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-[#FFFDF8] border-2 border-amber-300 shadow-2xl overflow-hidden animate-pop-in">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 bg-amber-50 border-b border-amber-200">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-amber-500 text-white shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="kamus-poket-title" className="text-xl sm:text-2xl font-extrabold text-stone-900">
                Kamus Poket Tokey Cilik
              </h2>
              <p className="text-sm text-stone-600">
                Nota ringkas istilah Wang Tahun 6 · Rujuk bila-bila masa
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Kamus Poket"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-300 text-stone-800 font-bold text-sm hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-emerald-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Tutup</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="px-5 py-3 bg-white border-b border-stone-200 flex flex-col md:flex-row md:items-center gap-3 justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-emerald-700 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64 shrink-0">
            <label htmlFor="kamus-search" className="sr-only">
              Cari istilah wang
            </label>
            <Search
              className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="kamus-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari istilah (cth: Invois)..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-900 bg-stone-50 focus:bg-white focus:outline-2 focus:outline-emerald-700"
            />
          </div>
        </div>

        {/* Terms Grid */}
        <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.length === 0 ? (
            <div className="col-span-full text-center py-10 text-stone-600 text-base">
              Tiada istilah ditemui untuk "{query}". Cuba padam carian atau pilih kategori Semua.
            </div>
          ) : (
            filtered.map((item) => (
              <article
                key={item.id}
                className="p-4 rounded-xl bg-white border border-stone-200 flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-3xl leading-none" aria-hidden="true">
                      {item.emoji}
                    </span>
                    <div>
                      <h3 className="text-lg font-extrabold text-stone-900">{item.term}</h3>
                      <span className="text-xs font-semibold text-stone-500">
                        {item.category}
                      </span>
                    </div>
                  </div>
                  <SpeakButton
                    text={`${item.term}. ${item.simpleMeaning} Contoh: ${item.kampungExample}`}
                    muted={soundMuted}
                    label="Dengar"
                  />
                </div>
                <p className="text-base text-stone-800 leading-relaxed">{item.simpleMeaning}</p>
                <p className="text-sm text-emerald-800 bg-emerald-50/70 rounded-lg px-3 py-2">
                  <strong className="font-bold">Contoh Kampung:</strong> {item.kampungExample}
                </p>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
