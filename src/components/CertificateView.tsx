import React from 'react';
import { Award, RotateCcw } from 'lucide-react';
import { MISSIONS } from '../game/data';
import { formatRM, getCompletedCount, getTokeyTitle } from '../game/rules';
import { GameState } from '../game/types';
import { SpeakButton } from './SpeakButton';

interface CertificateViewProps {
  gameState: GameState;
  onReplay: () => void;
  onBackToMap: () => void;
}

export const CertificateView: React.FC<CertificateViewProps> = ({
  gameState,
  onReplay,
  onBackToMap,
}) => {
  const completedCount = getCompletedCount(gameState.missions);
  const rankTitle = getTokeyTitle(gameState.scorePoints, completedCount);
  const cleanCount = Object.values(gameState.missions).filter((m) => m.firstTryClean).length;
  const congratsText = `Tahniah ${gameState.playerName}! Kamu telah menamatkan kesemua 6 cabaran dengan gelaran ${rankTitle} dan mengumpul ${formatRM(gameState.tabungRM)}!`;

  return (
    <section
      aria-label="Sijil Tokey Cilik"
      className="max-w-4xl mx-auto px-4 py-6 sm:py-10 animate-pop-in"
    >
      <div className="rounded-3xl bg-[#FFFDF7] border-4 border-amber-500 p-6 sm:p-10 shadow-xl text-center">
        <div className="border-2 border-dashed border-amber-300 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="text-2xl" aria-hidden="true">🌟</span>
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 border border-amber-300">
              <Award className="w-9 h-9" aria-hidden="true" />
            </div>
            <span className="text-2xl" aria-hidden="true">🌟</span>
          </div>

          <p className="text-sm font-bold text-emerald-800 tracking-wide">
            SIJIL PENGIKTIRAFAN KSSR MATEMATIK TAHUN 6
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 mt-2">
            Sijil Tokey Cilik Kampung
          </h1>
          <p className="text-base sm:text-lg text-stone-700 mt-3 max-w-2xl mx-auto">
            Dengan ini dianugerahkan kepada{' '}
            <strong className="text-emerald-800 font-extrabold">{gameState.playerName}</strong> atas
            kejayaan menamatkan kesemua 6 cabaran pengurusan wang di Tamu Kampung dengan gelaran{' '}
            <strong className="text-amber-800 font-extrabold">{rankTitle}</strong>.
          </p>
          <div className="mt-3 flex justify-center">
            <SpeakButton text={congratsText} muted={gameState.soundMuted} label="Dengar Tahniah" />
          </div>

          {/* Summary Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <div className="text-xs font-bold text-emerald-800">JUMLAH TABUNG USAHAWAN</div>
              <div className="text-3xl font-extrabold text-emerald-900 tabular-nums mt-1">
                {formatRM(gameState.tabungRM)}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
              <div className="text-xs font-bold text-amber-800">SKOR PENCAPAIAN</div>
              <div className="text-3xl font-extrabold text-amber-900 tabular-nums mt-1">
                {gameState.scorePoints} Mata
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-stone-100 border border-stone-200">
              <div className="text-xs font-bold text-stone-700">JAWAPAN TEPAT TERUS</div>
              <div className="text-3xl font-extrabold text-stone-900 tabular-nums mt-1">
                {cleanCount} / 6 Misi
              </div>
            </div>
          </div>

          {/* Earned Badges */}
          <div className="mt-8 text-left">
            <h2 className="text-lg font-extrabold text-stone-900 mb-3 text-center">
              Lencana Pencapaian Terkumpul
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {MISSIONS.map((m) => {
                const done = gameState.missions[m.id].completed;
                return (
                  <div
                    key={m.id}
                    className={`p-3.5 rounded-xl border flex items-center gap-3 ${
                      done
                        ? 'bg-white border-amber-300 text-stone-900'
                        : 'bg-stone-100 border-stone-200 text-stone-400'
                    }`}
                  >
                    <span className="text-3xl leading-none shrink-0" aria-hidden="true">
                      {m.badgeEmoji}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold leading-snug">{m.badgeName}</div>
                      <div className="text-xs text-stone-600 mt-0.5">
                        Misi {m.id} · {done ? 'Selesai' : 'Belum'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              data-start="true"
              onClick={onReplay}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-lg shadow-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>Main Semula</span>
            </button>
            <button
              type="button"
              onClick={onBackToMap}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-stone-300 hover:bg-stone-100 text-stone-800 font-bold text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Lihat Peta Kampung
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
