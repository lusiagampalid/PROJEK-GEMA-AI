import {
  AnswerCheckResult,
  GameState,
  MissionId,
  MissionProgress,
  SavingsSimulation,
} from './types';

export const STARTING_CAPITAL_RM = 100;

export function createInitialMissionProgress(): Record<MissionId, MissionProgress> {
  return {
    1: { completed: false, attempts: 0, firstTryClean: false, earnedRM: 0 },
    2: { completed: false, attempts: 0, firstTryClean: false, earnedRM: 0 },
    3: { completed: false, attempts: 0, firstTryClean: false, earnedRM: 0 },
    4: { completed: false, attempts: 0, firstTryClean: false, earnedRM: 0 },
    5: { completed: false, attempts: 0, firstTryClean: false, earnedRM: 0 },
    6: { completed: false, attempts: 0, firstTryClean: false, earnedRM: 0 },
  };
}

export function createInitialGameState(autostart = false, playerName = 'Tokey Muda'): GameState {
  return {
    screen: autostart ? 'map' : 'title',
    activeMission: null,
    tabungRM: STARTING_CAPITAL_RM,
    scorePoints: 0,
    missions: createInitialMissionProgress(),
    soundMuted: false,
    projectorMode: false,
    teacherMode: false,
    playerName,
  };
}

export function formatRM(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `RM ${safe.toFixed(2)}`;
}

export function formatRMWhole(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return Number.isInteger(safe) ? `RM ${safe}` : `RM ${safe.toFixed(2)}`;
}

export function getCompletedCount(missions: Record<MissionId, MissionProgress>): number {
  return (Object.values(missions) as MissionProgress[]).filter((m) => m.completed).length;
}

export function isAllMissionsComplete(missions: Record<MissionId, MissionProgress>): boolean {
  return getCompletedCount(missions) === 6;
}

export function isMissionUnlocked(
  missionId: MissionId,
  missions: Record<MissionId, MissionProgress>,
  teacherMode = false
): boolean {
  if (teacherMode || missionId === 1) return true;
  const prevId = (missionId - 1) as MissionId;
  return missions[prevId].completed || missions[missionId].completed;
}

// Misi 1: Gerai di Tamu (Harga Kos, Harga Jual, Untung & Rugi)
export function evaluateTamuScenario(
  scenario: 'sunny' | 'rainy',
  selectedOutcome: 'untung' | 'rugi',
  selectedAmountRM: number
): AnswerCheckResult {
  if (scenario === 'sunny') {
    // Kos bahan RM 25, Hasil Jualan RM 40 -> Untung RM 15
    if (selectedOutcome === 'untung' && selectedAmountRM === 15) {
      return {
        correct: true,
        message: 'Syabas! Harga Jual (RM 40) lebih tinggi daripada Harga Kos (RM 25), jadi kamu mendapat Untung RM 15!',
        rewardRM: 15,
        points: 100,
      };
    }
    if (selectedOutcome === 'rugi') {
      return {
        correct: false,
        message: 'Cuba lagi! Lihat jumlah duit jualan (RM 40) berbanding kos beli bahan (RM 25). Duit masuk lebih banyak daripada modal, jadi itu Untung atau Rugi?',
        rewardRM: 0,
        points: 0,
      };
    }
    return {
      correct: false,
      message: 'Hampir tepat! Kira beza antara Harga Jual (RM 40) tolak Harga Kos (RM 25): 40 - 25 = ?',
      rewardRM: 0,
      points: 0,
    };
  }

  // Hari hujan: Kos RM 30, Jual murah sebelum rosak RM 22 -> Rugi RM 8
  if (selectedOutcome === 'rugi' && selectedAmountRM === 8) {
    return {
      correct: true,
      message: 'Betul! Walaupun hari hujan, kamu bijak jual cepat supaya tidak rugi semua. Kerana Harga Jual (RM 22) kurang daripada Harga Kos (RM 30), kamu Rugi RM 8.',
      rewardRM: 12,
      points: 100,
    };
  }
  if (selectedOutcome === 'untung') {
    return {
      correct: false,
      message: 'Cuba semak semula! Modal beli sayur ialah RM 30, tetapi jualan cuma dapat RM 22. Duit pulang kurang daripada modal, jadi ia Rugi!',
      rewardRM: 0,
      points: 0,
    };
  }
  return {
    correct: false,
    message: 'Cuba kira sekali lagi! Beza Harga Kos (RM 30) tolak Harga Jual (RM 22): 30 - 22 = ?',
    rewardRM: 0,
    points: 0,
  };
}

// Misi 2: Belanja Bijak di Kedai Pekan (Diskaun, Rebat & Baucar)
export type ShopTerm = 'Diskaun' | 'Rebat' | 'Baucar';

export function evaluateShopCard(
  cardId: 'beg' | 'kebun' | 'dapur',
  chosenTerm: ShopTerm
): AnswerCheckResult {
  const expected: Record<'beg' | 'kebun' | 'dapur', ShopTerm> = {
    beg: 'Diskaun',
    kebun: 'Rebat',
    dapur: 'Baucar',
  };

  if (chosenTerm === expected[cardId]) {
    const explanations: Record<'beg' | 'kebun' | 'dapur', string> = {
      beg: 'Tepat sekali! Potongan peratusan (20%) terus pada tanda harga asal dipanggil Diskaun. Beg RM 50 kini cuma RM 40!',
      kebun: 'Bijak! Pulangan wang tunai atau tolakan bayaran selepas membuat pembelian penuh dipanggil Rebat.',
      dapur: 'Betul! Kupon hadiah bernilai wang (RM 15) yang boleh ditukar dengan barang di kaunter ialah Baucar.',
    };
    return {
      correct: true,
      message: explanations[cardId],
      rewardRM: 10,
      points: 70,
    };
  }

  const hints: Record<'beg' | 'kebun' | 'dapur', string> = {
    beg: 'Cuba lagi! Petunjuk: Potongan harga terus pada tanda harga (contoh: "Potongan 20%") bukan kupon dan bukan pulangan selepas bayar.',
    kebun: 'Cuba lagi! Petunjuk: Apabila pembeli bayar dahulu dan menerima pulangan tunai atau tolakan bil selepas pembelian, itu bukan potongan tanda harga.',
    dapur: 'Cuba lagi! Petunjuk: Ia berbentuk sekeping kupon atau kad hadiah bernilai RM 15 untuk ditukar barang.',
  };

  return {
    correct: false,
    message: hints[cardId],
    rewardRM: 0,
    points: 0,
  };
}

// Misi 3: Detektif Dokumen (Invois, Bil, Resit & Cukai Perkhidmatan)
export type DocType = 'Invois' | 'Bil' | 'Resit' | 'Cukai Perkhidmatan';

export function evaluateDocumentCard(
  docId: 'stok' | 'elektrik' | 'runcit' | 'restoran',
  chosenDoc: DocType
): AnswerCheckResult {
  const expected: Record<'stok' | 'elektrik' | 'runcit' | 'restoran', DocType> = {
    stok: 'Invois',
    elektrik: 'Bil',
    runcit: 'Resit',
    restoran: 'Cukai Perkhidmatan',
  };

  if (chosenDoc === expected[docId]) {
    const messages: Record<'stok' | 'elektrik' | 'runcit' | 'restoran', string> = {
      stok: 'Hebat, Detektif! Senarai tempahan barang daripada pembekal yang BELUM dibayar ialah Invois.',
      elektrik: 'Tepat! Penyata caj penggunaan bulanan seperti elektrik dan air rumah kampung ialah Bil.',
      runcit: 'Betul! Slip bukti pembayaran yang diterima SELEPAS membayar tunai di kaunter ialah Resit.',
      restoran: 'Cemerlang! Caj tambahan 6% pada bil makan restoran itu ialah Cukai Perkhidmatan.',
    };
    return {
      correct: true,
      message: messages[docId],
      rewardRM: 8,
      points: 60,
    };
  }

  const hints: Record<'stok' | 'elektrik' | 'runcit' | 'restoran', string> = {
    stok: 'Cuba lagi! Perhatikan cop "BELUM DIBAYAR - Bayar dalam 14 hari". Senarai tuntutan bayaran stok pembekal ialah Invois.',
    elektrik: 'Cuba lagi! Kertas ini datang setiap bulan untuk kegunaan api dan air rumah kita.',
    runcit: 'Cuba lagi! Ingat, slip yang diberi SELEPAS duit diserahkan di kaunter kedai runcit ialah Resit.',
    restoran: 'Cuba lagi! Fokus pada baris khas "+ 6% Caj Kerajaan" di bahagian bawah bil makan keluarga itu.',
  };

  return {
    correct: false,
    message: hints[docId],
    rewardRM: 0,
    points: 0,
  };
}

// Misi 4: Gandakan Simpanan (Faedah & Dividen)
export function simulateOneYearSavings(
  bankPrincipal = 100,
  bankRatePercent = 3,
  koperasiPrincipal = 100,
  koperasiRatePercent = 6
): SavingsSimulation {
  const bankInterest = Number(((bankPrincipal * bankRatePercent) / 100).toFixed(2));
  const koperasiDividend = Number(((koperasiPrincipal * koperasiRatePercent) / 100).toFixed(2));
  return {
    bankPrincipal,
    bankRatePercent,
    bankInterest,
    bankTotal: Number((bankPrincipal + bankInterest).toFixed(2)),
    koperasiPrincipal,
    koperasiRatePercent,
    koperasiDividend,
    koperasiTotal: Number((koperasiPrincipal + koperasiDividend).toFixed(2)),
  };
}

export function evaluateSavingsRewardType(
  bankChoice: 'Faedah' | 'Dividen',
  koperasiChoice: 'Faedah' | 'Dividen'
): AnswerCheckResult {
  if (bankChoice === 'Faedah' && koperasiChoice === 'Dividen') {
    return {
      correct: true,
      message: 'Tepat sekali! Simpanan di bank memberi ganjaran Faedah, manakala pelaburan koperasi atau Amanah Saham berkongsi keuntungan melalui Dividen.',
      rewardRM: 25,
      points: 180,
    };
  }

  return {
    correct: false,
    message: 'Cuba semak semula! Ingat: Bank beri FAEDAH kepada penyimpan, manakala Koperasi / Amanah Saham agih DIVIDEN hasil keuntungan pelaburan.',
    rewardRM: 0,
    points: 0,
  };
}

// Misi 5: Kemas Harta Keluarga (Aset & Liabiliti)
export type AssetLiabilityBucket = 'Aset' | 'Liabiliti';

export function evaluateAssetLiabilityItem(
  expectedBucket: AssetLiabilityBucket,
  chosenBucket: AssetLiabilityBucket,
  itemName: string
): AnswerCheckResult {
  if (expectedBucket === chosenBucket) {
    return {
      correct: true,
      message:
        expectedBucket === 'Aset'
          ? `Betul! "${itemName}" ialah Aset kerana ia harta milik sendiri yang bernilai.`
          : `Betul! "${itemName}" ialah Liabiliti kerana ia hutang atau tanggungan yang wajib dibayar.`,
      rewardRM: 5,
      points: 40,
    };
  }

  return {
    correct: false,
    message:
      expectedBucket === 'Aset'
        ? `Cuba lagi! "${itemName}" sudah menjadi milik keluarga kita sendiri tanpa hutang. Itu Aset!`
        : `Cuba lagi! "${itemName}" ialah wang yang masih perlu kita bayar kepada pihak lain. Itu Liabiliti!`,
    rewardRM: 0,
    points: 0,
  };
}

// Misi 6: Lindungi Keluarga (Insurans & Takaful)
export function evaluateProtectionChoice(
  stage: 'decision' | 'concept',
  answer: string
): AnswerCheckResult {
  if (stage === 'decision') {
    if (answer === 'protected') {
      return {
        correct: true,
        message: 'Pilihan bijak! Dengan perlindungan caruman kecil RM 25, kos baik pulih banjir RM 450 ditanggung. Tabung keluarga selamat!',
        rewardRM: 20,
        points: 100,
      };
    }
    return {
      correct: false,
      message: 'Fikirkan risikonya! Jika tiada perlindungan, keluarga terpaksa keluarkan RM 450 sekaligus daripada tabung apabila banjir melanda.',
      rewardRM: 0,
      points: 0,
    };
  }

  // stage === 'concept'
  if (answer === 'takaful_syariah') {
    return {
      correct: true,
      message: 'Cemerlang! Takaful berlandaskan patuh syariah dengan konsep saling membantu (sumbangan bersama), manakala Insurans ialah perlindungan konvensional.',
      rewardRM: 20,
      points: 120,
    };
  }
  return {
    correct: false,
    message: 'Cuba lagi! Ingat perbezaannya: Takaful adalah patuh syariah dan berasaskan konsep saling membantu melalui sumbangan bersama.',
    rewardRM: 0,
    points: 0,
  };
}

export function completeMissionState(
  state: GameState,
  missionId: MissionId,
  bonusRM: number,
  pointsEarned: number,
  hadMistake: boolean
): GameState {
  const existing = state.missions[missionId];
  // Avoid double-awarding RM if replaying an already-completed mission
  const actualBonusRM = existing.completed ? 0 : bonusRM;
  const actualPoints = existing.completed ? 0 : pointsEarned;

  return {
    ...state,
    tabungRM: Number((state.tabungRM + actualBonusRM).toFixed(2)),
    scorePoints: state.scorePoints + actualPoints,
    missions: {
      ...state.missions,
      [missionId]: {
        completed: true,
        attempts: existing.attempts + 1,
        firstTryClean: existing.completed ? existing.firstTryClean : !hadMistake,
        earnedRM: existing.completed ? existing.earnedRM : bonusRM,
      },
    },
  };
}

export function getTokeyTitle(scorePoints: number, completedCount: number): string {
  if (completedCount < 6) return 'Perantis Tamu';
  if (scorePoints >= 850) return 'Tokey Cilik Terbilang Sabah';
  if (scorePoints >= 650) return 'Usahawan Bijak Kampung';
  return 'Pengurus Wang Muda';
}
