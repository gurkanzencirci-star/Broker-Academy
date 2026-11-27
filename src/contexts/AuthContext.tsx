import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  User,
  deleteUser,
  onAuthStateChanged,
  reauthenticateWithPopup,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';

export type FavoriteMarketOption =
  | 'Kripto'
  | 'BIST 100'
  | 'ABD Hisse'
  | 'Emtia & Altın'
  | 'Forex';

export type ExperienceLevelOption =
  | 'Başlangıç'
  | 'Orta Düzey'
  | 'İleri Düzey'
  | 'Kurumsal';

export interface MemberProfile {
  uid: string;
  email: string;
  displayName: string;
  username: string;
  bio: string;
  holdingName: string;
  favoriteMarket: FavoriteMarketOption;
  experienceLevel: ExperienceLevelOption;
  avatarColor: string;
  photoURL?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SaveProfilePayload {
  displayName: string;
  username: string;
  bio: string;
  holdingName: string;
  favoriteMarket: FavoriteMarketOption;
  experienceLevel: ExperienceLevelOption;
  avatarColor: string;
  rankTitle: string;
  level: number;
}

export const MASTER_ADMIN_EMAIL = 'zencirci1925@gmail.com';

interface AuthContextValue {
  user: User | null;
  profile: MemberProfile | null;
  isMasterAdmin: boolean;
  authReady: boolean;
  authLoading: boolean;
  needsRegistration: boolean;
  authError: string | null;
  profileModalOpen: boolean;
  setProfileModalOpen: (open: boolean) => void;
  signInWithGoogle: () => Promise<void>;
  saveMemberProfile: (payload: SaveProfilePayload) => Promise<boolean>;
  deleteMemberAccount: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const sanitizeUsername = (raw: string, fallbackUid: string): string => {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_.]/g, '')
    .slice(0, 24);
  if (cleaned.length >= 3) return cleaned;
  return `broker_${fallbackUid.slice(0, 6).toLowerCase()}`;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [needsRegistration, setNeedsRegistration] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const loadUserProfile = useCallback(async (firebaseUser: User) => {
    const userPath = `users/${firebaseUser.uid}`;
    try {
      const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (snap.exists()) {
        const data = snap.data() as MemberProfile;
        setProfile(data);
        setNeedsRegistration(false);
      } else {
        setProfile(null);
        setNeedsRegistration(true);
        setProfileModalOpen(true);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, userPath);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          await loadUserProfile(nextUser);
        } catch (err) {
          console.error('Profil yükleme hatası:', err);
        }
      } else {
        setProfile(null);
        setNeedsRegistration(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [loadUserProfile]);

  const signInWithGoogle = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        await loadUserProfile(result.user);
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Google giriş penceresi kapatıldı.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Tarayıcı açılır pencereyi engelledi. Lütfen popup izni verin.');
      } else {
        setAuthError('Google ile giriş yapılamadı. Lütfen tekrar deneyin.');
      }
    } finally {
      setAuthLoading(false);
    }
  }, [loadUserProfile]);

  const saveMemberProfile = useCallback(
    async (payload: SaveProfilePayload): Promise<boolean> => {
      if (!user) return false;
      setAuthLoading(true);
      setAuthError(null);

      const safeDisplayName = payload.displayName.trim().slice(0, 60);
      const safeUsername = sanitizeUsername(payload.username, user.uid);
      const safeHolding = payload.holdingName.trim().slice(0, 60);
      const safeBio = payload.bio.trim().slice(0, 240);
      const safeColor = payload.avatarColor.trim().slice(0, 20) || '#FCD535';
      const safeEmail = user.email || `${safeUsername}@brokeracademy.app`;
      const photoURL = (user.photoURL || '').slice(0, 500);

      if (safeDisplayName.length < 2) {
        setAuthError('Görünen ad en az 2 karakter olmalıdır.');
        setAuthLoading(false);
        return false;
      }
      if (safeHolding.length < 2) {
        setAuthError('Holding adı en az 2 karakter olmalıdır.');
        setAuthLoading(false);
        return false;
      }

      const userRef = doc(db, 'users', user.uid);
      const publicRef = doc(db, 'publicProfiles', user.uid);

      try {
        const existingSnap = await getDoc(userRef);
        if (existingSnap.exists()) {
          await updateDoc(userRef, {
            displayName: safeDisplayName,
            username: safeUsername,
            bio: safeBio,
            holdingName: safeHolding,
            favoriteMarket: payload.favoriteMarket,
            experienceLevel: payload.experienceLevel,
            avatarColor: safeColor,
            ...(photoURL ? { photoURL } : {}),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(userRef, {
            uid: user.uid,
            email: safeEmail,
            displayName: safeDisplayName,
            username: safeUsername,
            bio: safeBio,
            holdingName: safeHolding,
            favoriteMarket: payload.favoriteMarket,
            experienceLevel: payload.experienceLevel,
            avatarColor: safeColor,
            ...(photoURL ? { photoURL } : {}),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        const publicSnap = await getDoc(publicRef);
        const publicPayload = {
          uid: user.uid,
          displayName: safeDisplayName,
          username: safeUsername,
          bio: safeBio,
          holdingName: safeHolding,
          favoriteMarket: payload.favoriteMarket,
          avatarColor: safeColor,
          ...(photoURL ? { photoURL } : {}),
          rankTitle: payload.rankTitle.slice(0, 60) || 'Stajyer Analist',
          level: Math.max(1, Math.min(99, Math.round(payload.level || 1))),
          visibility: 'public' as const,
          updatedAt: serverTimestamp(),
        };

        if (publicSnap.exists()) {
          await updateDoc(publicRef, {
            displayName: publicPayload.displayName,
            username: publicPayload.username,
            bio: publicPayload.bio,
            holdingName: publicPayload.holdingName,
            favoriteMarket: publicPayload.favoriteMarket,
            avatarColor: publicPayload.avatarColor,
            ...(photoURL ? { photoURL } : {}),
            rankTitle: publicPayload.rankTitle,
            level: publicPayload.level,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(publicRef, publicPayload);
        }

        setProfile({
          uid: user.uid,
          email: safeEmail,
          displayName: safeDisplayName,
          username: safeUsername,
          bio: safeBio,
          holdingName: safeHolding,
          favoriteMarket: payload.favoriteMarket,
          experienceLevel: payload.experienceLevel,
          avatarColor: safeColor,
          ...(photoURL ? { photoURL } : {}),
        });
        setNeedsRegistration(false);
        setAuthLoading(false);
        return true;
      } catch (err) {
        setAuthLoading(false);
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
        return false;
      }
    },
    [user]
  );

  const deleteMemberAccount = useCallback(async (): Promise<boolean> => {
    if (!user) return false;
    setAuthLoading(true);
    setAuthError(null);
    const uid = user.uid;
    try {
      // 1. Delete user profile documents in Firestore (owner-only verified)
      await Promise.allSettled([
        deleteDoc(doc(db, 'users', uid)),
        deleteDoc(doc(db, 'publicProfiles', uid)),
      ]);

      // 2. Delete Firebase Auth account (handle recent-login requirement smoothly)
      try {
        await deleteUser(user);
      } catch (authErr: unknown) {
        const code = (authErr as { code?: string })?.code ?? '';
        if (code === 'auth/requires-recent-login') {
          await reauthenticateWithPopup(user, googleProvider);
          await deleteUser(user);
        } else {
          throw authErr;
        }
      }

      setProfile(null);
      setNeedsRegistration(false);
      setProfileModalOpen(false);
      setAuthLoading(false);
      return true;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Hesap silme doğrulama penceresi kapatıldı.');
      } else {
        setAuthError('Hesap silinirken bir hata oluştu. Lütfen tekrar deneyin.');
      }
      setAuthLoading(false);
      return false;
    }
  }, [user]);

  const signOutUser = useCallback(async () => {
    setAuthLoading(true);
    try {
      await signOut(auth);
      setProfile(null);
      setNeedsRegistration(false);
      setProfileModalOpen(false);
    } catch {
      setAuthError('Çıkış yapılırken bir hata oluştu.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const isMasterAdmin = Boolean(
    user?.email && user.email.trim().toLowerCase() === MASTER_ADMIN_EMAIL
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isMasterAdmin,
        authReady,
        authLoading,
        needsRegistration,
        authError,
        profileModalOpen,
        setProfileModalOpen,
        signInWithGoogle,
        saveMemberProfile,
        deleteMemberAccount,
        signOutUser,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
