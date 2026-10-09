"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RecaptchaVerifier } from "firebase/auth";
import { useAuth } from "@/components/auth/AuthProvider";
import { getUserFacingError, normalizeIndianPhone } from "@/lib/userErrors";
import { auth } from "@/lib/firebase";
import { useToast } from "@/components/ui/ToastProvider";

function safeReturnTo(value) { return value && value.startsWith("/") && !value.startsWith("//") ? value : "/"; }

function Spinner() {
  return <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle className="opacity-25" cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" /><path className="opacity-90" d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>;
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signInWithGoogle, sendPhoneCode, confirmPhoneCode } = useAuth();
  const toast = useToast();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const verifier = useRef(null);
  useEffect(() => () => { verifier.current?.clear(); }, []);
  const returnTo = safeReturnTo(searchParams.get("returnTo"));

  async function handleGoogleSignIn() {
    setBusy(true); setError("");
    try { const result = await signInWithGoogle(); router.replace(result.profileComplete ? returnTo : `/onboarding?returnTo=${encodeURIComponent(returnTo)}`); router.refresh(); }
    catch (signInError) { const message = getUserFacingError(signInError, "sign-in"); setError(message); toast.error(message, "Sign-in unavailable"); setBusy(false); }
  }

  async function handleSendCode() {
    const normalized = normalizeIndianPhone(phone);
    if (!normalized) { setError("Enter a valid 10-digit mobile number."); return; }
    setBusy(true); setError("");
    try {
      verifier.current?.clear();
      verifier.current = new RecaptchaVerifier(auth, "login-phone-recaptcha", { size: "invisible", callback: () => {} });
      await verifier.current.render();
      setConfirmation(await sendPhoneCode(normalized, verifier.current));
    } catch (phoneError) { verifier.current?.clear(); verifier.current = null; setError(getUserFacingError(phoneError, "sign-in")); }
    finally { setBusy(false); }
  }

  async function handleVerifyCode() {
    if (code.length !== 6 || !confirmation) { setError("Enter the 6-digit verification code."); return; }
    setBusy(true); setError("");
    try { const result = await confirmPhoneCode(confirmation, code); verifier.current?.clear(); router.replace(result.profileComplete ? returnTo : `/onboarding?returnTo=${encodeURIComponent(returnTo)}`); router.refresh(); }
    catch (phoneError) { setError(getUserFacingError(phoneError, "sign-in")); setBusy(false); }
  }

  return <><button type="button" onClick={handleGoogleSignIn} disabled={busy} aria-busy={busy} className="flex min-h-13 w-full items-center justify-center gap-3 rounded-xl bg-primary px-5 text-sm font-bold text-white transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60">{busy ? <><Spinner />Connecting securely...</> : <><span className="grid h-7 w-7 place-items-center rounded-full bg-white font-extrabold text-[#4285f4]">G</span>Continue with Google</>}</button><div className="my-6 flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>{confirmation ? <><input className="min-h-12 w-full rounded-xl border border-input px-4 text-center text-lg tracking-[.4em]" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit code" /><button type="button" onClick={handleVerifyCode} disabled={busy} aria-busy={busy} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-primary px-5 text-sm font-bold text-primary disabled:opacity-60">{busy && <Spinner />}{busy ? "Verifying..." : "Verify & continue"}</button></> : <><div className="flex gap-2"><span className="grid w-16 shrink-0 place-items-center rounded-xl border border-input bg-blush-soft text-sm text-primary">+91</span><input className="min-h-12 w-full rounded-xl border border-input px-4 text-sm" value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))} inputMode="numeric" autoComplete="tel" placeholder="98765 43210" /></div><button type="button" onClick={handleSendCode} disabled={busy} aria-busy={busy} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-primary px-5 text-sm font-bold text-primary disabled:opacity-60">{busy && <Spinner />}{busy ? "Sending code..." : "Continue with phone"}</button></>}<div id="login-phone-recaptcha" />{error ? <p className="mt-3 text-xs leading-5 text-red-700" role="alert">{error}</p> : null}</>;
}
