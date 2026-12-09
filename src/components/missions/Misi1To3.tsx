import React, { useState } from 'react';
import { CheckCircle2, CloudRain, Sun, ArrowRight } from 'lucide-react';
import { DOCUMENT_CARDS, SHOP_CARDS } from '../../game/data';
import {
  DocType,
  ShopTerm,
  evaluateDocumentCard,
  evaluateShopCard,
  evaluateTamuScenario,
  formatRM,
} from '../../game/rules';

interface MissionCallbacks {
  onCorrectStep: (rewardRM: number, points: number, feedback: string) => void;
  onWrongStep: (feedback: string) => void;
  onFinishMission: (totalBonusRM: number, totalPoints: number, hadMistake: boolean) => void;
}

/* ============================================================================
   MISI 1: Gerai di Tamu (Harga Kos, Harga Jual, Untung & Rugi)
   ============================================================================ */
export const Misi1Tamu: React.FC<MissionCallbacks> = ({
  onCorrectStep,
  onWrongStep,
  onFinishMission,
}) => {
  const [step, setStep] = useState<'sunny_tags' | 'sunny_calc' | 'rainy_calc' | 'done'>('sunny_tags');
  const [costTagged, setCostTagged] = useState<'kos' | 'jual' | null>(null);
  const [sellTagged, setSellTagged] = useState<'kos' | 'jual' | null>(null);
  const [outcomeChoice, setOutcomeChoice] = useState<'untung' | 'rugi' | null>(null);
  const [amountChoice, setAmountChoice] = useState<number | null>(null);
  const [hadMistake, setHadMistake] = useState(false);

  const handleCheckTags = () => {
    if (costTagged === 'kos' && sellTagged === 'jual') {
      onCorrectStep(
        0,
        40,
        'Betul! RM 25 (beli pisang, tepung & minyak) ialah Harga Kos, manakala RM 40 (hasil jualan) ialah Harga Jual.'
      );
      setStep('sunny_calc');
    } else {
      setHadMistake(true);
      onWrongStep(
        'Cuba semak semula! Wang yang kita keluarkan untuk membeli bahan mentah ialah Harga Kos. Wang yang pelanggan bayar kepada kita ialah Harga Jual.'
      );
    }
  };

  const handleCheckSunny = () => {
    if (!outcomeChoice || amountChoice === null) {
      onWrongStep('Pilih Untung atau Rugi dan pilih jumlah RM terlebih dahulu.');
      return;
    }
    const res = evaluateTamuScenario('sunny', outcomeChoice, amountChoice);
    if (res.correct) {
      onCorrectStep(res.rewardRM, res.points, res.message);
      setOutcomeChoice(null);
      setAmountChoice(null);
      setStep('rainy_calc');
    } else {
      setHadMistake(true);
      onWrongStep(res.message);
    }
  };

  const handleCheckRainy = () => {
    if (!outcomeChoice || amountChoice === null) {
      onWrongStep('Pilih Untung atau Rugi dan pilih jumlah RM terlebih dahulu.');
      return;
    }
    const res = evaluateTamuScenario('rainy', outcomeChoice, amountChoice);
    if (res.correct) {
      onCorrectStep(res.rewardRM, res.points, res.message);
      setStep('done');
    } else {
      setHadMistake(true);
      onWrongStep(res.message);
    }
  };

  return (
    <div className="space-y-6">
      {step === 'sunny_tags' && (
        <div className="space-y-5">
          <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4">
            <Sun className="w-9 h-9 text-amber-600 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="text-xl font-extrabold text-stone-900">
                Pagi Hari Cerah: Gerai Pisang Goreng Panas!
              </h3>
              <p className="text-base text-stone-700">
                Langkah 1: Kenal pasti kad mana satu <strong>Harga Kos</strong> dan mana satu{' '}
                <strong>Harga Jual</strong>.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-stone-200 space-y-3">
              <div className="text-3xl" aria-hidden="true">🍌🥣🛢️</div>
              <div className="text-lg font-extrabold text-stone-900">
                Beli Bahan Mentah di Kedai Pembekal
              </div>
              <div className="text-3xl font-extrabold text-amber-700 tabular-nums">RM 25.00</div>
              <p className="text-sm text-stone-600">
                Modal untuk membeli pisang tanduk, tepung dan minyak masak sebelum berniaga.
              </p>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCostTagged('kos')}
                  className={`flex-1 py-2.5 px-3 rounded-xl font-bold text-sm border cursor-pointer ${
                    costTagged === 'kos'
                      ? 'bg-emerald-700 text-white border-emerald-800'
                      : 'bg-stone-50 text-stone-800 border-stone-300 hover:bg-stone-100'
                  }`}
                >
                  Ini Harga Kos
                </button>
                <button
                  type="button"
                  onClick={() => setCostTagged('jual')}
                  className={`flex-1 py-2.5 px-3 rounded-xl font-bold text-sm border cursor-pointer ${
                    costTagged === 'jual'
                      ? 'bg-emerald-700 text-white border-emerald-800'
                      : 'bg-stone-50 text-stone-800 border-stone-300 hover:bg-stone-100'
                  }`}
                >
                  Ini Harga Jual
                </button>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-stone-200 space-y-3">
              <div className="text-3xl" aria-hidden="true">🧺💵</div>
              <div className="text-lg font-extrabold text-stone-900">
                Jumlah Duit Pelanggan Bayar di Gerai
              </div>
              <div className="text-3xl font-extrabold text-emerald-700 tabular-nums">RM 40.00</div>
              <p className="text-sm text-stone-600">
                Semua 20 bungkus pisang goreng laris dibeli orang kampung pada harga RM 2 sebungkus.
              </p>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSellTagged('kos')}
                  className={`flex-1 py-2.5 px-3 rounded-xl font-bold text-sm border cursor-pointer ${
                    sellTagged === 'kos'
                      ? 'bg-emerald-700 text-white border-emerald-800'
                      : 'bg-stone-50 text-stone-800 border-stone-300 hover:bg-stone-100'
                  }`}
                >
                  Ini Harga Kos
                </button>
                <button
                  type="button"
                  onClick={() => setSellTagged('jual')}
                  className={`flex-1 py-2.5 px-3 rounded-xl font-bold text-sm border cursor-pointer ${
                    sellTagged === 'jual'
                      ? 'bg-emerald-700 text-white border-emerald-800'
                      : 'bg-stone-50 text-stone-800 border-stone-300 hover:bg-stone-100'
                  }`}
                >
                  Ini Harga Jual
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckTags}
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-base cursor-pointer"
          >
            Semak Padanan Harga
          </button>
        </div>
      )}

      {step === 'sunny_calc' && (
        <div className="space-y-5 animate-pop-in">
          <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200">
            <h3 className="text-xl font-extrabold text-stone-900">
              Langkah 2: Untung atau Rugi Hari Cerah?
            </h3>
            <p className="text-base text-stone-700 mt-1">
              Harga Kos = <strong className="tabular-nums">RM 25.00</strong> · Harga Jual ={' '}
              <strong className="tabular-nums">RM 40.00</strong>
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-base font-extrabold text-stone-900 mb-2">
                1. Adakah jualan pisang goreng ini membawa Untung atau Rugi?
              </p>
              <div className="grid grid-cols-2 gap-3 max-w-md">
                {(['untung', 'rugi'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setOutcomeChoice(opt)}
                    className={`py-3.5 px-4 rounded-xl font-extrabold text-base border cursor-pointer ${
                      outcomeChoice === opt
                        ? 'bg-emerald-700 text-white border-emerald-800'
                        : 'bg-white text-stone-800 border-stone-300 hover:bg-stone-50'
                    }`}
                  >
                    {opt === 'untung' ? '📈 Untung' : '📉 Rugi'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-base font-extrabold text-stone-900 mb-2">
                2. Berapakah jumlah beza wangnya?
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[10, 15, 25, 65].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmountChoice(val)}
                    className={`py-3.5 px-4 rounded-xl font-extrabold text-lg tabular-nums border cursor-pointer ${
                      amountChoice === val
                        ? 'bg-emerald-700 text-white border-emerald-800'
                        : 'bg-white text-stone-900 border-stone-300 hover:bg-stone-50'
                    }`}
                  >
                    RM {val}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckSunny}
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-base cursor-pointer"
          >
            Sahkan Kiraan Hari Cerah
          </button>
        </div>
      )}

      {step === 'rainy_calc' && (
        <div className="space-y-5 animate-pop-in">
          <div className="flex items-center gap-3 p-5 rounded-2xl bg-sky-50 border border-sky-200">
            <CloudRain className="w-10 h-10 text-sky-700 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="text-xl font-extrabold text-stone-900">
                Langkah 3: Hujan Lebat di Tamu! (Gerai Sayur & Kuih)
              </h3>
              <p className="text-base text-stone-700 mt-1">
                Modal sayur & kuih (<strong>Harga Kos</strong>) ialah{' '}
                <strong className="tabular-nums">RM 30.00</strong>. Kerana hujan lebat dan takut layu,
                kamu menjual semua dengan harga lelong (<strong>Harga Jual</strong>){' '}
                <strong className="tabular-nums">RM 22.00</strong>.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-base font-extrabold text-stone-900 mb-2">
                1. Apakah kesan jualan waktu hujan ini?
              </p>
              <div className="grid grid-cols-2 gap-3 max-w-md">
                {(['untung', 'rugi'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setOutcomeChoice(opt)}
                    className={`py-3.5 px-4 rounded-xl font-extrabold text-base border cursor-pointer ${
                      outcomeChoice === opt
                        ? 'bg-emerald-700 text-white border-emerald-800'
                        : 'bg-white text-stone-800 border-stone-300 hover:bg-stone-50'
                    }`}
                  >
                    {opt === 'untung' ? '📈 Untung' : '📉 Rugi'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-base font-extrabold text-stone-900 mb-2">
                2. Berapakah jumlahnya?
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[8, 12, 22, 52].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmountChoice(val)}
                    className={`py-3.5 px-4 rounded-xl font-extrabold text-lg tabular-nums border cursor-pointer ${
                      amountChoice === val
                        ? 'bg-emerald-700 text-white border-emerald-800'
                        : 'bg-white text-stone-900 border-stone-300 hover:bg-stone-50'
                    }`}
                  >
                    RM {val}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckRainy}
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-base cursor-pointer"
          >
            Sahkan Kiraan Hari Hujan
          </button>
        </div>
      )}

      {step === 'done' && (
        <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-4 animate-pop-in">
          <div className="text-5xl" aria-hidden="true">🧺</div>
          <h3 className="text-2xl font-extrabold text-emerald-900">Misi 1 Berjaya Diselesaikan!</h3>
          <p className="text-base text-stone-700 max-w-xl mx-auto">
            Kamu telah menguasai perbezaan Harga Kos, Harga Jual, Untung dan Rugi dalam situasi berniaga di Tamu.
          </p>
          <button
            type="button"
            onClick={() => onFinishMission(27, 240, hadMistake)}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-base cursor-pointer"
          >
            <span>Simpan Hasil & Kembali ke Peta</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   MISI 2: Belanja Bijak di Kedai Pekan (Diskaun, Rebat & Baucar)
   ============================================================================ */
export const Misi2KedaiPekan: React.FC<MissionCallbacks> = ({
  onCorrectStep,
  onWrongStep,
  onFinishMission,
}) => {
  const [matched, setMatched] = useState<Record<'beg' | 'kebun' | 'dapur', ShopTerm | null>>({
    beg: null,
    kebun: null,
    dapur: null,
  });
  const [hadMistake, setHadMistake] = useState(false);

  const allSolved = matched.beg !== null && matched.kebun !== null && matched.dapur !== null;

  const handleChoose = (cardId: 'beg' | 'kebun' | 'dapur', term: ShopTerm) => {
    if (matched[cardId]) return;
    const res = evaluateShopCard(cardId, term);
    if (res.correct) {
      setMatched((prev) => ({ ...prev, [cardId]: term }));
      onCorrectStep(res.rewardRM, res.points, res.message);
    } else {
      setHadMistake(true);
      onWrongStep(res.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
        <p className="text-base text-stone-800 font-semibold">
          Padankan setiap situasi pembelian di Kedai Pekan dengan istilah yang tepat:{' '}
          <strong>Diskaun</strong>, <strong>Rebat</strong>, atau <strong>Baucar</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {SHOP_CARDS.map((card) => {
          const solvedTerm = matched[card.id];
          return (
            <div
              key={card.id}
              className={`rounded-2xl p-5 border flex flex-col justify-between gap-4 ${
                solvedTerm ? 'bg-emerald-50/70 border-emerald-300' : 'bg-white border-stone-200'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-4xl leading-none" aria-hidden="true">
                    {card.emoji}
                  </span>
                  <span className="text-sm font-extrabold text-stone-600 tabular-nums">
                    Harga Asal: {formatRM(card.originalPrice)}
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-stone-900">{card.itemTitle}</h3>
                <p className="text-base text-stone-700 leading-relaxed">{card.scenarioText}</p>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm font-bold text-amber-900">
                  Petunjuk: {card.highlightBadge}
                </div>
              </div>

              {solvedTerm ? (
                <div className="p-3.5 rounded-xl bg-emerald-700 text-white space-y-1">
                  <div className="flex items-center gap-2 font-extrabold text-base">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    <span>Dipadankan: {solvedTerm}</span>
                  </div>
                  <p className="text-sm text-emerald-50">{card.finalPriceText}</p>
                </div>
              ) : (
                <div className="space-y-2 pt-2 border-t border-stone-100">
                  <div className="text-xs font-bold text-stone-500">Pilih istilah yang betul:</div>
                  <div className="grid grid-cols-3 gap-2">
                    {card.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleChoose(card.id, opt)}
                        className="py-2.5 px-2 rounded-xl bg-stone-100 hover:bg-emerald-700 hover:text-white text-stone-900 font-extrabold text-sm transition-colors cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {allSolved && (
        <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-4 animate-pop-in">
          <h3 className="text-2xl font-extrabold text-emerald-900">
            Semua 3 Situasi Kedai Pekan Selesai!
          </h3>
          <p className="text-base text-stone-700">
            Sekarang kamu tahu bezakan Diskaun (potongan harga tanda), Rebat (pulangan selepas beli) dan Baucar (kupon hadiah)!
          </p>
          <button
            type="button"
            onClick={() => onFinishMission(30, 210, hadMistake)}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-base cursor-pointer"
          >
            <span>Teruskan ke Peta Kampung</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   MISI 3: Detektif Dokumen (Invois, Bil, Resit & Cukai Perkhidmatan)
   ============================================================================ */
export const Misi3DetektifDokumen: React.FC<MissionCallbacks> = ({
  onCorrectStep,
  onWrongStep,
  onFinishMission,
}) => {
  const [docIndex, setDocIndex] = useState(0);
  const [solvedDocs, setSolvedDocs] = useState<string[]>([]);
  const [hadMistake, setHadMistake] = useState(false);

  const currentDoc = DOCUMENT_CARDS[docIndex];
  const allDone = solvedDocs.length === DOCUMENT_CARDS.length;

  const stampStyles: Record<string, string> = {
    amber: 'border-amber-600 text-amber-800 bg-amber-50',
    blue: 'border-sky-600 text-sky-800 bg-sky-50',
    emerald: 'border-emerald-700 text-emerald-800 bg-emerald-50',
    rose: 'border-rose-600 text-rose-800 bg-rose-50',
  };

  const handleSelectDocType = (choice: DocType) => {
    const res = evaluateDocumentCard(currentDoc.id, choice);
    if (res.correct) {
      onCorrectStep(res.rewardRM, res.points, res.message);
      const nextSolved = [...solvedDocs, currentDoc.id];
      setSolvedDocs(nextSolved);
      if (docIndex < DOCUMENT_CARDS.length - 1) {
        setDocIndex(docIndex + 1);
      }
    } else {
      setHadMistake(true);
      onWrongStep(res.message);
    }
  };

  if (allDone) {
    return (
      <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-4 animate-pop-in">
        <div className="text-5xl" aria-hidden="true">🔎🧾</div>
        <h3 className="text-2xl font-extrabold text-emerald-900">
          Tahniah, Detektif Dokumen Teliti!
        </h3>
        <p className="text-base text-stone-700 max-w-xl mx-auto">
          Kamu berjaya membezakan Invois (belum bayar), Bil (caj utiliti), Resit (bukti sudah bayar), dan Cukai Perkhidmatan 6% di restoran!
        </p>
        <button
          type="button"
          onClick={() => onFinishMission(32, 240, hadMistake)}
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
      <div className="flex items-center justify-between gap-4">
        <p className="text-base font-bold text-stone-700">
          Kes Dokumen {docIndex + 1} daripada {DOCUMENT_CARDS.length}
        </p>
        <div className="flex gap-1.5" aria-hidden="true">
          {DOCUMENT_CARDS.map((d, idx) => (
            <span
              key={d.id}
              className={`w-8 h-2 rounded-full ${
                solvedDocs.includes(d.id)
                  ? 'bg-emerald-600'
                  : idx === docIndex
                  ? 'bg-amber-500'
                  : 'bg-stone-300'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Realistic HTML/CSS Mini Paper Document */}
        <div className="lg:col-span-6 bg-stone-100 p-4 rounded-2xl border border-stone-200">
          <div className="bg-white border border-stone-300 shadow-sm rounded-xl overflow-hidden">
            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-dashed border-stone-300 pb-3">
                <div>
                  <div className="text-xs font-bold text-stone-500 uppercase tracking-wider">
                    {currentDoc.issuer}
                  </div>
                  <h3 className="text-lg font-extrabold text-stone-900 mt-0.5">
                    {currentDoc.title}
                  </h3>
                </div>
                <div
                  className={`px-2.5 py-1 border-2 rounded-md text-xs font-extrabold text-right shrink-0 ${
                    stampStyles[currentDoc.stampTone]
                  }`}
                >
                  {currentDoc.statusStamp}
                </div>
              </div>

              <div className="space-y-2.5">
                {currentDoc.lines.map((line) => (
                  <div
                    key={line.label}
                    className={`flex items-center justify-between gap-2 text-base py-1.5 px-2 rounded-lg ${
                      line.highlight
                        ? 'bg-rose-50 text-rose-800 font-extrabold border border-rose-200'
                        : 'text-stone-800'
                    }`}
                  >
                    <span>{line.label}</span>
                    <span className="tabular-nums font-bold shrink-0">{line.value}</span>
                  </div>
                ))}
              </div>

              <div className="border-t-2 border-stone-800 pt-3 flex items-center justify-between text-lg font-extrabold text-stone-900">
                <span>{currentDoc.totalLabel}</span>
                <span className="tabular-nums">{currentDoc.totalValue}</span>
              </div>
            </div>
            <div className="px-5 py-2 bg-stone-50 border-t border-dashed border-stone-300 text-xs font-bold text-stone-500 text-center">
              Dokumen Rasmi Urus Niaga Kampung
            </div>
          </div>
        </div>

        {/* Question & Choice Buttons */}
        <div className="lg:col-span-6 space-y-5">
          <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200">
            <h4 className="text-lg font-extrabold text-stone-900">Soalan Detektif:</h4>
            <p className="text-base text-stone-800 mt-1.5 leading-relaxed">
              {currentDoc.cluePrompt}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentDoc.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleSelectDocType(opt)}
                className="py-4 px-5 rounded-xl bg-white border-2 border-stone-300 hover:border-emerald-700 hover:bg-emerald-50 text-stone-900 font-extrabold text-lg text-left transition-colors cursor-pointer"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
