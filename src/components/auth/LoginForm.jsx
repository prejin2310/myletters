"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { getUserFacingError } from "@/lib/userErrors";
import { useToast } from "@/components/ui/ToastProvider";

function safeReturnTo(value) { return value && value.startsWith("/") && !value.startsWith("//") ? value : "/customize"; }

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signInWithGoogle } = useAuth();
  const toast = useToast();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const returnTo = safeReturnTo(searchParams.get("returnTo"));

  async function handleGoogleSignIn() {
    setBusy(true); setError("");
    try { const result = await signInWithGoogle(); router.replace(result.profileComplete ? returnTo : `/onboarding?returnTo=${encodeURIComponent(returnTo)}`); router.refresh(); }
    catch (signInError) { const message = getUserFacingError(signInError, "sign-in"); setError(message); toast.error(message, "Sign-in unavailable"); setBusy(false); }
  }

  return <><button type="button" onClick={handleGoogleSignIn} disabled={busy} className="flex min-h-13 w-full items-center justify-center gap-3 rounded-xl bg-primary px-5 text-sm font-bold text-white transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60">{busy ? "Opening Google…" : <><span className="grid h-7 w-7 place-items-center rounded-full bg-white font-extrabold text-[#4285f4]">G</span>Continue with Google</>}</button>{error ? <p className="mt-3 text-xs leading-5 text-red-700" role="alert">{error}</p> : null}</>;
}
