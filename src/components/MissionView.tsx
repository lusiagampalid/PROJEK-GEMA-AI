import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, HelpCircle } from 'lucide-react';
import { MISSIONS } from '../game/data';
import { MissionId } from '../game/types';
import { MascotGuide } from './MascotGuide';
import { SpeakButton } from './SpeakButton';
import { Misi1Tamu, Misi2KedaiPekan, Misi3DetektifDokumen } from './missions/Misi1To3';
import { Misi4Simpanan, Misi5HartaKeluarga, Misi6Perlindungan } from './missions/Misi4To6';

interface MissionViewProps {
  missionId: MissionId;
  alreadyCompleted: boolean;
  soundMuted: boolean;
  onBackToMap: () => void;
  onRewardStep: (missionId: MissionId, rewardRM: number, points: number) => void;
  onCompleteMission: (missionId: MissionId, totalRM: number, hadMistake: boolean) => void;
  onPlayChime: () => void;
  onPlayNudge: () => void;
  onPlayBoost: () => void;
}

const MASCOT_TIPS: Record<MissionId, string> = {
  1: 'Lihat mana duit keluar untuk beli bahan (Harga Kos) dan mana duit masuk dari jualan (Harga Jual). Jika duit masuk lebih banyak, itu Untung!',
  2: 'Ingat beza mudah: Diskaun potong di tanda harga, Rebat pulangkan wang selepas bayar, dan Baucar ialah kupon hadiah.',
  3: 'Periksa cap status pada setiap kertas! Invois belum dibayar, Bil datang setiap bulan, Resit diberi selepas bayar, dan Cukai Perkhidmatan 6% di restoran.',
  4: 'Tekan butang lajukan masa 1 tahun dahulu! Selepas itu bezakan: Bank beri Faedah, manakala Koperasi dan Amanah Saham beri Dividen.',
  5: 'Ketik satu barang keluarga di atas, kemudian masukkan ke Bakul ASET (harta sendiri) atau Bakul LIABILITI (hutang perlu dibayar).',
  6: 'Pilih pelan perlindungan awal supaya tabung keluarga selamat ketika banjir, dan bezakan Takaful yang patuh syariah.',
};

export const MissionView: React.FC<MissionViewProps> = ({
  missionId,
  alreadyCompleted,
  soundMuted,
  onBackToMap,
  onRewardStep,
  onCompleteMission,
  onPlayChime,
  onPlayNudge,
  onPlayBoost,
}) => {
  const mission = MISSIONS.find((m) => m.id === missionId)!;
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'hint';
    text: string;
    rewardRM?: number;
  } | null>(null);

  const handleCorrectStep = (rewardRM: number, points: number, message: string) => {
    onPlayChime();
    onRewardStep(missionId, rewardRM, points);
    setFeedback({
      type: 'success',
      text: message,
      rewardRM: alreadyCompleted ? 0 : rewardRM,
    });
  };

  const handleWrongStep = (message: string) => {
    onPlayNudge();
    setFeedback({
      type: 'hint',
      text: message,
    });
  };

  const handleFinishMission = (
    totalBonusRM: number,
    _totalPoints: number,
    hadMistake: boolean
  ) => {
    onCompleteMission(missionId, totalBonusRM, hadMistake);
  };

  return (
    <section
      aria-label={`Misi ${mission.id}: ${mission.title}`}
      className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8"
    >
      {/* Mission Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <button
          type="button"
          onClick={onBackToMap}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-300 hover:bg-stone-100 text-stone-800 font-bold text-sm cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Peta</span>
        </button>

        <span className="text-sm font-bold text-stone-600">
          Misi {mission.id} daripada 6 · {mission.locationName}
        </span>
      </div>

      {/* Mission Card Stage */}
      <div className="rounded-3xl bg-white border border-stone-200 shadow-sm p-5 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-stone-100 pb-5">
          <div className="flex items-start gap-4">
            <span className="text-5xl leading-none shrink-0" aria-hidden="true">
              {mission.emoji}
            </span>
            <div>
              <div className="text-xs font-bold text-emerald-800">{mission.topicTag}</div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-0.5">
                Misi {mission.id}: {mission.title}
              </h1>
              <p className="text-base text-stone-700 mt-1">{mission.subtitle}</p>
            </div>
          </div>
          <SpeakButton
            text={`Misi ${mission.id}: ${mission.title}. ${mission.subtitle}`}
            muted={soundMuted}
            label="Dengar Soalan"
          />
        </div>

        {/* Mascot Mentor Guidance */}
        <MascotGuide
          character={missionId <= 3 ? 'pakcik' : 'kakak'}
          speakerName={missionId <= 3 ? 'Pakcik Tamu' : 'Kakak Koperasi'}
          message={MASCOT_TIPS[missionId]}
          muted={soundMuted}
        />

        {/* Friendly Live Feedback Banner */}
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={`p-4 rounded-2xl border flex items-start gap-3 animate-pop-in ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <HelpCircle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div className="flex-1 text-base font-semibold leading-relaxed">
              <span>{feedback.text}</span>
              {feedback.type === 'success' && feedback.rewardRM && feedback.rewardRM > 0 ? (
                <span className="ml-2 font-extrabold text-emerald-800 tabular-nums">
                  (+RM {feedback.rewardRM} ke Tabung!)
                </span>
              ) : null}
            </div>
            <SpeakButton text={feedback.text} muted={soundMuted} label="Dengar" />
          </div>
        )}

        {/* Active Mission Interactive Body */}
        {missionId === 1 && (
          <Misi1Tamu
            onCorrectStep={handleCorrectStep}
            onWrongStep={handleWrongStep}
            onFinishMission={handleFinishMission}
          />
        )}
        {missionId === 2 && (
          <Misi2KedaiPekan
            onCorrectStep={handleCorrectStep}
            onWrongStep={handleWrongStep}
            onFinishMission={handleFinishMission}
          />
        )}
        {missionId === 3 && (
          <Misi3DetektifDokumen
            onCorrectStep={handleCorrectStep}
            onWrongStep={handleWrongStep}
            onFinishMission={handleFinishMission}
          />
        )}
        {missionId === 4 && (
          <Misi4Simpanan
            onCorrectStep={handleCorrectStep}
            onWrongStep={handleWrongStep}
            onFinishMission={handleFinishMission}
            onBoostSound={onPlayBoost}
          />
        )}
        {missionId === 5 && (
          <Misi5HartaKeluarga
            onCorrectStep={handleCorrectStep}
            onWrongStep={handleWrongStep}
            onFinishMission={handleFinishMission}
          />
        )}
        {missionId === 6 && (
          <Misi6Perlindungan
            onCorrectStep={handleCorrectStep}
            onWrongStep={handleWrongStep}
            onFinishMission={handleFinishMission}
          />
        )}
      </div>
    </section>
  );
};
