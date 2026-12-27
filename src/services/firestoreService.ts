import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import { FitMode, OutputFormat } from '../types/image';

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
  path: string | null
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

export interface UserProfileDoc {
  uid: string;
  displayName: string;
  defaultFormat: OutputFormat;
  defaultQuality: number;
  totalBytesSaved: number;
  totalImagesOptimized: number;
}

export interface SavedPresetDoc {
  id: string;
  ownerId: string;
  name: string;
  width: number;
  height: number;
  format: OutputFormat;
  quality: number;
  fitMode: FitMode;
  createdAtMs: number;
}

export interface OptimizationRecordDoc {
  id: string;
  ownerId: string;
  filename: string;
  originalWidth: number;
  originalHeight: number;
  outputWidth: number;
  outputHeight: number;
  originalSize: number;
  outputSize: number;
  outputFormat: OutputFormat;
  createdAtMs: number;
}

export interface GlobalInquiryDoc {
  id: string;
  ownerId: string;
  name: string;
  topic: 'General Feedback' | 'Preset Request' | 'Bug Report' | 'Privacy Inquiry';
  message: string;
  status: 'open' | 'resolved';
  adminNote?: string;
  createdAtMs: number;
}

export interface SiteSeoConfigDoc {
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  googleSiteVerification: string;
  allowIndexing: boolean;
}

export interface AdminMemberDoc {
  uid: string;
  grantedBy: string;
  createdAtMs: number;
}

const clamp = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(val)));

const sanitizeText = (text: string, maxLen: number, fallback = 'Untitled') => {
  const trimmed = text.trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : fallback;
};

export const BOOTSTRAPPED_ADMIN_EMAIL = 'rajeshkolhe766@gmail.com';

export async function checkIsAdminUser(uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  if (!emailVerified) return false;
  if (email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) {
    return true;
  }
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function ensureUserProfile(params: {
  uid: string;
  displayName: string;
  email: string | null;
}): Promise<UserProfileDoc> {
  const userPath = `users/${params.uid}`;
  const privatePath = `users/${params.uid}/private/info`;

  try {
    const userRef = doc(db, 'users', params.uid);
    const snap = await getDoc(userRef);

    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: data.uid,
        displayName: data.displayName,
        defaultFormat: data.defaultFormat,
        defaultQuality: data.defaultQuality,
        totalBytesSaved: Number(data.totalBytesSaved ?? 0),
        totalImagesOptimized: Number(data.totalImagesOptimized ?? 0),
      };
    }

    const safeName = sanitizeText(params.displayName || 'CrispScale User', 100);
    const safeEmail = sanitizeText(params.email || 'user@example.com', 254);

    const batch = writeBatch(db);
    batch.set(userRef, {
      uid: params.uid,
      displayName: safeName,
      defaultFormat: 'image/webp' as OutputFormat,
      defaultQuality: 85,
      totalBytesSaved: 0,
      totalImagesOptimized: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const privateRef = doc(db, 'users', params.uid, 'private', 'info');
    batch.set(privateRef, {
      uid: params.uid,
      email: safeEmail,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    return {
      uid: params.uid,
      displayName: safeName,
      defaultFormat: 'image/webp',
      defaultQuality: 85,
      totalBytesSaved: 0,
      totalImagesOptimized: 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${userPath} & ${privatePath}`);
  }
}

export async function updateUserDefaults(
  uid: string,
  updates: {
    displayName: string;
    defaultFormat: OutputFormat;
    defaultQuality: number;
  }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: sanitizeText(updates.displayName, 100, 'CrispScale User'),
      defaultFormat: updates.defaultFormat,
      defaultQuality: clamp(updates.defaultQuality, 10, 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listUserPresets(uid: string): Promise<SavedPresetDoc[]> {
  const path = `users/${uid}/presets`;
  try {
    const q = query(
      collection(db, 'users', uid, 'presets'),
      where('ownerId', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: data.ownerId,
          name: data.name,
          width: Number(data.width),
          height: Number(data.height),
          format: data.format as OutputFormat,
          quality: Number(data.quality),
          fitMode: data.fitMode as FitMode,
          createdAtMs: data.createdAt?.toMillis?.() ?? Date.now(),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createUserPreset(
  uid: string,
  preset: {
    name: string;
    width: number;
    height: number;
    format: OutputFormat;
    quality: number;
    fitMode: FitMode;
  }
): Promise<SavedPresetDoc> {
  const path = `users/${uid}/presets`;
  try {
    const colRef = collection(db, 'users', uid, 'presets');
    const newRef = doc(colRef);
    const cleanName = sanitizeText(preset.name, 60, 'Custom Preset');
    const cleanWidth = clamp(preset.width, 1, 10000);
    const cleanHeight = clamp(preset.height, 1, 10000);
    const cleanQuality = clamp(preset.quality, 10, 100);

    const batch = writeBatch(db);
    batch.set(newRef, {
      ownerId: uid,
      name: cleanName,
      width: cleanWidth,
      height: cleanHeight,
      format: preset.format,
      quality: cleanQuality,
      fitMode: preset.fitMode,
      createdAt: serverTimestamp(),
    });
    await batch.commit();

    return {
      id: newRef.id,
      ownerId: uid,
      name: cleanName,
      width: cleanWidth,
      height: cleanHeight,
      format: preset.format,
      quality: cleanQuality,
      fitMode: preset.fitMode,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteUserPreset(uid: string, presetId: string): Promise<void> {
  const path = `users/${uid}/presets/${presetId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'presets', presetId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listOptimizationHistory(uid: string): Promise<OptimizationRecordDoc[]> {
  const path = `users/${uid}/history`;
  try {
    const q = query(
      collection(db, 'users', uid, 'history'),
      where('ownerId', '==', uid),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: data.ownerId,
          filename: data.filename,
          originalWidth: Number(data.originalWidth),
          originalHeight: Number(data.originalHeight),
          outputWidth: Number(data.outputWidth),
          outputHeight: Number(data.outputHeight),
          originalSize: Number(data.originalSize),
          outputSize: Number(data.outputSize),
          outputFormat: data.outputFormat as OutputFormat,
          createdAtMs: data.createdAt?.toMillis?.() ?? Date.now(),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordOptimization(
  uid: string,
  entry: {
    filename: string;
    originalWidth: number;
    originalHeight: number;
    outputWidth: number;
    outputHeight: number;
    originalSize: number;
    outputSize: number;
    outputFormat: OutputFormat;
  }
): Promise<OptimizationRecordDoc> {
  const path = `users/${uid}/history`;
  try {
    const historyRef = doc(collection(db, 'users', uid, 'history'));
    const userRef = doc(db, 'users', uid);
    const cleanFilename = sanitizeText(entry.filename, 180, 'image');
    const origSize = Math.max(0, Math.round(entry.originalSize));
    const outSize = Math.max(0, Math.round(entry.outputSize));
    const savedDelta = Math.max(0, origSize - outSize);

    const batch = writeBatch(db);
    batch.set(historyRef, {
      ownerId: uid,
      filename: cleanFilename,
      originalWidth: clamp(entry.originalWidth, 1, 10000),
      originalHeight: clamp(entry.originalHeight, 1, 10000),
      outputWidth: clamp(entry.outputWidth, 1, 10000),
      outputHeight: clamp(entry.outputHeight, 1, 10000),
      originalSize: origSize,
      outputSize: outSize,
      outputFormat: entry.outputFormat,
      createdAt: serverTimestamp(),
    });
    batch.update(userRef, {
      totalBytesSaved: increment(savedDelta),
      totalImagesOptimized: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    return {
      id: historyRef.id,
      ownerId: uid,
      filename: cleanFilename,
      originalWidth: clamp(entry.originalWidth, 1, 10000),
      originalHeight: clamp(entry.originalHeight, 1, 10000),
      outputWidth: clamp(entry.outputWidth, 1, 10000),
      outputHeight: clamp(entry.outputHeight, 1, 10000),
      originalSize: origSize,
      outputSize: outSize,
      outputFormat: entry.outputFormat,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteHistoryEntry(uid: string, entryId: string): Promise<void> {
  const path = `users/${uid}/history/${entryId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'history', entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitContactInquiry(
  uid: string,
  inquiry: {
    name: string;
    topic: 'General Feedback' | 'Preset Request' | 'Bug Report' | 'Privacy Inquiry';
    message: string;
  }
): Promise<void> {
  const path = `inquiries`;
  try {
    const userInquiryRef = doc(collection(db, 'users', uid, 'inquiries'));
    const globalInquiryRef = doc(collection(db, 'inquiries'));
    const cleanName = sanitizeText(inquiry.name, 100, 'Anonymous');
    const cleanMessage = inquiry.message.trim().slice(0, 2000);

    const batch = writeBatch(db);
    batch.set(userInquiryRef, {
      ownerId: uid,
      name: cleanName,
      topic: inquiry.topic,
      message: cleanMessage,
      createdAt: serverTimestamp(),
    });
    batch.set(globalInquiryRef, {
      ownerId: uid,
      name: cleanName,
      topic: inquiry.topic,
      message: cleanMessage,
      status: 'open',
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// -----------------------------------------------------------------------------
// Public SEO Config & Admin Management
// -----------------------------------------------------------------------------

export async function getSiteSeoConfig(): Promise<SiteSeoConfigDoc | null> {
  const path = 'siteConfig/seo';
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'seo'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      seoTitle: data.seoTitle,
      seoDescription: data.seoDescription,
      canonicalUrl: data.canonicalUrl,
      googleSiteVerification: data.googleSiteVerification ?? '',
      allowIndexing: Boolean(data.allowIndexing),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSiteSeoConfig(
  adminUid: string,
  config: SiteSeoConfigDoc
): Promise<void> {
  const path = 'siteConfig/seo';
  try {
    await setDoc(doc(db, 'siteConfig', 'seo'), {
      seoTitle: sanitizeText(config.seoTitle, 80, 'CrispScale – Online Image Resizer'),
      seoDescription: sanitizeText(
        config.seoDescription,
        200,
        'Resize, compress, and convert JPG, PNG, and WEBP images directly in your browser.'
      ),
      canonicalUrl: sanitizeText(
        config.canonicalUrl,
        250,
        window.location.origin + '/'
      ),
      googleSiteVerification: config.googleSiteVerification.trim().slice(0, 120),
      allowIndexing: Boolean(config.allowIndexing),
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listAllUsersForAdmin(): Promise<UserProfileDoc[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          uid: data.uid,
          displayName: data.displayName,
          defaultFormat: data.defaultFormat as OutputFormat,
          defaultQuality: Number(data.defaultQuality ?? 85),
          totalBytesSaved: Number(data.totalBytesSaved ?? 0),
          totalImagesOptimized: Number(data.totalImagesOptimized ?? 0),
        };
      })
      .sort((a, b) => b.totalImagesOptimized - a.totalImagesOptimized);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllInquiriesForAdmin(): Promise<GlobalInquiryDoc[]> {
  const path = 'inquiries';
  try {
    const q = query(collection(db, 'inquiries'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: data.ownerId,
          name: data.name,
          topic: data.topic,
          message: data.message,
          status: data.status as 'open' | 'resolved',
          adminNote: data.adminNote ?? '',
          createdAtMs: data.createdAt?.toMillis?.() ?? Date.now(),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiryStatus(
  inquiryId: string,
  status: 'open' | 'resolved',
  adminNote: string
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status,
      adminNote: adminNote.trim().slice(0, 500),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryForAdmin(inquiryId: string): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listAdminMembers(): Promise<AdminMemberDoc[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, 'admins'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: data.uid,
        grantedBy: data.grantedBy,
        createdAtMs: data.createdAt?.toMillis?.() ?? Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminMember(grantedByUid: string, targetUid: string): Promise<AdminMemberDoc> {
  const cleanUid = targetUid.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) {
    throw new Error('Invalid Firebase UID format.');
  }
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      grantedBy: grantedByUid,
      createdAt: serverTimestamp(),
    });
    return {
      uid: cleanUid,
      grantedBy: grantedByUid,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminMember(targetUid: string): Promise<void> {
  const path = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
