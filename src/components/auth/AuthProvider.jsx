"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPhoneNumber, signInWithPopup, signOut as firebaseSignOut } from "firebase/auth";
import { doc, getDoc, runTransaction, serverTimestamp, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      setProfileLoading(false);
      return undefined;
    }

    let current = true;
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setIsAdmin(false);
      setAuthReady(true);
      if (!nextUser) {
        if (current) setProfile(null);
        setProfileLoading(false);
        return;
      }

      setProfileLoading(true);
      try {
        const token = await nextUser.getIdToken();
        const sessionResponse = await globalThis.fetch("/api/auth/session", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
        const session = await sessionResponse.json();
        if (current) setIsAdmin(session.authenticated === true && session.isAdmin === true);
        const profileSnapshot = await getDoc(doc(db, "users", nextUser.uid));
        if (current) setProfile(profileSnapshot.exists() ? profileSnapshot.data() : null);
      } catch (error) {
        console.error("Profile load failed:", error);
        if (current) setProfile(null);
      } finally {
        if (current) setProfileLoading(false);
      }
    });
    return () => { current = false; unsubscribe(); };
  }, []);

  async function ensureProfile(signedInUser, defaults = {}) {
    const profileReference = doc(db, "users", signedInUser.uid);
    const profileSnapshot = await getDoc(profileReference);
    if (!profileSnapshot.exists()) await runTransaction(db, async (transaction) => {
      const latest = await transaction.get(profileReference);
      if (!latest.exists()) transaction.set(profileReference, {
        uid: signedInUser.uid, name: signedInUser.displayName || "", email: signedInUser.email || null,
        phone: signedInUser.phoneNumber || null, phoneNumber: signedInUser.phoneNumber || null,
        photoURL: signedInUser.photoURL || "", place: "", whatsapp: signedInUser.phoneNumber || defaults.whatsapp || "",
        profileComplete: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp()
      });
    });
    const latestProfile = await getDoc(profileReference);
    const data = latestProfile.data() || {};
    setUser(signedInUser);
    setProfile(data);
    return { user: signedInUser, profileComplete: Boolean(data.profileComplete), profile: data };
  }

  async function signInWithGoogle() {
    if (!auth || !db) throw new Error("Firebase is not configured yet.");
    const result = await signInWithPopup(auth, new GoogleAuthProvider());
    return ensureProfile(result.user);
  }

  async function sendPhoneCode(phoneNumber, appVerifier) {
    if (!auth || !db) throw new Error("Firebase is not configured yet.");
    return signInWithPhoneNumber(auth, phoneNumber, appVerifier);
  }

  async function confirmPhoneCode(confirmationResult, code) {
    if (!db) throw new Error("Firebase is not configured yet.");
    return ensureProfile((await confirmationResult.confirm(code)).user);
  }

  async function completeProfile({ name, place, whatsapp }) {
    if (!user) throw new Error("You must be signed in to complete your profile.");
    const profileData = { name: name.trim(), place: place.trim(), whatsapp, profileComplete: true, updatedAt: serverTimestamp() };
    try { await updateDoc(doc(db, "users", user.uid), profileData); } catch (error) { console.error("Profile save failed:", error); throw error; }
    setProfile((current) => ({ ...current, ...profileData, updatedAt: new Date(), profileComplete: true }));
  }

  async function updateProfile({ name, place, whatsapp }) {
    if (!user) throw new Error("You must be signed in to update your profile.");
    const profileData = {
      name: name.trim(),
      place: place.trim(),
      whatsapp: whatsapp.trim(),
      updatedAt: serverTimestamp()
    };
    try { await updateDoc(doc(db, "users", user.uid), profileData); } catch (error) { console.error("Profile update failed:", error); throw error; }
    setProfile((currentProfile) => ({ ...currentProfile, ...profileData, updatedAt: new Date() }));
  }

  const value = useMemo(() => ({ user, profile, isAdmin, authReady, profileLoading, loading: !authReady || profileLoading, profileComplete: Boolean(profile?.profileComplete), signInWithGoogle, sendPhoneCode, confirmPhoneCode, signOut: () => firebaseSignOut(auth), completeProfile, updateProfile }), [authReady, isAdmin, profile, profileLoading, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
