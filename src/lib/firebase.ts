import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  ShiftClosingInput,
  ShiftClosingRecord,
  ShiftLabel,
  StallSettings,
} from '../types/kiraan';
import {
  computeClosingSummary,
  formatDateIsoToMalay,
  toLocalDateIso,
} from './formatters';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

function createFirestoreClient(): Firestore {
  try {
    return initializeFirestore(
      app,
      { experimentalForceLongPolling: true },
      firebaseConfig.firestoreDatabaseId,
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreClient();
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionChecked = false;
export async function testConnection(): Promise<void> {
  if (connectionChecked) return;
  connectionChecked = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore sedang beroperasi dalam mod luar talian buat sementara.');
    }
  }
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

const VALID_SHIFTS: ShiftLabel[] = ['Syif Pagi', 'Syif Petang', 'Syif Malam'];

function clampNumber(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  const rounded = Math.round(val * 100) / 100;
  return Math.min(max, Math.max(min, rounded));
}

function sanitizeId(id: string): string {
  const clean = id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  return clean || `kiraan_${Date.now()}`;
}

function sanitizeDateIso(dateIso: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateIso) ? dateIso : toLocalDateIso(new Date());
}

export async function fetchUserShiftClosings(uid: string): Promise<ShiftClosingRecord[]> {
  const path = 'shiftClosings';
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(100),
    );
    const snapshot = await getDocs(q);
    const items: ShiftClosingRecord[] = snapshot.docs.map((snap) => {
      const data = snap.data();
      const createdAt =
        data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
      const dateIso =
        typeof data.dateIso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.dateIso)
          ? data.dateIso
          : toLocalDateIso(new Date(createdAt));
      return {
        id: snap.id,
        ownerId: String(data.ownerId ?? uid),
        shiftLabel: VALID_SHIFTS.includes(data.shiftLabel) ? data.shiftLabel : 'Syif Malam',
        dateIso,
        dateLabel: String(data.dateLabel || formatDateIsoToMalay(dateIso)),
        qrSales: Number(data.qrSales ?? 0),
        cashPhysical: Number(data.cashPhysical ?? 0),
        openingFloat: Number(data.openingFloat ?? 0),
        cashSales: Number(data.cashSales ?? 0),
        totalSales: Number(data.totalSales ?? 0),
        expectedCash: Number(data.expectedCash ?? 0),
        variance: Number(data.variance ?? 0),
        status:
          data.status === 'matched' || data.status === 'short' || data.status === 'over'
            ? data.status
            : 'matched',
        notes: typeof data.notes === 'string' ? data.notes : undefined,
        createdAtMs: createdAt,
        syncedToCloud: true,
      };
    });
    return items.sort((a, b) => {
      const dateCmp = b.dateIso.localeCompare(a.dateIso);
      return dateCmp !== 0 ? dateCmp : b.createdAtMs - a.createdAtMs;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createShiftClosingInFirestore(
  uid: string,
  input: ShiftClosingInput,
  closingId?: string,
): Promise<ShiftClosingRecord> {
  const docId = sanitizeId(
    closingId ?? `kiraan_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  );
  const path = `shiftClosings/${docId}`;

  const qrSales = clampNumber(input.qrSales, 0, 1000000);
  const cashPhysical = clampNumber(input.cashPhysical, 0, 1000000);
  const openingFloat = clampNumber(input.openingFloat, 0, 100000);
  const expectedCash = clampNumber(input.expectedCash, 0, 1000000);
  const shiftLabel: ShiftLabel = VALID_SHIFTS.includes(input.shiftLabel)
    ? input.shiftLabel
    : 'Syif Malam';
  const dateIso = sanitizeDateIso(input.dateIso);
  const dateLabel = (input.dateLabel.trim() || formatDateIsoToMalay(dateIso)).slice(0, 32);
  const cleanNotes = input.notes?.trim().slice(0, 300);

  const summary = computeClosingSummary({
    qrSales,
    cashPhysical,
    openingFloat,
    expectedCash,
  });

  const payload: Record<string, unknown> = {
    ownerId: uid,
    shiftLabel,
    dateIso,
    dateLabel,
    qrSales,
    cashPhysical,
    openingFloat,
    cashSales: summary.cashSales,
    totalSales: summary.totalSales,
    expectedCash,
    variance: summary.variance,
    status: summary.status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (cleanNotes) {
    payload.notes = cleanNotes;
  }

  try {
    await setDoc(doc(db, 'shiftClosings', docId), payload);
    return {
      id: docId,
      ownerId: uid,
      shiftLabel,
      dateIso,
      dateLabel,
      qrSales,
      cashPhysical,
      openingFloat,
      cashSales: summary.cashSales,
      totalSales: summary.totalSales,
      expectedCash,
      variance: summary.variance,
      status: summary.status,
      notes: cleanNotes,
      createdAtMs: Date.now(),
      syncedToCloud: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateShiftClosingNotesInFirestore(
  closingId: string,
  notes: string,
): Promise<void> {
  const docId = sanitizeId(closingId);
  const path = `shiftClosings/${docId}`;
  try {
    await updateDoc(doc(db, 'shiftClosings', docId), {
      notes: notes.trim().slice(0, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteShiftClosingInFirestore(closingId: string): Promise<void> {
  const docId = sanitizeId(closingId);
  const path = `shiftClosings/${docId}`;
  try {
    await deleteDoc(doc(db, 'shiftClosings', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchStallSettings(uid: string): Promise<StallSettings | null> {
  const path = `stallSettings/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'stallSettings', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      stallName: String(data.stallName ?? 'Gerai Saya').slice(0, 80),
      defaultOpeningFloat: clampNumber(Number(data.defaultOpeningFloat ?? 100), 0, 100000),
      defaultShift: VALID_SHIFTS.includes(data.defaultShift) ? data.defaultShift : 'Syif Malam',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveStallSettings(uid: string, settings: StallSettings): Promise<void> {
  const path = `stallSettings/${uid}`;
  try {
    await setDoc(doc(db, 'stallSettings', uid), {
      ownerId: uid,
      stallName: (settings.stallName.trim() || 'Gerai Saya').slice(0, 80),
      defaultOpeningFloat: clampNumber(settings.defaultOpeningFloat, 0, 100000),
      defaultShift: VALID_SHIFTS.includes(settings.defaultShift)
        ? settings.defaultShift
        : 'Syif Malam',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
