export type GameScreen = 'title' | 'map' | 'mission' | 'certificate';

export type MissionId = 1 | 2 | 3 | 4 | 5 | 6;

export interface MissionMeta {
  id: MissionId;
  locationName: string;
  title: string;
  subtitle: string;
  topicTag: string;
  emoji: string;
  rewardRM: number;
  badgeName: string;
  badgeEmoji: string;
}

export interface KamusTerm {
  id: string;
  term: string;
  emoji: string;
  category: 'Perniagaan' | 'Dokumen & Cukai' | 'Simpanan & Harta' | 'Perlindungan';
  simpleMeaning: string;
  kampungExample: string;
}

export interface MissionProgress {
  completed: boolean;
  attempts: number;
  firstTryClean: boolean;
  earnedRM: number;
}

export interface GameState {
  screen: GameScreen;
  activeMission: MissionId | null;
  tabungRM: number;
  scorePoints: number;
  missions: Record<MissionId, MissionProgress>;
  soundMuted: boolean;
  projectorMode: boolean;
  teacherMode: boolean;
  playerName: string;
}

export interface AnswerCheckResult {
  correct: boolean;
  message: string;
  rewardRM: number;
  points: number;
}

export interface SavingsSimulation {
  bankPrincipal: number;
  bankRatePercent: number;
  bankInterest: number;
  bankTotal: number;
  koperasiPrincipal: number;
  koperasiRatePercent: number;
  koperasiDividend: number;
  koperasiTotal: number;
}
