"use client";
/* global fetch */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { ArrowLeft, LoaderCircle, LogOut, ShieldCheck, ShieldX } from "lucide-react";
import { auth } from "@/lib/firebase";
import { ADMIN_HOME_PATH } from "@/lib/admin/routes";

function GoogleMark() {
  return <span aria-hidden="true" className="grid h-5 w-5 place-items-center rounded-full border border-[#dadce0] bg-white font-sans text-sm font-semibold text-[#4285f4]">G</span>;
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
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { Authorization: `Bearer ${idToken}` },
        credentials: "same-origin"
      });

      if (response.ok) {
        router.replace(ADMIN_HOME_PATH);
        router.refresh();
        return;
      }

      if (response.status === 403) {
        setStatus("denied");
        return;
      }

      setStatus("ready");
      setError("Unable to sign in. Please try again.");
    } catch {
      setStatus("ready");
      setError("Unable to sign in. Please try again.");
    }
  }, [router]);

  useEffect(() => {
    if (!auth) {
      setStatus("ready");
      setError("Unable to sign in. Please try again.");
      return undefined;
    }

    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (nextUser) establishAdminSession(nextUser);
      else setStatus("ready");
    });
  }, [establishAdminSession]);

  async function handleGoogleSignIn() {
    if (!auth) return;
    attemptedUid.current = "";
    setStatus("signing-in");
    setError("");
    try {
      const result = await signInWithPopup(auth, new GoogleAuthProvider());
      await establishAdminSession(result.user);
    } catch {
      setStatus("ready");
      setError("Unable to sign in. Please try again.");
    }
  }

  async function handleSignOut() {
    setStatus("signing-out");
    try { await fetch("/api/admin/session", { method: "DELETE", credentials: "same-origin" }); } catch {}
    if (auth) await signOut(auth);
    attemptedUid.current = "";
    setUser(null);
    setStatus("ready");
  }

  if (status === "checking") return <main className="grid min-h-svh place-items-center bg-white px-5"><LoaderCircle className="h-5 w-5 animate-spin text-primary" aria-label="Checking sign-in status" /></main>;

  if (status === "denied") {
    return <main className="grid min-h-svh place-items-center bg-white px-5 py-10"><section className="w-full max-w-[400px] text-center"><ShieldX className="mx-auto h-10 w-10 text-primary" aria-hidden="true" /><p className="mt-7 text-xs font-bold uppercase tracking-[.16em] text-muted-foreground">{siteName}</p><h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">Access denied</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">This account does not have permission to access the admin portal.</p>{user?.email ? <p className="mt-5 text-sm text-muted-foreground">Signed in as:<br /><span className="font-semibold text-foreground">{user.email}</span></p> : null}<div className="mt-8 grid gap-3"><button type="button" onClick={handleSignOut} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white transition hover:bg-primary-hover disabled:opacity-60" disabled={status === "signing-out"}><LogOut className="h-4 w-4" aria-hidden="true" />{status === "signing-out" ? "Signing out..." : "Sign out"}</button><Link href="/" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border px-5 text-sm font-bold text-foreground transition hover:bg-gray-50"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Return to website</Link></div></section></main>;
  }

  const busy = status === "signing-in";
  return <main className="grid min-h-svh place-items-center bg-white px-5 py-10"><section className="w-full max-w-[400px] rounded-2xl border border-border bg-white p-7 text-center sm:p-8"><ShieldCheck className="mx-auto h-8 w-8 text-primary" aria-hidden="true" /><p className="mt-6 text-xs font-bold uppercase tracking-[.16em] text-muted-foreground">{siteName}</p><h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">Admin Portal</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Sign in to manage your platform.</p><button type="button" onClick={handleGoogleSignIn} disabled={busy} className="mt-8 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#dadce0] bg-white px-5 text-sm font-bold text-[#202124] transition hover:bg-gray-50 disabled:cursor-wait disabled:opacity-60">{busy ? <><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />Signing in...</> : <><GoogleMark />Continue with Google</>}</button>{error ? <p className="mt-3 text-left text-xs leading-5 text-red-700" role="alert">{error}</p> : null}<div className="my-7 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />Authorized administrators only.<span className="h-px flex-1 bg-border" /></div><Link href="/" className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-bold text-primary hover:text-primary-hover"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Return to website</Link></section></main>;
}
