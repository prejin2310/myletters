"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

const AuthContext = createContext(null);
const protectedRoute = /^(?:\/account|\/dashboard|\/my-invitations|\/onboarding|\/customize|\/payment|\/publish)(?:\/|$)/;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const servicesRef = useRef(null);
  const loadingRef = useRef(null);

  const loadServices = useCallback(async () => {
    if (servicesRef.current) return servicesRef.current;
    if (!loadingRef.current) {
      loadingRef.current = Promise.all([import("@/lib/firebase"), import("firebase/auth"), import("firebase/firestore")]).then(([firebase, authSdk, firestore]) => {
        const services = { auth: firebase.auth, db: firebase.db, authSdk, firestore };
        servicesRef.current = services;
        return services;
      });
    }
    return loadingRef.current;
  }, []);

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};
    const start = async () => {
      try {
        const { auth, db, authSdk, firestore } = await loadServices();
        if (!auth || !db) { if (active) { setAuthReady(true); setProfileLoading(false); } return; }
        unsubscribe = authSdk.onAuthStateChanged(auth, async (nextUser) => {
          if (!active) return;
          setUser(nextUser);
          setAuthReady(true);
          if (!nextUser) { setProfile(null); setProfileLoading(false); return; }
          setProfileLoading(true);
          try {
            const snapshot = await firestore.getDoc(firestore.doc(db, "users", nextUser.uid));
            if (active) setProfile(snapshot.exists() ? snapshot.data() : null);
          } catch (error) {
            console.error("Profile load failed:", error);
            if (active) setProfile(null);
          } finally { if (active) setProfileLoading(false); }
        });
      } catch (error) {
        console.error("Authentication setup failed:", error);
        if (active) { setAuthReady(true); setProfileLoading(false); }
      }
    };
    const immediate = protectedRoute.test(globalThis.location.pathname);
    let idleId;
    let timer;
    if (immediate) start();
    else if ("requestIdleCallback" in globalThis) idleId = globalThis.requestIdleCallback(start, { timeout: 1600 });
    else timer = globalThis.setTimeout(start, 600);
    return () => { active = false; unsubscribe(); if (idleId) globalThis.cancelIdleCallback?.(idleId); if (timer) globalThis.clearTimeout(timer); };
  }, [loadServices]);

  const ensureProfile = useCallback(async (signedInUser, defaults = {}) => {
    const { db, firestore } = await loadServices();
    if (!db) throw new Error("Firebase is not configured yet.");
    const reference = firestore.doc(db, "users", signedInUser.uid);
    const snapshot = await firestore.getDoc(reference);
    if (!snapshot.exists()) await firestore.runTransaction(db, async (transaction) => {
      const latest = await transaction.get(reference);
      if (!latest.exists()) transaction.set(reference, { uid: signedInUser.uid, name: signedInUser.displayName || "", email: signedInUser.email || null, phone: signedInUser.phoneNumber || null, phoneNumber: signedInUser.phoneNumber || null, photoURL: signedInUser.photoURL || "", place: "", whatsapp: signedInUser.phoneNumber || defaults.whatsapp || "", profileComplete: false, createdAt: firestore.serverTimestamp(), updatedAt: firestore.serverTimestamp() });
    });
    const data = (await firestore.getDoc(reference)).data() || {};
    setUser(signedInUser); setProfile(data); setAuthReady(true); setProfileLoading(false);
    return { user: signedInUser, profileComplete: Boolean(data.profileComplete), profile: data };
  }, [loadServices]);

  const signInWithGoogle = useCallback(async () => {
    const { auth, db, authSdk } = await loadServices();
    if (!auth || !db) throw new Error("Firebase is not configured yet.");
    return ensureProfile((await authSdk.signInWithPopup(auth, new authSdk.GoogleAuthProvider())).user);
  }, [ensureProfile, loadServices]);
  const sendPhoneCode = useCallback(async (phoneNumber, appVerifier) => {
    const { auth, db, authSdk } = await loadServices();
    if (!auth || !db) throw new Error("Firebase is not configured yet.");
    return authSdk.signInWithPhoneNumber(auth, phoneNumber, appVerifier);
  }, [loadServices]);
  const confirmPhoneCode = useCallback(async (confirmationResult, code) => ensureProfile((await confirmationResult.confirm(code)).user), [ensureProfile]);
  const completeProfile = useCallback(async ({ name, place, whatsapp }) => {
    if (!user) throw new Error("You must be signed in to complete your profile.");
    const { db, firestore } = await loadServices();
    const data = { name: name.trim(), place: place.trim(), whatsapp, profileComplete: true, updatedAt: firestore.serverTimestamp() };
    await firestore.updateDoc(firestore.doc(db, "users", user.uid), data);
    setProfile((current) => ({ ...current, ...data, updatedAt: new Date(), profileComplete: true }));
  }, [loadServices, user]);
  const updateProfile = useCallback(async ({ name, place, whatsapp }) => {
    if (!user) throw new Error("You must be signed in to update your profile.");
    const { db, firestore } = await loadServices();
    const data = { name: name.trim(), place: place.trim(), whatsapp: whatsapp.trim(), updatedAt: firestore.serverTimestamp() };
    await firestore.updateDoc(firestore.doc(db, "users", user.uid), data);
    setProfile((current) => ({ ...current, ...data, updatedAt: new Date() }));
  }, [loadServices, user]);
  const signOut = useCallback(async () => { const { auth, authSdk } = await loadServices(); if (auth) await authSdk.signOut(auth); }, [loadServices]);

  const value = useMemo(() => ({ user, profile, authReady, profileLoading, loading: !authReady || profileLoading, profileComplete: Boolean(profile?.profileComplete), signInWithGoogle, sendPhoneCode, confirmPhoneCode, signOut, completeProfile, updateProfile }), [authReady, completeProfile, confirmPhoneCode, profile, profileLoading, sendPhoneCode, signInWithGoogle, signOut, updateProfile, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
