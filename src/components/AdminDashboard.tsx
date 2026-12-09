import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Compass,
  Download,
  Eye,
  Mail,
  Megaphone,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { MISSIONS } from '../game/data';
import {
  AdminRecord,
  BOOTSTRAPPED_ADMIN_EMAIL,
  BOOTSTRAPPED_ADMIN_UIDS,
  ClassroomSettings,
  StudentRecord,
  addCoAdmin,
  adminDeleteStudent,
  adminResetStudentProgress,
  fetchAdminsList,
  fetchAllPrivateInfoForAdmin,
  fetchAllStudentsForAdmin,
  fetchStudentPrivateInfoForAdmin,
  loadClassroomSettings,
  removeCoAdmin,
  saveClassroomSettings,
} from '../game/firestoreService';
import { formatRM } from '../game/rules';

interface AdminDashboardProps {
  adminUid: string;
  adminEmail: string;
  onBackToGame: () => void;
  onSettingsUpdated: (settings: ClassroomSettings) => void;
}

interface PrivateInfoMap {
  [uid: string]: { email: string; googleDisplayName: string };
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  adminUid,
  adminEmail,
  onBackToGame,
  onSettingsUpdated,
}) => {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPrivateAll, setLoadingPrivateAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [kelasFilter, setKelasFilter] = useState('ALL');
  const [announcement, setAnnouncement] = useState('');
  const [allowAllMissions, setAllowAllMissions] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    uid: string;
    type: 'reset' | 'delete';
  } | null>(null);
  const [privateInfoMap, setPrivateInfoMap] = useState<PrivateInfoMap>({});
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);

  // Co-admin form
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [studentList, settings, adminList] = await Promise.all([
        fetchAllStudentsForAdmin(),
        loadClassroomSettings(),
        fetchAdminsList(),
      ]);
      setStudents(studentList);
      setAnnouncement(settings.announcement);
      setAllowAllMissions(settings.allowAllMissions);
      setAdmins(adminList);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveClassroomSettings(adminUid, announcement, allowAllMissions);
    const updated = { announcement: announcement.trim(), allowAllMissions };
    onSettingsUpdated(updated);
    setStatusMsg('Tetapan kelas berjaya disimpan ke pangkalan data.');
  };

  const handleResetStudent = async (uid: string) => {
    await adminResetStudentProgress(uid);
    setConfirmAction(null);
    setStatusMsg('Kemajuan murid telah ditetapkan semula ke RM 100.00.');
    await loadData();
  };

  const handleDeleteStudent = async (uid: string) => {
    await adminDeleteStudent(uid);
    setConfirmAction(null);
    if (selectedStudent?.uid === uid) setSelectedStudent(null);
    setStatusMsg('Rekod murid telah dipadam.');
    await loadData();
  };

  const handleRevealSinglePrivate = async (student: StudentRecord) => {
    if (!privateInfoMap[student.uid]) {
      const info = await fetchStudentPrivateInfoForAdmin(student.uid);
      setPrivateInfoMap((prev) => ({ ...prev, [student.uid]: info }));
    }
    setSelectedStudent(student);
  };

  const handleLoadAllPrivateInfo = async () => {
    if (students.length === 0) return;
    setLoadingPrivateAll(true);
    try {
      const loaded = await fetchAllPrivateInfoForAdmin(students.map((s) => s.uid));
      setPrivateInfoMap((prev) => ({ ...prev, ...loaded }));
      setStatusMsg('Semua emel dan nama paparan Google murid berjaya dimuatkan.');
    } finally {
      setLoadingPrivateAll(false);
    }
  };

  const handleExportCsv = async () => {
    let mergedPrivate = privateInfoMap;
    const missingUids = students
      .map((s) => s.uid)
      .filter((uid) => !mergedPrivate[uid]);

    if (missingUids.length > 0) {
      const loaded = await fetchAllPrivateInfoForAdmin(missingUids);
      mergedPrivate = { ...mergedPrivate, ...loaded };
      setPrivateInfoMap(mergedPrivate);
    }

    const header = [
      'Nama Murid',
      'Kelas',
      'Nama Google',
      'Emel Google',
      'UID',
      'Tabung (RM)',
      'Skor Mata',
      'Misi Selesai',
      'Jawapan Bersih Pertama',
      'M1',
      'M2',
      'M3',
      'M4',
      'M5',
      'M6',
      'Tarikh Daftar',
      'Kemaskini Terakhir',
    ];

    const escapeCsv = (val: string | number) =>
      `"${String(val).replaceAll('"', '""')}"`;

    const rows = filteredStudents.map((s) => {
      const priv = mergedPrivate[s.uid];
      return [
        s.playerName,
        s.kelas || '-',
        priv?.googleDisplayName || '-',
        priv?.email || '-',
        s.uid,
        s.tabungRM.toFixed(2),
        s.scorePoints,
        `${s.completedCount}/6`,
        `${s.cleanCount}/6`,
        s.m1 ? 'Selesai' : 'Belum',
        s.m2 ? 'Selesai' : 'Belum',
        s.m3 ? 'Selesai' : 'Belum',
        s.m4 ? 'Selesai' : 'Belum',
        s.m5 ? 'Selesai' : 'Belum',
        s.m6 ? 'Selesai' : 'Belum',
        s.createdAtText || '-',
        s.updatedAtText || '-',
      ]
        .map(escapeCsv)
        .join(',');
    });

    const csvContent = [header.map(escapeCsv).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-misi-tokey-cilik-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatusMsg('Laporan CSV data murid berjaya dimuat turun.');
  };

  const handleAddCoAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim() || !newAdminEmail.trim()) return;
    await addCoAdmin(newAdminUid, newAdminEmail, newAdminName || 'Guru Admin');
    setNewAdminUid('');
    setNewAdminEmail('');
    setNewAdminName('');
    setStatusMsg('Pentadbir baharu berjaya ditambah.');
    await loadData();
  };

  const handleRemoveCoAdmin = async (uid: string) => {
    await removeCoAdmin(uid);
    setStatusMsg('Akses pentadbir telah dikeluarkan.');
    await loadData();
  };

  const uniqueClasses = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => {
      if (s.kelas.trim()) set.add(s.kelas.trim());
    });
    return Array.from(set).sort();
  }, [students]);

  const filteredStudents = students.filter((s) => {
    if (kelasFilter !== 'ALL' && s.kelas.trim() !== kelasFilter) {
      return false;
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const priv = privateInfoMap[s.uid];
    return (
      s.playerName.toLowerCase().includes(q) ||
      s.kelas.toLowerCase().includes(q) ||
      s.uid.toLowerCase().includes(q) ||
      (priv?.email || '').toLowerCase().includes(q) ||
      (priv?.googleDisplayName || '').toLowerCase().includes(q)
    );
  });

  const finishedCount = filteredStudents.filter((s) => s.completedCount === 6).length;
  const avgRM =
    filteredStudents.length > 0
      ? filteredStudents.reduce((acc, s) => acc + s.tabungRM, 0) / filteredStudents.length
      : 0;
  const avgScore =
    filteredStudents.length > 0
      ? Math.round(
          filteredStudents.reduce((acc, s) => acc + s.scorePoints, 0) / filteredStudents.length
        )
      : 0;

  return (
    <section
      aria-label="Panel Admin Guru"
      className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6"
    >
      {/* Distinct Admin Banner Header */}
      <div className="rounded-3xl bg-stone-900 text-stone-50 p-6 sm:p-7 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs sm:text-sm font-bold text-amber-300 uppercase tracking-wide">
            Paparan Khas Pentadbir Guru · {adminEmail} (UID: {adminUid})
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Pusat Kawalan & Data Murid — Misi Tokey Cilik
          </h1>
          <p className="text-sm text-stone-300 mt-1">
            Pantau semua data murid yang log masuk menggunakan Akaun Google, urus kelas, dan eksport laporan PBD.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadData()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-800 border border-stone-700 hover:bg-stone-700 text-white font-bold text-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Segar Semula</span>
          </button>
          <button
            type="button"
            onClick={() => void handleExportCsv()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-extrabold text-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Muat Turun CSV</span>
          </button>
          <button
            type="button"
            onClick={onBackToGame}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>Pratonton Mod Murid</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 font-bold text-sm flex items-center justify-between gap-3"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
            {statusMsg}
          </span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="text-xs underline font-extrabold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-stone-200">
          <div className="text-xs font-bold text-stone-500">JUMLAH MURID BERDAFTAR</div>
          <div className="text-3xl font-extrabold text-stone-900 tabular-nums mt-1">
            {filteredStudents.length}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-stone-200">
          <div className="text-xs font-bold text-stone-500">TAMAT SEMUA 6 MISI</div>
          <div className="text-3xl font-extrabold text-emerald-800 tabular-nums mt-1">
            {finishedCount}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-stone-200">
          <div className="text-xs font-bold text-stone-500">PURATA TABUNG USAHAWAN</div>
          <div className="text-3xl font-extrabold text-amber-800 tabular-nums mt-1">
            {formatRM(avgRM)}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-stone-200">
          <div className="text-xs font-bold text-stone-500">PURATA SKOR MATA</div>
          <div className="text-3xl font-extrabold text-stone-900 tabular-nums mt-1">
            {avgScore} Mata
          </div>
        </div>
      </div>

      {/* Topic Mastery Summary across Misi 1-6 */}
      <div className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="w-5 h-5 text-emerald-700" aria-hidden="true" />
          <h2 className="text-xl font-extrabold text-stone-900">
            Analisis Penguasaan Topik (Misi 1 – Misi 6)
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {MISSIONS.map((m) => {
            const key = `m${m.id}` as 'm1' | 'm2' | 'm3' | 'm4' | 'm5' | 'm6';
            const doneCount = filteredStudents.filter((s) => s[key]).length;
            const pct =
              filteredStudents.length > 0
                ? Math.round((doneCount / filteredStudents.length) * 100)
                : 0;
            return (
              <div key={m.id} className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-extrabold text-stone-700">
                  <span>Misi {m.id}</span>
                  <span className="tabular-nums text-emerald-800">{pct}%</span>
                </div>
                <div className="text-xs font-bold text-stone-900 line-clamp-2 min-h-[2rem]">
                  {m.subtitle}
                </div>
                <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="text-[11px] font-semibold text-stone-500 tabular-nums">
                  {doneCount} / {filteredStudents.length} murid
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Classroom Settings Form */}
      <form
        onSubmit={handleSaveSettings}
        className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <Megaphone className="w-5 h-5 text-amber-700" aria-hidden="true" />
          <h2 className="text-xl font-extrabold text-stone-900">
            Tetapan Kelas & Pengumuman Guru
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-7 space-y-1.5">
            <label htmlFor="admin-announcement" className="block text-sm font-bold text-stone-700">
              Mesej Guru untuk Murid (Dipaparkan di Peta Kampung Murid):
            </label>
            <input
              id="admin-announcement"
              type="text"
              maxLength={200}
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              placeholder="Contoh: Murid Tahun 6 Bestari, sila tamatkan Misi 1 hingga 3 hari ini."
              className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 focus:bg-white text-stone-900 text-base focus:outline-2 focus:outline-emerald-700"
            />
          </div>

          <div className="lg:col-span-3">
            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-stone-300 bg-stone-50 cursor-pointer">
              <input
                type="checkbox"
                checked={allowAllMissions}
                onChange={(e) => setAllowAllMissions(e.target.checked)}
                className="w-5 h-5 accent-emerald-700"
              />
              <span className="text-sm font-bold text-stone-800">
                Buka Semua Misi untuk Murid
              </span>
            </label>
          </div>

          <div className="lg:col-span-2">
            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm cursor-pointer whitespace-nowrap"
            >
              Simpan Tetapan
            </button>
          </div>
        </div>
      </form>

      {/* Complete Student Data Table */}
      <div className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-emerald-700" aria-hidden="true" />
            <h2 className="text-xl font-extrabold text-stone-900">
              Semua Data Dimasukkan Pengguna (Murid)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={loadingPrivateAll || students.length === 0}
              onClick={() => void handleLoadAllPrivateInfo()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-300 hover:bg-amber-100 disabled:opacity-50 text-amber-950 font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>
                {loadingPrivateAll ? 'Memuatkan...' : 'Papar Semua Emel & Nama Google'}
              </span>
            </button>

            <select
              aria-label="Tapis mengikut kelas"
              value={kelasFilter}
              onChange={(e) => setKelasFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 text-sm font-bold text-stone-800"
            >
              <option value="ALL">Semua Kelas</option>
              {uniqueClasses.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>

            <div className="relative w-full sm:w-64">
              <label htmlFor="student-search" className="sr-only">
                Cari murid
              </label>
              <Search
                className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="student-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama, kelas, emel..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-300 text-sm bg-stone-50 focus:bg-white focus:outline-2 focus:outline-emerald-700"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-stone-600 font-semibold">
            Sedang memuatkan rekod murid dari Firebase...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="py-10 text-center text-stone-600">
            Tiada rekod murid ditemui. Murid akan muncul di sini selepas mereka log masuk menggunakan Google Account.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-stone-600 font-bold">
                  <th className="py-3 pr-3">Nama Murid & Akaun Google</th>
                  <th className="py-3 px-3">Kelas</th>
                  <th className="py-3 px-3 text-right">Tabung</th>
                  <th className="py-3 px-3 text-right">Skor</th>
                  <th className="py-3 px-3 text-center">Bersih</th>
                  <th className="py-3 px-3 text-center">M1–M6</th>
                  <th className="py-3 px-3">Kemaskini</th>
                  <th className="py-3 pl-3 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredStudents.map((s) => {
                  const priv = privateInfoMap[s.uid];
                  return (
                    <tr key={s.uid} className="hover:bg-stone-50/70">
                      <td className="py-3 pr-3">
                        <div className="font-extrabold text-stone-900">{s.playerName}</div>
                        {priv ? (
                          <div className="text-xs text-stone-600">
                            {priv.googleDisplayName} · {priv.email || '(Tiada emel)'}
                          </div>
                        ) : (
                          <div className="text-xs text-stone-400">UID: {s.uid.slice(0, 10)}…</div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-stone-800 font-bold">
                        {s.kelas || '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-extrabold text-emerald-800 tabular-nums">
                        {formatRM(s.tabungRM)}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-stone-900 tabular-nums">
                        {s.scorePoints}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-amber-800 tabular-nums">
                        {s.cleanCount}/6
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-xs whitespace-nowrap">
                        {[s.m1, s.m2, s.m3, s.m4, s.m5, s.m6]
                          .map((done, i) => (done ? `${i + 1}✓` : `${i + 1}·`))
                          .join(' ')}
                      </td>
                      <td className="py-3 px-3 text-xs text-stone-600 whitespace-nowrap">
                        {s.updatedAtText || '—'}
                      </td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap">
                        {confirmAction?.uid === s.uid ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                confirmAction.type === 'reset'
                                  ? void handleResetStudent(s.uid)
                                  : void handleDeleteStudent(s.uid)
                              }
                              className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-extrabold cursor-pointer"
                            >
                              Sahkan {confirmAction.type === 'reset' ? 'Reset' : 'Padam'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmAction(null)}
                              className="px-2 py-1 rounded-lg bg-stone-200 text-stone-800 text-xs font-bold cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleRevealSinglePrivate(s)}
                              aria-label={`Lihat butiran penuh ${s.playerName}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Butiran</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ uid: s.uid, type: 'reset' })}
                              aria-label={`Reset rekod ${s.playerName}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-amber-100 text-stone-800 text-xs font-bold cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Reset</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ uid: s.uid, type: 'delete' })}
                              aria-label={`Padam rekod ${s.playerName}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Padam</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Co-Admin Management */}
      <div className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Shield className="w-5 h-5 text-emerald-700" aria-hidden="true" />
          <h2 className="text-xl font-extrabold text-stone-900">
            Pentadbir Guru Berdaftar
          </h2>
        </div>

        <p className="text-sm text-stone-600">
          Pentadbir utama:{' '}
          <strong className="text-stone-900">
            UID {BOOTSTRAPPED_ADMIN_UIDS.join(', ')}
          </strong>{' '}
          &amp; <strong className="text-stone-900">{BOOTSTRAPPED_ADMIN_EMAIL}</strong>.
          Anda juga boleh menambah UID guru lain untuk mengurus kelas bersama.
        </p>

        {admins.length > 0 && (
          <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl px-4">
            {admins.map((a) => (
              <div key={a.uid} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <div>
                  <span className="font-extrabold text-stone-900">{a.displayName}</span>
                  <span className="text-stone-500 ml-2">
                    {a.email} · UID: {a.uid}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleRemoveCoAdmin(a.uid)}
                  className="text-xs font-bold text-rose-700 hover:underline cursor-pointer"
                >
                  Buang
                </button>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleAddCoAdmin} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            value={newAdminUid}
            onChange={(e) => setNewAdminUid(e.target.value)}
            placeholder="UID Firebase Guru"
            className="px-3 py-2 rounded-xl border border-stone-300 text-sm bg-stone-50"
          />
          <input
            type="email"
            value={newAdminEmail}
            onChange={(e) => setNewAdminEmail(e.target.value)}
            placeholder="Emel Google Guru"
            className="px-3 py-2 rounded-xl border border-stone-300 text-sm bg-stone-50"
          />
          <input
            type="text"
            value={newAdminName}
            onChange={(e) => setNewAdminName(e.target.value)}
            placeholder="Nama Guru"
            className="px-3 py-2 rounded-xl border border-stone-300 text-sm bg-stone-50"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-sm cursor-pointer"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Guru Admin</span>
          </button>
        </form>
      </div>

      {/* Full Student Data Modal */}
      {selectedStudent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Butiran penuh ${selectedStudent.playerName}`}
          className="fixed inset-0 z-50 bg-stone-950/60 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl rounded-3xl bg-white border border-stone-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-amber-300 uppercase">
                  Rekod Lengkap Pengguna
                </div>
                <h3 className="text-xl font-extrabold">{selectedStudent.playerName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                aria-label="Tutup butiran murid"
                className="w-9 h-9 rounded-xl bg-stone-800 hover:bg-stone-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                  <div className="text-xs font-bold text-stone-500">NAMA UNTUK SIJIL</div>
                  <div className="font-extrabold text-stone-900 mt-0.5">
                    {selectedStudent.playerName}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                  <div className="text-xs font-bold text-stone-500">KELAS</div>
                  <div className="font-extrabold text-stone-900 mt-0.5">
                    {selectedStudent.kelas || '—'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                  <div className="text-xs font-bold text-stone-500">NAMA AKAUN GOOGLE</div>
                  <div className="font-bold text-stone-900 mt-0.5">
                    {privateInfoMap[selectedStudent.uid]?.googleDisplayName || '—'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                  <div className="text-xs font-bold text-stone-500">EMEL GOOGLE</div>
                  <div className="font-bold text-stone-900 mt-0.5 break-all">
                    {privateInfoMap[selectedStudent.uid]?.email || '—'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                  <div className="text-xs font-bold text-stone-500">BAKI TABUNG USAHAWAN</div>
                  <div className="font-extrabold text-emerald-800 text-lg tabular-nums mt-0.5">
                    {formatRM(selectedStudent.tabungRM)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                  <div className="text-xs font-bold text-stone-500">SKOR & JAWAPAN BERSIH</div>
                  <div className="font-extrabold text-stone-900 text-lg tabular-nums mt-0.5">
                    {selectedStudent.scorePoints} Mata · {selectedStudent.cleanCount}/6 Bersih
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                  <div className="text-xs font-bold text-stone-500">TARIKH MULA DAFTAR</div>
                  <div className="font-semibold text-stone-800 mt-0.5">
                    {selectedStudent.createdAtText || '—'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                  <div className="text-xs font-bold text-stone-500">KEMASKINI TERAKHIR</div>
                  <div className="font-semibold text-stone-800 mt-0.5">
                    {selectedStudent.updatedAtText || '—'}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-stone-500 mb-2">
                  STATUS SETIAP MISI (1–6)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {MISSIONS.map((m) => {
                    const key = `m${m.id}` as 'm1' | 'm2' | 'm3' | 'm4' | 'm5' | 'm6';
                    const done = selectedStudent[key];
                    return (
                      <div
                        key={m.id}
                        className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 ${
                          done
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                            : 'bg-stone-50 border-stone-200 text-stone-600'
                        }`}
                      >
                        <span className="font-bold">
                          {m.id}. {m.title}
                        </span>
                        <span className="text-xs font-extrabold">
                          {done ? '✅ Selesai' : '⏳ Belum'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="text-xs text-stone-500 break-all">
                UID Firebase: <span className="font-mono">{selectedStudent.uid}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
