import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, ShieldCheck, Umbrella } from 'lucide-react';
import { ASSET_LIABILITY_ITEMS } from '../../game/data';
import {
  AssetLiabilityBucket,
  evaluateAssetLiabilityItem,
  evaluateProtectionChoice,
  evaluateSavingsRewardType,
  formatRM,
  simulateOneYearSavings,
} from '../../game/rules';

interface MissionCallbacks {
  onCorrectStep: (rewardRM: number, points: number, feedback: string) => void;
  onWrongStep: (feedback: string) => void;
  onFinishMission: (totalBonusRM: number, totalPoints: number, hadMistake: boolean) => void;
}

/* ============================================================================
   MISI 4: Gandakan Simpanan (Faedah & Dividen)
   ============================================================================ */
export const Misi4Simpanan: React.FC<
  MissionCallbacks & { onBoostSound: () => void }
> = ({ onCorrectStep, onWrongStep, onFinishMission, onBoostSound }) => {
  const [simulated, setSimulated] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [monthsPassed, setMonthsPassed] = useState(0);
  const [bankChoice, setBankChoice] = useState<'Faedah' | 'Dividen' | null>(null);
  const [koperasiChoice, setKoperasiChoice] = useState<'Faedah' | 'Dividen' | null>(null);
  const [solved, setSolved] = useState(false);
  const [hadMistake, setHadMistake] = useState(false);

  const sim = simulateOneYearSavings(100, 3, 100, 6);
  const progressRatio = monthsPassed / 12;
  const currentBankTotal = 100 + sim.bankInterest * progressRatio;
  const currentKoperasiTotal = 100 + sim.koperasiDividend * progressRatio;

  const handleSpeedUpYear = () => {
    if (animating || simulated) return;
    onBoostSound();
    setAnimating(true);
    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      setMonthsPassed(current);
      if (current >= 12) {
        window.clearInterval(timer);
        setAnimating(false);
        setSimulated(true);
      }
    }, 65);
  };

  const handleVerifyConcepts = () => {
    if (!bankChoice || !koperasiChoice) {
      onWrongStep('Sila pilih jenis ganjaran untuk Akaun Simpanan Bank dan Pelaburan Koperasi.');
      return;
    }
    const res = evaluateSavingsRewardType(bankChoice, koperasiChoice);
    if (res.correct) {
      onCorrectStep(res.rewardRM, res.points, res.message);
      setSolved(true);
    } else {
      setHadMistake(true);
      onWrongStep(res.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-extrabold text-stone-900">
            Simulasi Simpanan & Pelaburan (Modal RM 100 di Setiap Tempat)
          </h3>
          <p className="text-base text-stone-700">
            Klik butang lajukan masa untuk lihat bagaimana wang kamu bertambah selepas 1 tahun!
          </p>
        </div>

        <button
          type="button"
          onClick={handleSpeedUpYear}
          disabled={animating || simulated}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:bg-stone-300 text-stone-950 font-extrabold text-base whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default shadow-sm"
        >
          <Clock className="w-5 h-5" aria-hidden="true" />
          <span>
            {simulated
              ? '1 Tahun Telah Berlalu'
              : animating
              ? `Bulan ke-${monthsPassed}/12...`
              : 'Lajukan Masa 1 Tahun'}
          </span>
        </button>
      </div>

      {/* Month Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-bold text-stone-600">
          <span>Tempoh Simpanan: {monthsPassed} / 12 Bulan</span>
          <span>{simulated ? 'Genap 1 Tahun!' : 'Tekan butang untuk mulakan simulasi'}</span>
        </div>
        <div className="h-3 rounded-full bg-stone-200 overflow-hidden">
          <div
            className="h-full bg-emerald-600 transition-transform duration-150 origin-left"
            style={{ transform: `scaleX(${Math.max(0.03, progressRatio)})` }}
          />
        </div>
      </div>

      {/* Two Accounts Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-stone-200 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-3xl" aria-hidden="true">🏦</span>
            <span className="text-sm font-bold text-sky-800">Kadar 3% Setahun</span>
          </div>
          <div>
            <h4 className="text-xl font-extrabold text-stone-900">Akaun Simpanan Bank</h4>
            <p className="text-sm text-stone-600">Duit disimpan selamat dalam akaun simpanan biasa.</p>
          </div>
          <div className="p-4 rounded-xl bg-sky-50 border border-sky-200">
            <div className="text-xs font-bold text-sky-900">Baki Semasa</div>
            <div className="text-3xl font-extrabold text-sky-950 tabular-nums mt-0.5">
              {formatRM(currentBankTotal)}
            </div>
            <div className="text-sm font-bold text-emerald-700 tabular-nums mt-1">
              Tambahan: +{formatRM(currentBankTotal - 100)}
            </div>
          </div>

          {simulated && !solved && (
            <div className="space-y-2 pt-2 border-t border-stone-100">
              <p className="text-sm font-extrabold text-stone-800">
                Apakah nama ganjaran tambahan RM 3.00 daripada bank ini?
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(['Faedah', 'Dividen'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setBankChoice(opt)}
                    className={`py-2.5 px-3 rounded-xl font-extrabold text-base border cursor-pointer ${
                      bankChoice === opt
                        ? 'bg-emerald-700 text-white border-emerald-800'
                        : 'bg-stone-50 text-stone-800 border-stone-300 hover:bg-stone-100'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-white border border-stone-200 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-3xl" aria-hidden="true">🌾</span>
            <span className="text-sm font-bold text-emerald-800">Kadar 6% Setahun</span>
          </div>
          <div>
            <h4 className="text-xl font-extrabold text-stone-900">
              Pelaburan Koperasi / Amanah Saham
            </h4>
            <p className="text-sm text-stone-600">
              Perkongsian keuntungan perniagaan koperasi atau Amanah Saham Bumiputera (ASB).
            </p>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
            <div className="text-xs font-bold text-emerald-900">Baki Semasa</div>
            <div className="text-3xl font-extrabold text-emerald-950 tabular-nums mt-0.5">
              {formatRM(currentKoperasiTotal)}
            </div>
            <div className="text-sm font-bold text-emerald-700 tabular-nums mt-1">
              Tambahan: +{formatRM(currentKoperasiTotal - 100)}
            </div>
          </div>

          {simulated && !solved && (
            <div className="space-y-2 pt-2 border-t border-stone-100">
              <p className="text-sm font-extrabold text-stone-800">
                Apakah nama perkongsian untung RM 6.00 daripada koperasi/saham ini?
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(['Faedah', 'Dividen'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setKoperasiChoice(opt)}
                    className={`py-2.5 px-3 rounded-xl font-extrabold text-base border cursor-pointer ${
                      koperasiChoice === opt
                        ? 'bg-emerald-700 text-white border-emerald-800'
                        : 'bg-stone-50 text-stone-800 border-stone-300 hover:bg-stone-100'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {simulated && !solved && (
        <button
          type="button"
          onClick={handleVerifyConcepts}
          className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-base cursor-pointer"
        >
          Semak Jawapan Faedah & Dividen
        </button>
      )}

      {solved && (
        <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-4 animate-pop-in">
          <h3 className="text-2xl font-extrabold text-emerald-900">
            Simpanan & Pelaburan Berganda!
          </h3>
          <p className="text-base text-stone-700">
            Bank memberi <strong>Faedah</strong> kepada penyimpan, manakala Koperasi/ASB mengagihkan <strong>Dividen</strong> kepada pelabur!
          </p>
          <button
            type="button"
            onClick={() => onFinishMission(25, 180, hadMistake)}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-base cursor-pointer"
          >
            <span>Kembali ke Peta Kampung</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   MISI 5: Kemas Harta Keluarga (Aset & Liabiliti)
   ============================================================================ */
export const Misi5HartaKeluarga: React.FC<MissionCallbacks> = ({
  onCorrectStep,
  onWrongStep,
  onFinishMission,
}) => {
  const [sortedIds, setSortedIds] = useState<Record<string, AssetLiabilityBucket>>({});
  const [selectedId, setSelectedId] = useState<string>(ASSET_LIABILITY_ITEMS[0].id);
  const [hadMistake, setHadMistake] = useState(false);

  const unsortedItems = ASSET_LIABILITY_ITEMS.filter((item) => !sortedIds[item.id]);
  const asetItems = ASSET_LIABILITY_ITEMS.filter((item) => sortedIds[item.id] === 'Aset');
  const liabilitiItems = ASSET_LIABILITY_ITEMS.filter((item) => sortedIds[item.id] === 'Liabiliti');
  const allSorted = unsortedItems.length === 0;

  const activeItem =
    unsortedItems.find((i) => i.id === selectedId) || unsortedItems[0] || null;

  const handleSortToBucket = (bucket: AssetLiabilityBucket) => {
    if (!activeItem) return;
    const res = evaluateAssetLiabilityItem(activeItem.bucket, bucket, activeItem.name);
    if (res.correct) {
      const nextSorted = { ...sortedIds, [activeItem.id]: bucket };
      setSortedIds(nextSorted);
      const nextRemaining = ASSET_LIABILITY_ITEMS.filter((i) => !nextSorted[i.id]);
      if (nextRemaining[0]) {
        setSelectedId(nextRemaining[0].id);
      }
      onCorrectStep(res.rewardRM, res.points, res.message);
    } else {
      setHadMistake(true);
      onWrongStep(res.message);
    }
  };

  if (allSorted) {
    return (
      <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-4 animate-pop-in">
        <div className="text-5xl" aria-hidden="true">🏡🗝️</div>
        <h3 className="text-2xl font-extrabold text-emerald-900">
          Kemas! Semua 6 Item Keluarga Telah Diasingkan
        </h3>
        <p className="text-base text-stone-700 max-w-xl mx-auto">
          Kamu sudah cekap membezakan Aset (harta milik sendiri) dan Liabiliti (hutang yang wajib dibayar).
        </p>
        <button
          type="button"
          onClick={() => onFinishMission(30, 240, hadMistake)}
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-base cursor-pointer"
        >
          <span>Kembali ke Peta Kampung</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
        <p className="text-base text-stone-800 font-semibold">
          Pilih satu kad item di bawah, kemudian klik bakul <strong>ASET</strong> atau{' '}
          <strong>LIABILITI</strong> untuk mengasingkannya ({Object.keys(sortedIds).length}/6 selesai).
        </p>
      </div>

      {/* Item Queue */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {unsortedItems.map((item) => {
          const isSelected = activeItem?.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`p-5 rounded-2xl border-2 text-left transition-all cursor-pointer min-h-[104px] ${
                isSelected
                  ? 'bg-amber-50 border-amber-500 shadow-md scale-[1.01]'
                  : 'bg-white border-stone-200 hover:border-amber-300'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <span className="text-4xl leading-none shrink-0" aria-hidden="true">
                  {item.emoji}
                </span>
                <div>
                  <div className="text-lg font-extrabold text-stone-900 leading-snug">
                    {item.name}
                  </div>
                  <div className="text-sm text-stone-600 mt-0.5">{item.detail}</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Item Prompt + Two Large Touch Baskets */}
      {activeItem && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => handleSortToBucket('Aset')}
            className="p-6 sm:p-7 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-600 text-left space-y-3 transition-colors cursor-pointer shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-2xl font-extrabold text-emerald-950">
                🧺 Bakul ASET
              </span>
              <span className="text-sm font-extrabold text-emerald-800 tabular-nums">
                {asetItems.length} item
              </span>
            </div>
            <p className="text-base font-bold text-emerald-900">
              Harta milik sendiri (tiada hutang) · Klik untuk masukkan "{activeItem.name}"
            </p>
            {asetItems.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {asetItems.map((i) => (
                  <span
                    key={i.id}
                    className="text-sm font-bold bg-white px-3 py-1.5 rounded-xl border border-emerald-300 text-stone-900"
                  >
                    {i.emoji} {i.name}
                  </span>
                ))}
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleSortToBucket('Liabiliti')}
            className="p-6 sm:p-7 rounded-2xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-500 text-left space-y-3 transition-colors cursor-pointer shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-2xl font-extrabold text-rose-950">
                🧺 Bakul LIABILITI
              </span>
              <span className="text-sm font-extrabold text-rose-800 tabular-nums">
                {liabilitiItems.length} item
              </span>
            </div>
            <p className="text-base font-bold text-rose-900">
              Hutang atau bayaran ansuran · Klik untuk masukkan "{activeItem.name}"
            </p>
            {liabilitiItems.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {liabilitiItems.map((i) => (
                  <span
                    key={i.id}
                    className="text-sm font-bold bg-white px-3 py-1.5 rounded-xl border border-rose-300 text-stone-900"
                  >
                    {i.emoji} {i.name}
                  </span>
                ))}
              </div>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   MISI 6: Lindungi Keluarga (Insurans & Takaful)
   ============================================================================ */
export const Misi6Perlindungan: React.FC<MissionCallbacks> = ({
  onCorrectStep,
  onWrongStep,
  onFinishMission,
}) => {
  const [stage, setStage] = useState<'decision' | 'concept' | 'done'>('decision');
  const [hadMistake, setHadMistake] = useState(false);

  const handleDecision = (choice: 'unprotected' | 'protected') => {
    const res = evaluateProtectionChoice('decision', choice);
    if (res.correct) {
      onCorrectStep(res.rewardRM, res.points, res.message);
      setStage('concept');
    } else {
      setHadMistake(true);
      onWrongStep(res.message);
    }
  };

  const handleConcept = (choice: string) => {
    const res = evaluateProtectionChoice('concept', choice);
    if (res.correct) {
      onCorrectStep(res.rewardRM, res.points, res.message);
      setStage('done');
    } else {
      setHadMistake(true);
      onWrongStep(res.message);
    }
  };

  return (
    <div className="space-y-6">
      {stage === 'decision' && (
        <div className="space-y-5">
          <div className="p-5 rounded-2xl bg-sky-50 border border-sky-200 flex items-start gap-4">
            <Umbrella className="w-10 h-10 text-sky-700 shrink-0 mt-1" aria-hidden="true" />
            <div>
              <h3 className="text-xl font-extrabold text-stone-900">
                Situasi 1: Musim Tengkujuh & Banjir Melanda Kampung!
              </h3>
              <p className="text-base text-stone-700 mt-1 leading-relaxed">
                Air sungai naik menyebabkan kanopi gerai Tamu rosak dan motosikal keluarga perlu dibaiki
                dengan kos keseluruhan <strong className="tabular-nums text-rose-700">RM 450.00</strong>.
                Pilih tindakan kewangan yang paling melindungi keluarga!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleDecision('unprotected')}
              className="p-5 rounded-2xl bg-white border-2 border-stone-300 hover:border-rose-400 text-left space-y-2 cursor-pointer"
            >
              <div className="text-3xl" aria-hidden="true">😰</div>
              <div className="text-lg font-extrabold text-stone-900">
                Pilihan A: Tidak Ambil Apa-Apa Perlindungan
              </div>
              <p className="text-base text-stone-700">
                Apabila banjir berlaku, keluarga terpaksa keluarkan semua wang simpanan sebanyak{' '}
                <strong className="tabular-nums">RM 450.00</strong> sekaligus untuk membaiki gerai dan motosikal.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleDecision('protected')}
              className="p-5 rounded-2xl bg-white border-2 border-stone-300 hover:border-emerald-600 text-left space-y-2 cursor-pointer"
            >
              <div className="text-3xl" aria-hidden="true">🛡️</div>
              <div className="text-lg font-extrabold text-stone-900">
                Pilihan B: Menyertai Pelan Perlindungan Awal (Caruman RM 25)
              </div>
              <p className="text-base text-stone-700">
                Dengan sumbangan kecil <strong className="tabular-nums">RM 25.00</strong>, pihak perlindungan
                membantu menanggung kos baik pulih <strong className="tabular-nums">RM 450.00</strong> supaya
                tabung keluarga selamat.
              </p>
            </button>
          </div>
        </div>
      )}

      {stage === 'concept' && (
        <div className="space-y-5 animate-pop-in">
          <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-4">
            <ShieldCheck className="w-10 h-10 text-amber-700 shrink-0 mt-1" aria-hidden="true" />
            <div>
              <h3 className="text-xl font-extrabold text-stone-900">
                Situasi 2: Bezakan Insurans & Takaful
              </h3>
              <p className="text-base text-stone-700 mt-1">
                Keluarga di kampung mahu memilih skim perlindungan yang <strong>patuh syariah</strong> dan
                berasaskan konsep <strong>saling membantu melalui sumbangan bersama</strong>. Manakah
                padanan yang tepat?
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleConcept('insurans_syariah')}
              className="p-5 rounded-2xl bg-white border-2 border-stone-300 hover:border-emerald-700 text-left space-y-2 cursor-pointer"
            >
              <div className="text-lg font-extrabold text-stone-900">
                Insurans adalah patuh syariah dengan konsep sumbangan bersama
              </div>
              <p className="text-sm text-stone-600">
                Manakala Takaful adalah skim konvensional berasaskan kontrak syarikat.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleConcept('takaful_syariah')}
              className="p-5 rounded-2xl bg-white border-2 border-stone-300 hover:border-emerald-700 text-left space-y-2 cursor-pointer"
            >
              <div className="text-lg font-extrabold text-stone-900">
                Takaful adalah patuh syariah dengan konsep saling membantu
              </div>
              <p className="text-sm text-stone-600">
                Manakala Insurans adalah perlindungan konvensional yang membayar ganti rugi mengikut polisi.
              </p>
            </button>
          </div>
        </div>
      )}

      {stage === 'done' && (
        <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-4 animate-pop-in">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-700 text-white">
            <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
          </div>
          <h3 className="text-2xl font-extrabold text-emerald-900">
            Misi Terakhir Selesai! Keluarga Kini Dilindungi
          </h3>
          <p className="text-base text-stone-700 max-w-xl mx-auto">
            Hebat! Kamu telah menamatkan kesemua 6 cabaran kewangan Tokey Cilik. Mari lihat Sijil Tokey Cilik kamu!
          </p>
          <button
            type="button"
            onClick={() => onFinishMission(40, 220, hadMistake)}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-extrabold text-base cursor-pointer"
          >
            <span>Lihat Sijil Tokey Cilik</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};
