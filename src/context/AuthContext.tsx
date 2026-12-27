import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import {
  OptimizationRecordDoc,
  SavedPresetDoc,
  SiteSeoConfigDoc,
  UserProfileDoc,
  checkIsAdminUser,
  createUserPreset,
  deleteHistoryEntry,
  deleteUserPreset,
  ensureUserProfile,
  getSiteSeoConfig,
  listOptimizationHistory,
  listUserPresets,
  recordOptimization,
  updateUserDefaults,
} from '../services/firestoreService';
import { FitMode, OutputFormat } from '../types/image';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  authError: string | null;
  isSigningIn: boolean;
  profile: UserProfileDoc | null;
  savedPresets: SavedPresetDoc[];
  history: OptimizationRecordDoc[];
  seoConfig: SiteSeoConfigDoc | null;
  isLoadingUserData: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  savePreset: (preset: {
    name: string;
    width: number;
    height: number;
    format: OutputFormat;
    quality: number;
    fitMode: FitMode;
  }) => Promise<SavedPresetDoc>;
  removePreset: (presetId: string) => Promise<void>;
  logOptimization: (entry: {
    filename: string;
    originalWidth: number;
    originalHeight: number;
    outputWidth: number;
    outputHeight: number;
    originalSize: number;
    outputSize: number;
    outputFormat: OutputFormat;
  }) => Promise<void>;
  removeHistoryItem: (entryId: string) => Promise<void>;
  saveUserDefaults: (updates: {
    displayName: string;
    defaultFormat: OutputFormat;
    defaultQuality: number;
  }) => Promise<void>;
  updateLocalSeoConfig: (config: SiteSeoConfigDoc) => void;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);

  const [profile, setProfile] = useState<UserProfileDoc | null>(null);
  const [savedPresets, setSavedPresets] = useState<SavedPresetDoc[]>([]);
  const [history, setHistory] = useState<OptimizationRecordDoc[]>([]);
  const [seoConfig, setSeoConfig] = useState<SiteSeoConfigDoc | null>(null);
  const [isLoadingUserData, setIsLoadingUserData] = useState<boolean>(false);

  // Load public SEO configuration from Firestore on mount
  useEffect(() => {
    let cancelled = false;
    void getSiteSeoConfig()
      .then((cfg) => {
        if (!cancelled && cfg) {
          setSeoConfig(cfg);
        }
      })
      .catch((err) => {
        console.error('Failed to read siteConfig/seo:', err);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Apply SEO configuration dynamically to document <head>
  useEffect(() => {
    if (!seoConfig) return;
    document.title = seoConfig.seoTitle;

    const setMeta = (selector: string, createAttr: [string, string], content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(createAttr[0], createAttr[1]);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    setMeta('meta[name="description"]', ['name', 'description'], seoConfig.seoDescription);
    setMeta('meta[property="og:title"]', ['property', 'og:title'], seoConfig.seoTitle);
    setMeta('meta[property="og:description"]', ['property', 'og:description'], seoConfig.seoDescription);
    setMeta('meta[name="twitter:title"]', ['name', 'twitter:title'], seoConfig.seoTitle);
    setMeta('meta[name="twitter:description"]', ['name', 'twitter:description'], seoConfig.seoDescription);
    setMeta(
      'meta[name="robots"]',
      ['name', 'robots'],
      seoConfig.allowIndexing ? 'index, follow' : 'noindex, nofollow'
    );

    if (seoConfig.googleSiteVerification) {
      setMeta(
        'meta[name="google-site-verification"]',
        ['name', 'google-site-verification'],
        seoConfig.googleSiteVerification
      );
    }

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    try {
      const canonicalUrl = new URL(seoConfig.canonicalUrl, window.location.origin);
      if (canonicalUrl.protocol === 'http:' || canonicalUrl.protocol === 'https:') {
        canonical.href = canonicalUrl.href;
      } else {
        canonical.href = window.location.origin + '/';
      }
    } catch {
      canonical.href = window.location.origin + '/';
    }
  }, [seoConfig]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setProfile(null);
      setSavedPresets([]);
      setHistory([]);
      setIsAdmin(false);
      setIsLoadingUserData(false);
      return;
    }

    let cancelled = false;
    setIsLoadingUserData(true);

    const syncUserData = async () => {
      try {
        const [ensured, presetsList, historyList, adminStatus] = await Promise.all([
          ensureUserProfile({
            uid: user.uid,
            displayName: user.displayName || user.email?.split('@')[0] || 'CrispScale User',
            email: user.email,
          }),
          listUserPresets(user.uid),
          listOptimizationHistory(user.uid),
          checkIsAdminUser(user.uid, user.email, user.emailVerified),
        ]);
        if (!cancelled) {
          setProfile(ensured);
          setSavedPresets(presetsList);
          setHistory(historyList);
          setIsAdmin(adminStatus);
        }
      } catch (err) {
        if (!cancelled) {
          setAuthError(
            err instanceof Error ? err.message : 'Unable to sync account data.'
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoadingUserData(false);
        }
      }
    };

    void syncUserData();

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') {
        setAuthError(null);
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Popup was blocked by your browser. Please allow popups to sign in with Google.');
      } else {
        setAuthError(
          err instanceof Error ? err.message : 'Unable to sign in with Google.'
        );
      }
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const savePreset = useCallback(
    async (preset: {
      name: string;
      width: number;
      height: number;
      format: OutputFormat;
      quality: number;
      fitMode: FitMode;
    }) => {
      if (!user) {
        throw new Error('Sign in with Google to save custom presets.');
      }
      const created = await createUserPreset(user.uid, preset);
      setSavedPresets((prev) => [created, ...prev].slice(0, 30));
      return created;
    },
    [user]
  );

  const removePreset = useCallback(
    async (presetId: string) => {
      if (!user) return;
      await deleteUserPreset(user.uid, presetId);
      setSavedPresets((prev) => prev.filter((item) => item.id !== presetId));
    },
    [user]
  );

  const logOptimization = useCallback(
    async (entry: {
      filename: string;
      originalWidth: number;
      originalHeight: number;
      outputWidth: number;
      outputHeight: number;
      originalSize: number;
      outputSize: number;
      outputFormat: OutputFormat;
    }) => {
      if (!user) return;
      const created = await recordOptimization(user.uid, entry);
      setHistory((prev) => [created, ...prev].slice(0, 25));
      const delta = Math.max(0, entry.originalSize - entry.outputSize);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              totalBytesSaved: prev.totalBytesSaved + delta,
              totalImagesOptimized: prev.totalImagesOptimized + 1,
            }
          : prev
      );
    },
    [user]
  );

  const removeHistoryItem = useCallback(
    async (entryId: string) => {
      if (!user) return;
      await deleteHistoryEntry(user.uid, entryId);
      setHistory((prev) => prev.filter((item) => item.id !== entryId));
    },
    [user]
  );

  const saveUserDefaults = useCallback(
    async (updates: {
      displayName: string;
      defaultFormat: OutputFormat;
      defaultQuality: number;
    }) => {
      if (!user) return;
      await updateUserDefaults(user.uid, updates);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              displayName: updates.displayName,
              defaultFormat: updates.defaultFormat,
              defaultQuality: updates.defaultQuality,
            }
          : prev
      );
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        authError,
        isSigningIn,
        profile,
        savedPresets,
        history,
        seoConfig,
        isLoadingUserData,
        signInWithGoogle,
        logout,
        savePreset,
        removePreset,
        logOptimization,
        removeHistoryItem,
        saveUserDefaults,
        updateLocalSeoConfig: (config) => setSeoConfig(config),
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
