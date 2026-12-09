import React from 'react';
import { Award, CheckCircle2, Lock, MapPin, Monitor, Play, Unlock } from 'lucide-react';
import { MISSIONS } from '../game/data';
import {
  formatRMWhole,
  getCompletedCount,
  isAllMissionsComplete,
  isMissionUnlocked,
} from '../game/rules';
import { GameState, MissionId } from '../game/types';
import { MascotGuide } from './MascotGuide';

interface VillageMapProps {
  gameState: GameState;
  classroomAnnouncement?: string;
  canToggleTeacherMode?: boolean;
  onSelectMission: (id: MissionId) => void;
  onOpenCertificate: () => void;
  onToggleProjector: () => void;
  onToggleTeacher: () => void;
}

const TRAIL_COORDS: Record<MissionId, { x: string; y: string }> = {
  1: { x: '11%', y: '66%' },
  2: { x: '27%', y: '44%' },
  3: { x: '44%', y: '68%' },
  4: { x: '60%', y: '40%' },
  5: { x: '76%', y: '66%' },
  6: { x: '90%', y: '42%' },
};

export const VillageMap: React.FC<VillageMapProps> = ({
  gameState,
  classroomAnnouncement,
  canToggleTeacherMode = true,
  onSelectMission,
  onOpenCertificate,
  onToggleProjector,
  onToggleTeacher,
}) => {
  const completedCount = getCompletedCount(gameState.missions);
  const allDone = isAllMissionsComplete(gameState.missions);

  const mascotGreeting = allDone
    ? 'Tahniah! Kesemua 6 lokasi kampung sudah selesai. Klik "Lihat Sijil Tokey Cilik" untuk melihat ganjaran kamu!'
    : gameState.teacherMode
    ? 'Mod Guru diaktifkan! Semua 6 lokasi kini dibuka supaya cikgu atau murid boleh terus pilih mana-mana misi.'
    : `Selamat datang, ${gameState.playerName}! Klik penanda lokasi bernombor ${Math.min(
        6,
        completedCount + 1
      )} di peta kampung untuk memulakan misi seterusnya.`;

  return (
    <section aria-label="Peta Laluan Kampung" className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-6">
      {/* Map Intro Header + Classroom Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-emerald-800">
            Peta Perjalanan Usahawan · {completedCount} daripada 6 Lokasi Selesai
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Peta Kampung Tamu Sabah
          </h1>
        </div>

        {/* Classroom Helper Toggles (Mod Projektor & Mod Guru) */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleProjector}
            aria-pressed={gameState.projectorMode}
            className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              gameState.projectorMode
                ? 'bg-emerald-700 border-emerald-800 text-white shadow-sm'
                : 'bg-white border-stone-300 hover:bg-stone-100 text-stone-800'
            }`}
          >
            <Monitor className="w-4 h-4" aria-hidden="true" />
            <span>Mod Projektor: {gameState.projectorMode ? 'AKTIF' : 'OFF'}</span>
          </button>

          {canToggleTeacherMode && (
            <button
              type="button"
              onClick={onToggleTeacher}
              aria-pressed={gameState.teacherMode}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                gameState.teacherMode
                  ? 'bg-amber-500 border-amber-600 text-stone-950 shadow-sm'
                  : 'bg-white border-stone-300 hover:bg-stone-100 text-stone-800'
              }`}
            >
              <Unlock className="w-4 h-4" aria-hidden="true" />
              <span>Mod Guru: {gameState.teacherMode ? 'BUKA SEMUA' : 'OFF'}</span>
            </button>
          )}

          {allDone && (
            <button
              type="button"
              onClick={onOpenCertificate}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-extrabold text-sm shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Award className="w-4 h-4" aria-hidden="true" />
              <span>Lihat Sijil Tokey Cilik</span>
            </button>
          )}
        </div>
      </div>

      {classroomAnnouncement && (
        <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-sky-950 text-base font-bold">
          📢 Mesej Cikgu: {classroomAnnouncement}
        </div>
      )}

      {/* Friendly Mascot Dialogue */}
      <MascotGuide
        character="pakcik"
        speakerName="Pakcik Tamu"
        message={mascotGreeting}
        muted={gameState.soundMuted}
      />

      {/* Interactive Illustrated Trail Map (Desktop & Tablet visual board) */}
      <div className="relative w-full h-72 sm:h-80 rounded-3xl border-2 border-amber-300 bg-[#E6F4EA] overflow-hidden shadow-sm">
        <svg
          viewBox="0 0 1000 340"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="mapSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#CBEAFE" />
              <stop offset="55%" stopColor="#FEF3C7" />
              <stop offset="100%" stopColor="#D9F99D" />
            </linearGradient>
          </defs>
          <rect width="1000" height="340" fill="url(#mapSky)" />
          {/* Mount Kinabalu Backdrop */}
          <path
            d="M 180 155 L 310 58 L 375 72 L 430 34 L 475 50 L 530 28 L 595 66 L 650 55 L 740 155 Z"
            fill="#64748B"
            opacity="0.55"
          />
          {/* Rolling Sabah Hills */}
          <path d="M 0 150 Q 250 110 520 148 T 1000 135 L 1000 340 L 0 340 Z" fill="#86EFAC" />
          <path d="M 0 190 Q 320 155 680 192 T 1000 180 L 1000 340 L 0 340 Z" fill="#4ADE80" opacity="0.5" />
          {/* Kampung River */}
          <path d="M 520 150 Q 545 240 500 340 L 545 340 Q 590 240 555 150 Z" fill="#7DD3FC" opacity="0.85" />
          {/* Winding Kampung Dirt Trail connecting all 6 stops */}
          <path
            d="M 110 225 Q 190 150 270 150 T 440 230 T 600 135 T 760 225 T 900 142"
            fill="none"
            stroke="#D97706"
            strokeWidth="22"
            strokeLinecap="round"
            opacity="0.35"
          />
          <path
            d="M 110 225 Q 190 150 270 150 T 440 230 T 600 135 T 760 225 T 900 142"
            fill="none"
            stroke="#FEF3C7"
            strokeWidth="5"
            strokeDasharray="14 10"
            strokeLinecap="round"
          />
          {/* Wooden Bridge over river */}
          <rect x="495" y="176" width="76" height="24" rx="4" fill="#92400E" opacity="0.85" />
        </svg>

        {/* Interactive Clickable Trail Nodes */}
        {MISSIONS.map((mission) => {
          const pos = TRAIL_COORDS[mission.id];
          const progress = gameState.missions[mission.id];
          const unlocked = isMissionUnlocked(
            mission.id,
            gameState.missions,
            gameState.teacherMode
          );
          const isNext = unlocked && !progress.completed;

          return (
            <button
              key={mission.id}
              type="button"
              disabled={!unlocked}
              onClick={() => onSelectMission(mission.id)}
              aria-label={`Peta Misi ${mission.id}: ${mission.locationName}`}
              style={{ left: pos.x, top: pos.y }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 group cursor-pointer disabled:cursor-not-allowed transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-stone-900`}
            >
              <span
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl border-2 shadow-md transition-colors ${
                  progress.completed
                    ? 'bg-emerald-700 text-white border-emerald-900'
                    : isNext
                    ? 'bg-amber-400 text-stone-950 border-amber-700'
                    : unlocked
                    ? 'bg-white text-stone-900 border-amber-500'
                    : 'bg-stone-200 text-stone-400 border-stone-400'
                }`}
              >
                {progress.completed ? '✓' : unlocked ? mission.emoji : '🔒'}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-white/95 border border-stone-300 text-[11px] sm:text-xs font-extrabold text-stone-900 whitespace-nowrap shadow-xs">
                {mission.id}. {mission.locationName.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Mission Cards Grid (Detailed Topic View + Direct Buttons) */}
      <div className="rounded-2xl bg-[#F4EBD9] border border-amber-200 p-4 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MISSIONS.map((mission) => {
            const progress = gameState.missions[mission.id];
            const unlocked = isMissionUnlocked(
              mission.id,
              gameState.missions,
              gameState.teacherMode
            );
            const isNext = unlocked && !progress.completed;

            return (
              <article
                key={mission.id}
                className={`rounded-2xl p-5 border flex flex-col justify-between gap-4 transition-all ${
                  progress.completed
                    ? 'bg-white border-emerald-300'
                    : isNext
                    ? 'bg-white border-amber-400 shadow-md'
                    : unlocked
                    ? 'bg-white border-stone-300'
                    : 'bg-stone-100/80 border-stone-200 opacity-85'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-stone-500">
                    <span>
                      Misi {mission.id} · {mission.locationName}
                    </span>
                    <span className="tabular-nums text-emerald-800">
                      +{formatRMWhole(mission.rewardRM)}
                    </span>
                  </div>

                  <div className="flex items-start gap-3 mt-3">
                    <span className="text-4xl leading-none shrink-0" aria-hidden="true">
                      {mission.emoji}
                    </span>
                    <div>
                      <h2 className="text-xl font-extrabold text-stone-900 leading-snug">
                        {mission.title}
                      </h2>
                      <p className="text-sm font-bold text-emerald-800 mt-0.5">
                        {mission.topicTag}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-stone-700 mt-3 leading-relaxed">
                    {mission.subtitle}
                  </p>
                </div>

                <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-3">
                  <span className="text-xs font-bold flex items-center gap-1.5 text-stone-600">
                    {progress.completed ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                        <span className="text-emerald-800">Selesai</span>
                      </>
                    ) : unlocked ? (
                      <>
                        <MapPin className="w-4 h-4 text-amber-600" aria-hidden="true" />
                        <span className="text-amber-800">
                          {gameState.teacherMode ? 'Dibuka (Mod Guru)' : 'Sedia Dimainkan'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 text-stone-500" aria-hidden="true" />
                        <span>Tamat Misi {mission.id - 1} Dahulu</span>
                      </>
                    )}
                  </span>

                  <button
                    type="button"
                    disabled={!unlocked}
                    aria-label={`${progress.completed ? 'Ulang' : 'Masuk'} Misi ${mission.id}: ${mission.title}`}
                    onClick={() => onSelectMission(mission.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-extrabold text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed ${
                      progress.completed
                        ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : unlocked
                        ? 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm'
                        : 'bg-stone-200 text-stone-500'
                    }`}
                  >
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>{progress.completed ? 'Ulang Misi' : 'Masuk Misi'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
