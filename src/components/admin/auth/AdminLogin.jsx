"use client";
/* global fetch */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { ArrowLeft, LoaderCircle, LockKeyhole, LogOut, ShieldCheck, ShieldX, Sparkles } from "lucide-react";
import { auth } from "@/lib/firebase";
import { ADMIN_HOME_PATH } from "@/lib/admin/routes";

function GoogleMark() {
  return <span aria-hidden="true" className="grid h-5 w-5 place-items-center rounded-full bg-white font-sans text-sm font-semibold text-[#4285f4] shadow-sm">G</span>;
}

function Brand({ siteName }) {
  return <Link href="/" className="inline-flex items-center gap-3 font-display text-2xl font-semibold tracking-[-.04em] text-primary-deep"><span className="grid h-9 w-9 place-items-center rounded-full bg-primary font-sans text-xs font-bold text-white shadow-[0_6px_16px_rgba(108,28,55,.22)]">M</span>{siteName}</Link>;
}

function LoginFrame({ children, siteName }) {
  return <main className="relative grid min-h-svh place-items-center overflow-hidden bg-[#fffafb] px-4 py-6 sm:p-8"><span aria-hidden="true" className="absolute -left-28 top-10 h-80 w-80 rounded-full bg-blush/50 blur-3xl" /><span aria-hidden="true" className="absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-rose/15 blur-3xl" /><section className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-border bg-white shadow-[0_28px_80px_rgba(108,28,55,.14)] lg:grid-cols-[.92fr_1.08fr]">{children}</section></main>;
}

function EditorialPanel({ siteName }) {
  return <aside className="relative hidden min-h-[38rem] overflow-hidden bg-primary p-10 text-white lg:flex lg:flex-col"><span aria-hidden="true" className="absolute -right-24 -top-20 h-72 w-72 rounded-full border border-white/20" /><span aria-hidden="true" className="absolute -bottom-28 -left-28 h-80 w-80 rounded-full border border-white/15" /><div className="relative z-10"><Link href="/" className="inline-flex items-center gap-3 font-display text-2xl font-semibold tracking-[-.04em]"><span className="grid h-9 w-9 place-items-center rounded-full border border-white/45 font-sans text-xs font-bold">M</span>{siteName}</Link></div><div className="relative z-10 my-auto"><p className="text-[10px] font-bold uppercase tracking-[.22em] text-blush">Private workspace</p><h1 className="mt-6 max-w-sm font-display text-6xl font-semibold leading-[.82] tracking-[-.065em]">Make every<br /><em className="font-normal text-blush">moment</em><br />matter.</h1><p className="mt-7 max-w-xs text-sm leading-6 text-white/75">A quiet place to manage the details behind celebrations made with care.</p></div><div className="relative z-10 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-blush"><Sparkles className="h-3.5 w-3.5" />Momentia studio</div></aside>;
}

export default function AdminLogin({ siteName }) {
  const router = useRouter();
  const attemptedUid = useRef("");
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("checking");
  const [error, setError] = useState("");

  const establishAdminSession = useCallback(async (firebaseUser) => {
    if (!firebaseUser || attemptedUid.current === firebaseUser.uid) return;
    attemptedUid.current = firebaseUser.uid;
    setUser(firebaseUser);
    setStatus("signing-in");
    setError("");
    try {
      const idToken = await firebaseUser.getIdToken();
      const response = await fetch("/api/admin/session", { method: "POST", headers: { Authorization: `Bearer ${idToken}` }, credentials: "same-origin" });
      if (response.ok) { router.replace(ADMIN_HOME_PATH); router.refresh(); return; }
      if (response.status === 403) { setStatus("denied"); return; }
      setStatus("ready"); setError("Unable to sign in. Please try again.");
    } catch { setStatus("ready"); setError("Unable to sign in. Please try again."); }
  }, [router]);

  useEffect(() => {
    if (!auth) { setStatus("ready"); setError("Unable to sign in. Please try again."); return undefined; }
    return onAuthStateChanged(auth, (nextUser) => { setUser(nextUser); if (nextUser) establishAdminSession(nextUser); else setStatus("ready"); });
  }, [establishAdminSession]);

  async function handleGoogleSignIn() {
    if (!auth) return;
    attemptedUid.current = ""; setStatus("signing-in"); setError("");
    try { const result = await signInWithPopup(auth, new GoogleAuthProvider()); await establishAdminSession(result.user); } catch { setStatus("ready"); setError("Unable to sign in. Please try again."); }
  }

  async function handleSignOut() {
    setStatus("signing-out");
    try { await fetch("/api/admin/session", { method: "DELETE", credentials: "same-origin" }); } catch {}
    if (auth) await signOut(auth);
    attemptedUid.current = ""; setUser(null); setStatus("ready");
  }

  if (status === "checking") return <main className="grid min-h-svh place-items-center bg-[#fffafb]"><LoaderCircle className="h-6 w-6 animate-spin text-primary" aria-label="Checking sign-in status" /></main>;

  if (status === "denied") return <LoginFrame siteName={siteName}><EditorialPanel siteName={siteName} /><div className="flex min-h-[38rem] flex-col justify-center px-6 py-12 text-center sm:px-12"><Brand siteName={siteName} /><div className="mx-auto mt-12 max-w-sm"><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-blush-soft text-primary"><ShieldX className="h-7 w-7" /></span><p className="mt-7 text-[10px] font-bold uppercase tracking-[.2em] text-primary">Restricted area</p><h1 className="mt-3 font-display text-5xl font-semibold leading-none tracking-[-.05em] text-primary-deep">Access denied</h1><p className="mt-4 text-sm leading-6 text-muted-foreground">This Google account does not have permission to access the admin portal.</p>{user?.email ? <p className="mt-5 text-sm text-muted-foreground">Signed in as<br /><span className="font-semibold text-foreground">{user.email}</span></p> : null}<div className="mt-8 grid gap-3"><button type="button" onClick={handleSignOut} disabled={status === "signing-out"} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-white transition hover:bg-primary-hover disabled:opacity-60"><LogOut className="h-4 w-4" />{status === "signing-out" ? "Signing out..." : "Sign out"}</button><Link href="/" className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-bold text-primary hover:text-primary-hover"><ArrowLeft className="h-4 w-4" />Return to website</Link></div></div></div></LoginFrame>;

  const busy = status === "signing-in";
  return <LoginFrame siteName={siteName}><EditorialPanel siteName={siteName} /><div className="flex min-h-[38rem] flex-col px-6 py-7 sm:px-12 sm:py-10"><header className="flex items-center justify-between"><Brand siteName={siteName} /><Link href="/" className="text-[10px] font-bold uppercase tracking-[.16em] text-primary hover:text-primary-hover">Back home</Link></header><div className="my-auto max-w-sm py-12"><div className="flex h-11 w-11 items-center justify-center rounded-full bg-blush-soft text-primary"><LockKeyhole className="h-5 w-5" /></div><p className="mt-7 text-[10px] font-bold uppercase tracking-[.2em] text-primary">Admin access</p><h1 className="mt-3 font-display text-5xl font-semibold leading-[.84] tracking-[-.06em] text-primary-deep">Welcome<br /><em className="font-normal text-primary">back.</em></h1><p className="mt-5 max-w-xs text-sm leading-6 text-muted-foreground">Sign in with the Google account authorized for your Momentia workspace.</p><button type="button" onClick={handleGoogleSignIn} disabled={busy} className="mt-9 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-border bg-white px-5 text-sm font-bold text-foreground shadow-[0_8px_20px_rgba(108,28,55,.06)] transition hover:border-blush hover:bg-blush-soft disabled:cursor-wait disabled:opacity-60">{busy ? <><LoaderCircle className="h-4 w-4 animate-spin" />Signing in...</> : <><GoogleMark />Continue with Google</>}</button>{error ? <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p> : null}<p className="mt-7 flex items-center gap-2 text-[11px] leading-5 text-muted-foreground"><ShieldCheck className="h-4 w-4 shrink-0 text-primary" />Protected workspace for authorized administrators only.</p></div><p className="border-t border-border pt-4 text-[11px] text-muted-foreground">Momentia · Made for moments.</p></div></LoginFrame>;
}
