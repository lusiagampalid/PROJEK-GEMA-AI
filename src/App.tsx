import React, { useCallback, useEffect, useRef, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  BookOpen,
  Coins,
  Compass,
  LogIn,
  LogOut,
  Play,
  Shield,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { CertificateView } from './components/CertificateView';
import { SabahTamuSceneSVG, TitleEmblemSVG } from './components/KampungArt';
import { KamusPoketModal } from './components/KamusPoketModal';
import { MissionView } from './components/MissionView';
import { VillageMap } from './components/VillageMap';
import { auth, googleProvider } from './firebase';
import {
  playCheerfulCoinChime,
  playGentleNudge,
  playTimeBoostSound,
  playVictoryFanfare,
} from './game/audio';
import {
  ClassroomSettings,
  checkIsAdmin,
  loadClassroomSettings,
  loadOrCreateStudentProfile,
  mapStudentRecordToMissions,
  saveStudentProgress,
} from './game/firestoreService';
import {
  STARTING_CAPITAL_RM,
  createInitialGameState,
  createInitialMissionProgress,
  formatRM,
  getCompletedCount,
  isAllMissionsComplete,
} from './game/rules';
import { GameScreen, GameState, MissionId } from './game/types';

type ActiveView = GameScreen | 'admin';

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialGameState(shouldAutostart(), 'Tokey Muda')
  );
  const [activeView, setActiveView] = useState<ActiveView>(() =>
    shouldAutostart() ? 'map' : 'title'
  );
  const [studentKelas, setStudentKelas] = useState('6 Bestari');
  const [kamusOpen, setKamusOpen] = useState(false);
  const [coinBurst, setCoinBurst] = useState<{ id: number; amount: number } | null>(null);

  // Firebase Auth & Firestore state
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [classroomSettings, setClassroomSettings] = useState<ClassroomSettings>({
    announcement: '',
    allowAllMissions: false,
  });

  const completedCount = getCompletedCount(gameState.missions);

  const playerNameRef = useRef(gameState.playerName);
  const studentKelasRef = useRef(studentKelas);
  const soundMutedRef = useRef(gameState.soundMuted);
  const activeViewRef = useRef(activeView);
  const pendingSignInNavRef = useRef(false);

  useEffect(() => {
    playerNameRef.current = gameState.playerName;
  }, [gameState.playerName]);

  useEffect(() => {
    studentKelasRef.current = studentKelas;
  }, [studentKelas]);

  useEffect(() => {
    soundMutedRef.current = gameState.soundMuted;
  }, [gameState.soundMuted]);

  useEffect(() => {
    activeViewRef.current = activeView;
  }, [activeView]);

  // Subscribe to Firebase Auth state (single source of truth for Admin vs Student routing)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user) {
        setIsAdmin(false);
        return;
      }

      try {
        const [adminFlag, settings] = await Promise.all([
          checkIsAdmin(user),
          loadClassroomSettings(),
        ]);
        setIsAdmin(adminFlag);
        setClassroomSettings(settings);

        if (adminFlag) {
          setGameState((prev) => ({
            ...prev,
            playerName: user.displayName || 'Guru Admin',
            teacherMode: true,
          }));
          if (pendingSignInNavRef.current || activeViewRef.current === 'title') {
            pendingSignInNavRef.current = false;
            playCheerfulCoinChime(soundMutedRef.current);
            setActiveView('admin');
          }
          return;
        }

        const typedName = playerNameRef.current.trim();
        const fallbackName =
          typedName && typedName !== 'Tokey Muda'
            ? typedName
            : user.displayName || 'Tokey Muda';
        const profile = await loadOrCreateStudentProfile(
          user,
          fallbackName,
          studentKelasRef.current
        );
        setStudentKelas(profile.kelas || studentKelasRef.current || '6 Bestari');
        setGameState((prev) => ({
          ...prev,
          playerName: profile.playerName,
          tabungRM: profile.tabungRM,
          scorePoints: profile.scorePoints,
          missions: mapStudentRecordToMissions(profile),
          teacherMode: settings.allowAllMissions,
        }));

        if (pendingSignInNavRef.current || activeViewRef.current === 'title') {
          pendingSignInNavRef.current = false;
          playCheerfulCoinChime(soundMutedRef.current);
          setActiveView('map');
        }
      } catch (err) {
        pendingSignInNavRef.current = false;
        console.error(err);
        setAuthError('Gagal memuatkan profil Firebase. Cuba muat semula halaman.');
      }
    });
    return () => unsubscribe();
  }, []);

  // Sync document.body.dataset.state
  useEffect(() => {
    const mapped =
      activeView === 'title'
        ? 'title'
        : activeView === 'certificate'
        ? 'gameover'
        : 'playing';
    document.body.dataset.state = mapped;
    window.scrollTo({ top: 0 });
  }, [activeView, gameState.activeMission]);

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    pendingSignInNavRef.current = true;
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      pendingSignInNavRef.current = false;
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Log masuk Google gagal atau disekat. Sila benarkan tetingkap pop-up dan cuba lagi.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setIsAdmin(false);
    setGameState((prev) => ({
      ...createInitialGameState(false, 'Tokey Muda'),
      soundMuted: prev.soundMuted,
      projectorMode: prev.projectorMode,
    }));
    setActiveView('title');
  };

  const handleStartGuest = useCallback(() => {
    playCheerfulCoinChime(gameState.soundMuted);
    setGameState((prev) => ({
      ...prev,
      screen: 'map',
      activeMission: null,
      playerName: prev.playerName.trim() || 'Tokey Muda',
    }));
    setActiveView('map');
  }, [gameState.soundMuted]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';
      if (isTyping) return;

      if (activeView === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleStartGuest();
      } else if (e.key === 'm' || e.key === 'M') {
        setGameState((prev) => ({ ...prev, soundMuted: !prev.soundMuted }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, handleStartGuest]);

  useEffect(() => {
    if (!coinBurst) return;
    const t = window.setTimeout(() => setCoinBurst(null), 1400);
    return () => window.clearTimeout(t);
  }, [coinBurst]);

  const syncProgressToCloud = (nextState: GameState) => {
    if (!authUser || isAdmin) return;
    void saveStudentProgress(authUser.uid, nextState, studentKelas).catch((err) => {
      console.error('Gagal menyimpan kemajuan:', err);
    });
  };

  const handleRewardStep = (missionId: MissionId, rewardRM: number, points: number) => {
    if (gameState.missions[missionId].completed) return;
    if (rewardRM > 0) {
      setCoinBurst({ id: Date.now(), amount: rewardRM });
    }
    const nextState: GameState = {
      ...gameState,
      tabungRM: Number((gameState.tabungRM + rewardRM).toFixed(2)),
      scorePoints: gameState.scorePoints + points,
    };
    setGameState(nextState);
    syncProgressToCloud(nextState);
  };

  const handleCompleteMission = (
    missionId: MissionId,
    totalRM: number,
    hadMistake: boolean
  ) => {
    const existing = gameState.missions[missionId];
    const nextMissions = {
      ...gameState.missions,
      [missionId]: {
        completed: true,
        attempts: existing.attempts + 1,
        firstTryClean: existing.completed ? existing.firstTryClean : !hadMistake,
        earnedRM: existing.completed ? existing.earnedRM : totalRM,
      },
    };
    const allDone = isAllMissionsComplete(nextMissions);
    if (allDone && !existing.completed) {
      playVictoryFanfare(gameState.soundMuted);
    } else {
      playCheerfulCoinChime(gameState.soundMuted);
    }
    const nextScreen: GameScreen = allDone ? 'certificate' : 'map';
    const nextState: GameState = {
      ...gameState,
      missions: nextMissions,
      activeMission: null,
      screen: nextScreen,
    };
    setGameState(nextState);
    setActiveView(nextScreen);
    syncProgressToCloud(nextState);
  };

  const handleReplay = () => {
    const resetState: GameState = {
      ...gameState,
      screen: 'map',
      activeMission: null,
      tabungRM: STARTING_CAPITAL_RM,
      scorePoints: 0,
      missions: createInitialMissionProgress(),
    };
    setGameState(resetState);
    setActiveView('map');
    syncProgressToCloud(resetState);
  };

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#FBF7EE] text-stone-900 overflow-x-hidden ${
        gameState.projectorMode ? 'projector-mode' : ''
      }`}
    >
      {/* Distinct Admin Top Bar vs Student Game HUD Strip */}
      {activeView === 'admin' && isAdmin ? (
        <header className="sticky top-0 z-30 bg-stone-900 border-b border-stone-800 text-white px-3 sm:px-6 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 min-w-0">
              <Shield className="w-5 h-5 text-amber-400 shrink-0" aria-hidden="true" />
              <span className="text-sm sm:text-lg font-extrabold truncate">
                Panel Admin Guru · Misi Tokey Cilik
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveView('map')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm whitespace-nowrap cursor-pointer"
              >
                <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Pratonton Mod Murid</span>
                <span className="sm:hidden">Mod Murid</span>
              </button>

              <button
                type="button"
                onClick={() => void handleSignOut()}
                aria-label={`Log Keluar (${authUser?.email || 'Admin'})`}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 hover:bg-stone-700 text-stone-100 font-bold text-xs sm:text-sm whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Log Keluar</span>
              </button>
            </div>
          </div>
        </header>
      ) : activeView !== 'title' ? (
        <>
          {isAdmin && (
            <div className="bg-stone-900 text-amber-200 px-3 sm:px-6 py-2 text-xs sm:text-sm font-bold border-b border-stone-800">
              <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
                <span>
                  Mod Pratonton Murid (Anda log masuk sebagai Admin Guru — kemajuan percubaan tidak disimpan sebagai rekod murid)
                </span>
                <button
                  type="button"
                  onClick={() => setActiveView('admin')}
                  className="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 font-extrabold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Kembali ke Panel Admin
                </button>
              </div>
            </div>
          )}

          <header className="sticky top-0 z-30 bg-[#FFFDF8]/95 border-b border-amber-200 px-2.5 sm:px-6 py-2 sm:py-3">
            <div className="max-w-6xl mx-auto flex items-center justify-between gap-1.5 sm:gap-4">
              {/* Left: Brand / Map return */}
              <button
                type="button"
                onClick={() => {
                  setGameState((prev) => ({
                    ...prev,
                    screen: 'map',
                    activeMission: null,
                  }));
                  setActiveView('map');
                }}
                className="flex items-center gap-1 sm:gap-2.5 text-left cursor-pointer whitespace-nowrap shrink-0"
                aria-label="Ke Peta Kampung Utama"
              >
                <Compass className="w-4 h-4 sm:w-6 sm:h-6 text-emerald-700 shrink-0" aria-hidden="true" />
                <span className="text-sm sm:text-xl font-extrabold text-stone-900">
                  <span className="sm:hidden">Tokey Cilik</span>
                  <span className="hidden sm:inline">Misi Tokey Cilik</span>
                </span>
              </button>

              {/* Right: Tabung + Progress + Admin/Auth + Kamus + Mute */}
              <div className="flex items-center gap-1 sm:gap-3 shrink-0">
                <div className="relative flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-amber-100 border border-amber-300">
                  <Coins className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-amber-700 shrink-0" aria-hidden="true" />
                  <div className="leading-tight">
                    <div className="hidden md:block text-[11px] font-bold text-amber-900 uppercase">
                      Tabung Usahawan
                    </div>
                    <div className="text-xs sm:text-base font-extrabold text-stone-950 tabular-nums whitespace-nowrap">
                      {formatRM(gameState.tabungRM)}
                    </div>
                  </div>
                  {coinBurst && (
                    <span
                      key={coinBurst.id}
                      aria-hidden="true"
                      className="absolute -bottom-6 right-1 px-2 py-0.5 rounded-lg bg-emerald-700 text-white text-xs font-extrabold tabular-nums shadow-sm animate-coin-rise pointer-events-none"
                    >
                      +RM {coinBurst.amount} 🪙
                    </span>
                  )}
                </div>

                <div className="hidden lg:block text-right leading-tight">
                  <div className="text-[11px] font-bold text-stone-500 uppercase">Kemajuan</div>
                  <div className="text-sm font-extrabold text-emerald-800 tabular-nums">
                    {completedCount} / 6 Misi
                  </div>
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setActiveView('admin')}
                    aria-label="Panel Admin Guru"
                    className="inline-flex items-center justify-center gap-1.5 w-8 h-8 sm:w-auto sm:h-auto sm:px-3 sm:py-2 rounded-xl border border-amber-400 bg-white hover:bg-amber-50 text-amber-900 font-extrabold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Shield className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">Panel Admin</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setKamusOpen(true)}
                  aria-label="Kamus Poket"
                  className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
                >
                  <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden">Kamus</span>
                  <span className="hidden sm:inline">Kamus Poket</span>
                </button>

                {authUser ? (
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    aria-label={`Log Keluar (${authUser.displayName || authUser.email})`}
                    title={`Log Keluar (${authUser.email})`}
                    className="inline-flex items-center justify-center gap-1.5 w-8 h-8 md:w-auto md:h-auto md:px-3 md:py-2 rounded-xl bg-white border border-stone-300 hover:bg-stone-100 text-stone-800 font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="hidden md:inline">Log Keluar</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleGoogleSignIn()}
                    disabled={authBusy}
                    aria-label="Log Masuk Google"
                    className="inline-flex items-center justify-center gap-1.5 w-8 h-8 md:w-auto md:h-auto md:px-3 md:py-2 rounded-xl bg-white border border-stone-300 hover:bg-stone-100 text-stone-800 font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                    <span className="hidden md:inline">Log Masuk</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setGameState((prev) => ({ ...prev, soundMuted: !prev.soundMuted }))
                  }
                  aria-label={gameState.soundMuted ? 'Hidupkan Bunyi [M]' : 'Senyapkan Bunyi [M]'}
                  title={gameState.soundMuted ? 'Hidupkan Bunyi (M)' : 'Senyapkan Bunyi (M)'}
                  className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white border border-stone-300 hover:bg-stone-100 text-stone-800 shrink-0 cursor-pointer"
                >
                  {gameState.soundMuted ? (
                    <VolumeX className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </header>
        </>
      ) : null}

      {/* Main Content Stage */}
      <main className="flex-1">
        {activeView === 'title' && (
          <section
            aria-label="Skrin Utama Permainan"
            className="min-h-screen flex flex-col justify-center max-w-6xl mx-auto px-4 sm:px-6 py-8"
          >
            {/* Top Utility Row on Title Screen */}
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="text-sm font-bold text-stone-600">
                {authUser ? (
                  <span className="text-emerald-800">
                    Log masuk sebagai: {authUser.displayName || authUser.email}{' '}
                    {isAdmin ? '(Admin Guru)' : '(Murid)'}
                  </span>
                ) : (
                  <span>Akaun Google & Simpanan Awan Firebase</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setKamusOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-amber-300 hover:bg-amber-50 text-stone-900 font-extrabold text-sm shadow-sm cursor-pointer whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>Kamus Poket</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Column: Title Lockup & Auth/Start Controls */}
              <div className="lg:col-span-6 space-y-5">
                <TitleEmblemSVG />

                <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 leading-tight [text-wrap:balance]">
                  Urus Wang Bijak dari Gerai Tamu hingga ke Pusat Perlindungan!
                </h1>

                <p className="text-base sm:text-lg text-stone-700 leading-relaxed max-w-xl">
                  Log masuk dengan <strong>Google Account</strong> supaya markah dan Tabung Usahawan (bermula{' '}
                  <strong className="text-emerald-800 tabular-nums">RM 100.00</strong>) disimpan terus untuk semakan cikgu.
                </p>

                {authError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-sm font-bold"
                  >
                    {authError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="player-name-input"
                      className="block text-sm font-extrabold text-stone-800"
                    >
                      Nama Murid (untuk Sijil):
                    </label>
                    <input
                      id="player-name-input"
                      type="text"
                      value={gameState.playerName}
                      onChange={(e) =>
                        setGameState((prev) => ({ ...prev, playerName: e.target.value }))
                      }
                      placeholder="Contoh: Adik Daniel / Siti"
                      maxLength={40}
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-300 bg-white text-stone-900 font-bold text-base focus:outline-2 focus:outline-emerald-700"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="player-class-input"
                      className="block text-sm font-extrabold text-stone-800"
                    >
                      Kelas:
                    </label>
                    <input
                      id="player-class-input"
                      type="text"
                      value={studentKelas}
                      onChange={(e) => setStudentKelas(e.target.value)}
                      placeholder="Contoh: 6 Bestari"
                      maxLength={30}
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-300 bg-white text-stone-900 font-bold text-base focus:outline-2 focus:outline-emerald-700"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {!authUser ? (
                    <>
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={() => void handleGoogleSignIn()}
                        className="inline-flex items-center gap-2.5 px-6 py-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-stone-300 text-white font-extrabold text-lg shadow-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <LogIn className="w-5 h-5" aria-hidden="true" />
                        <span>
                          {authBusy ? 'Sedang Log Masuk...' : 'Log Masuk Google (Admin / Murid)'}
                        </span>
                      </button>

                      <button
                        type="button"
                        data-start="true"
                        onClick={handleStartGuest}
                        className="inline-flex items-center gap-2 px-5 py-4 rounded-2xl bg-white border-2 border-stone-300 hover:bg-stone-100 text-stone-800 font-extrabold text-base cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                        <span>Main Mod Tetamu</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        data-start="true"
                        onClick={() => setActiveView('map')}
                        className="inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-lg shadow-lg cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                        <span>Terus ke Peta Permainan</span>
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => setActiveView('admin')}
                          className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-extrabold text-lg shadow-md cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Shield className="w-5 h-5" aria-hidden="true" />
                          <span>Buka Panel Admin</span>
                        </button>
                      )}
                    </>
                  )}
                </div>

                <p className="text-sm font-semibold text-stone-500">
                  Akaun Google (Admin Guru &amp; Murid) · Disokong oleh Firebase Auth &amp; Firestore
                </p>
              </div>

              {/* Right Column: Sabah Kampung & Tamu SVG Centerpiece */}
              <div className="lg:col-span-6 animate-gentle-float">
                <SabahTamuSceneSVG />
              </div>
            </div>
          </section>
        )}

        {activeView === 'admin' && isAdmin && authUser && (
          <AdminDashboard
            adminUid={authUser.uid}
            adminEmail={authUser.email || 'Admin'}
            onBackToGame={() => setActiveView('map')}
            onSettingsUpdated={(updated) => {
              setClassroomSettings(updated);
              setGameState((prev) => ({
                ...prev,
                teacherMode: updated.allowAllMissions,
              }));
            }}
          />
        )}

        {activeView === 'map' && (
          <VillageMap
            gameState={gameState}
            classroomAnnouncement={classroomSettings.announcement}
            canToggleTeacherMode={!authUser || isAdmin}
            onSelectMission={(id) => {
              setGameState((prev) => ({
                ...prev,
                screen: 'mission',
                activeMission: id,
              }));
              setActiveView('mission');
            }}
            onOpenCertificate={() => {
              setGameState((prev) => ({
                ...prev,
                screen: 'certificate',
                activeMission: null,
              }));
              setActiveView('certificate');
            }}
            onToggleProjector={() =>
              setGameState((prev) => ({ ...prev, projectorMode: !prev.projectorMode }))
            }
            onToggleTeacher={() =>
              setGameState((prev) => ({ ...prev, teacherMode: !prev.teacherMode }))
            }
          />
        )}

        {activeView === 'mission' && gameState.activeMission && (
          <MissionView
            missionId={gameState.activeMission}
            alreadyCompleted={gameState.missions[gameState.activeMission].completed}
            soundMuted={gameState.soundMuted}
            onBackToMap={() => {
              setGameState((prev) => ({
                ...prev,
                screen: 'map',
                activeMission: null,
              }));
              setActiveView('map');
            }}
            onRewardStep={handleRewardStep}
            onCompleteMission={handleCompleteMission}
            onPlayChime={() => playCheerfulCoinChime(gameState.soundMuted)}
            onPlayNudge={() => playGentleNudge(gameState.soundMuted)}
            onPlayBoost={() => playTimeBoostSound(gameState.soundMuted)}
          />
        )}

        {activeView === 'certificate' && (
          <CertificateView
            gameState={gameState}
            onReplay={handleReplay}
            onBackToMap={() => {
              setGameState((prev) => ({
                ...prev,
                screen: 'map',
                activeMission: null,
              }));
              setActiveView('map');
            }}
          />
        )}
      </main>

      {/* Kamus Poket Modal */}
      <KamusPoketModal
        open={kamusOpen}
        soundMuted={gameState.soundMuted}
        onClose={() => setKamusOpen(false)}
      />
    </div>
  );
}
