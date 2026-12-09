import { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import { STARTING_CAPITAL_RM, getCompletedCount } from './rules';
import { GameState, MissionId, MissionProgress } from './types';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'LusiaGampalid@gmail.com';
export const BOOTSTRAPPED_ADMIN_EMAILS = [
  'lusiagampalid@gmail.com',
  'g-98245363@moe-dl.edu.my',
] as const;
export const BOOTSTRAPPED_ADMIN_UIDS = ['pfj5mM8kmUPKbceodbGe63AXaJ82'] as const;

export interface StudentRecord {
  uid: string;
  playerName: string;
  kelas: string;
  tabungRM: number;
  scorePoints: number;
  completedCount: number;
  cleanCount: number;
  m1: boolean;
  m2: boolean;
  m3: boolean;
  m4: boolean;
  m5: boolean;
  m6: boolean;
  email?: string;
  googleDisplayName?: string;
  createdAtText?: string;
  updatedAtText?: string;
}

export interface ClassroomSettings {
  announcement: string;
  allowAllMissions: boolean;
}

export interface AdminRecord {
  uid: string;
  email: string;
  displayName: string;
}

function clampString(val: string, maxLen: number, fallback = ''): string {
  const cleaned = val.trim().slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : fallback;
}

function clampNumber(val: number, min: number, max: number): number {
  const n = Number.isFinite(val) ? val : min;
  return Math.min(max, Math.max(min, n));
}

function formatFirestoreTimestamp(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toLocaleString('ms-MY', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return '—';
}

const inFlightProfileLoads = new Map<string, Promise<StudentRecord>>();

export async function checkIsAdmin(user: User): Promise<boolean> {
  if (
    BOOTSTRAPPED_ADMIN_UIDS.includes(
      user.uid as (typeof BOOTSTRAPPED_ADMIN_UIDS)[number]
    ) &&
    user.emailVerified
  ) {
    return true;
  }

  if (
    user.email &&
    BOOTSTRAPPED_ADMIN_EMAILS.includes(
      user.email.toLowerCase() as (typeof BOOTSTRAPPED_ADMIN_EMAILS)[number]
    ) &&
    user.emailVerified
  ) {
    return true;
  }

  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

async function executeLoadOrCreateStudentProfile(
  user: User,
  fallbackName: string,
  fallbackKelas: string
): Promise<StudentRecord> {
  const studentPath = `students/${user.uid}`;
  const privatePath = `students/${user.uid}/private/info`;

  let existingSnap;
  try {
    existingSnap = await getDoc(doc(db, 'students', user.uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, studentPath);
  }

  if (existingSnap && existingSnap.exists()) {
    const data = existingSnap.data();
    return {
      uid: user.uid,
      playerName: String(data.playerName || fallbackName || 'Tokey Muda'),
      kelas: String(data.kelas ?? ''),
      tabungRM: Number(data.tabungRM ?? STARTING_CAPITAL_RM),
      scorePoints: Number(data.scorePoints ?? 0),
      completedCount: Number(data.completedCount ?? 0),
      cleanCount: Number(data.cleanCount ?? 0),
      m1: Boolean(data.m1),
      m2: Boolean(data.m2),
      m3: Boolean(data.m3),
      m4: Boolean(data.m4),
      m5: Boolean(data.m5),
      m6: Boolean(data.m6),
    };
  }

  // First-time student login: atomically create public profile & isolated PII doc
  const safeName = clampString(fallbackName || user.displayName || 'Tokey Muda', 40, 'Tokey Muda');
  const safeKelas = clampString(fallbackKelas, 30, '');
  const safeEmail = clampString(user.email || '', 120, '');
  const safeDisplay = clampString(user.displayName || safeName, 80, safeName);

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'students', user.uid), {
      uid: user.uid,
      playerName: safeName,
      kelas: safeKelas,
      tabungRM: STARTING_CAPITAL_RM,
      scorePoints: 0,
      completedCount: 0,
      cleanCount: 0,
      m1: false,
      m2: false,
      m3: false,
      m4: false,
      m5: false,
      m6: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'students', user.uid, 'private', 'info'), {
      uid: user.uid,
      email: safeEmail,
      googleDisplayName: safeDisplay,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${studentPath} & ${privatePath}`);
  }

  return {
    uid: user.uid,
    playerName: safeName,
    kelas: safeKelas,
    tabungRM: STARTING_CAPITAL_RM,
    scorePoints: 0,
    completedCount: 0,
    cleanCount: 0,
    m1: false,
    m2: false,
    m3: false,
    m4: false,
    m5: false,
    m6: false,
  };
}

export function loadOrCreateStudentProfile(
  user: User,
  fallbackName: string,
  fallbackKelas: string
): Promise<StudentRecord> {
  const active = inFlightProfileLoads.get(user.uid);
  if (active) return active;

  const task = executeLoadOrCreateStudentProfile(user, fallbackName, fallbackKelas).finally(() => {
    inFlightProfileLoads.delete(user.uid);
  });
  inFlightProfileLoads.set(user.uid, task);
  return task;
}

export async function saveStudentProgress(
  uid: string,
  state: GameState,
  kelas: string
): Promise<void> {
  const activeLoad = inFlightProfileLoads.get(uid);
  if (activeLoad) {
    await activeLoad.catch(() => undefined);
  }

  const path = `students/${uid}`;
  const cleanCount = Object.values(state.missions).filter((m) => m.firstTryClean).length;
  const completedCount = getCompletedCount(state.missions);

  try {
    await updateDoc(doc(db, 'students', uid), {
      playerName: clampString(state.playerName, 40, 'Tokey Muda'),
      kelas: clampString(kelas, 30, ''),
      tabungRM: clampNumber(Number(state.tabungRM.toFixed(2)), 0, 1000),
      scorePoints: clampNumber(Math.round(state.scorePoints), 0, 2000),
      completedCount: clampNumber(completedCount, 0, 6),
      cleanCount: clampNumber(cleanCount, 0, 6),
      m1: state.missions[1].completed,
      m2: state.missions[2].completed,
      m3: state.missions[3].completed,
      m4: state.missions[4].completed,
      m5: state.missions[5].completed,
      m6: state.missions[6].completed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function mapStudentRecordToMissions(
  rec: StudentRecord
): Record<MissionId, MissionProgress> {
  const flags: Record<MissionId, boolean> = {
    1: rec.m1,
    2: rec.m2,
    3: rec.m3,
    4: rec.m4,
    5: rec.m5,
    6: rec.m6,
  };
  const out = {} as Record<MissionId, MissionProgress>;
  ([1, 2, 3, 4, 5, 6] as MissionId[]).forEach((id) => {
    out[id] = {
      completed: flags[id],
      attempts: flags[id] ? 1 : 0,
      firstTryClean: flags[id],
      earnedRM: 0,
    };
  });
  return out;
}

export async function loadClassroomSettings(): Promise<ClassroomSettings> {
  const path = 'settings/classroom';
  try {
    const snap = await getDoc(doc(db, 'settings', 'classroom'));
    if (snap.exists()) {
      const data = snap.data();
      return {
        announcement: String(data.announcement ?? ''),
        allowAllMissions: Boolean(data.allowAllMissions),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
  return { announcement: '', allowAllMissions: false };
}

export async function saveClassroomSettings(
  adminUid: string,
  announcement: string,
  allowAllMissions: boolean
): Promise<void> {
  const path = 'settings/classroom';
  try {
    await setDoc(doc(db, 'settings', 'classroom'), {
      announcement: clampString(announcement, 200, ''),
      allowAllMissions: Boolean(allowAllMissions),
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAllStudentsForAdmin(): Promise<StudentRecord[]> {
  const path = 'students';
  try {
    const q = query(
      collection(db, 'students'),
      orderBy('scorePoints', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        playerName: String(data.playerName || 'Murid'),
        kelas: String(data.kelas ?? ''),
        tabungRM: Number(data.tabungRM ?? STARTING_CAPITAL_RM),
        scorePoints: Number(data.scorePoints ?? 0),
        completedCount: Number(data.completedCount ?? 0),
        cleanCount: Number(data.cleanCount ?? 0),
        m1: Boolean(data.m1),
        m2: Boolean(data.m2),
        m3: Boolean(data.m3),
        m4: Boolean(data.m4),
        m5: Boolean(data.m5),
        m6: Boolean(data.m6),
        createdAtText: formatFirestoreTimestamp(data.createdAt),
        updatedAtText: formatFirestoreTimestamp(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchStudentPrivateInfoForAdmin(
  studentUid: string
): Promise<{ email: string; googleDisplayName: string }> {
  const path = `students/${studentUid}/private/info`;
  try {
    const snap = await getDoc(doc(db, 'students', studentUid, 'private', 'info'));
    if (snap.exists()) {
      const data = snap.data();
      return {
        email: String(data.email ?? ''),
        googleDisplayName: String(data.googleDisplayName ?? ''),
      };
    }
    return { email: '', googleDisplayName: '' };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAllPrivateInfoForAdmin(
  uids: string[]
): Promise<Record<string, { email: string; googleDisplayName: string }>> {
  const bounded = uids.slice(0, 100);
  const results = await Promise.all(
    bounded.map(async (uid) => {
      try {
        const info = await fetchStudentPrivateInfoForAdmin(uid);
        return [uid, info] as const;
      } catch {
        return [uid, { email: '', googleDisplayName: '' }] as const;
      }
    })
  );
  return Object.fromEntries(results);
}

export async function adminResetStudentProgress(studentUid: string): Promise<void> {
  const path = `students/${studentUid}`;
  try {
    await updateDoc(doc(db, 'students', studentUid), {
      tabungRM: STARTING_CAPITAL_RM,
      scorePoints: 0,
      completedCount: 0,
      cleanCount: 0,
      m1: false,
      m2: false,
      m3: false,
      m4: false,
      m5: false,
      m6: false,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteStudent(studentUid: string): Promise<void> {
  const path = `students/${studentUid}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'students', studentUid, 'private', 'info'));
    batch.delete(doc(db, 'students', studentUid));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAdminsList(): Promise<AdminRecord[]> {
  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(30)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        email: String(data.email ?? ''),
        displayName: String(data.displayName ?? ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addCoAdmin(
  uid: string,
  email: string,
  displayName: string
): Promise<void> {
  const cleanUid = uid.trim();
  if (!/^[a-zA-Z0-9_\-]+$/.test(cleanUid) || cleanUid.length > 128) {
    throw new Error('UID tidak sah.');
  }
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      email: clampString(email, 120, ''),
      displayName: clampString(displayName, 80, 'Guru Admin'),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeCoAdmin(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'admins', uid));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
