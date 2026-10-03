"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { getUserFacingError, normalizeIndianWhatsApp, validateProfile } from "@/lib/userErrors";
import { useToast } from "@/components/ui/ToastProvider";

export default function OnboardingForm() {
  const { user, profile, completeProfile } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo")?.startsWith("/") ? searchParams.get("returnTo") : "/customize";
  const [name, setName] = useState(profile?.name || user?.displayName || "");
  const [place, setPlace] = useState(profile?.place || "");
  const [mobile, setMobile] = useState(profile?.whatsapp?.replace(/^\+91/, "") || "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const validation = validateProfile({ name, place, whatsapp: mobile });
    if (validation) { setError(validation.message); toast.warning(validation.message); return; }
    setBusy(true);
    setError("");
    try { await completeProfile({ name, place, whatsapp: normalizeIndianWhatsApp(mobile) }); toast.success("Your details have been saved.", "Profile saved"); router.replace(returnTo); } catch (saveError) { const message = getUserFacingError(saveError, "profile"); setError(message); toast.error(message, "Could not save profile"); setBusy(false); }
  }

  const input = "min-h-12 w-full rounded-xl border border-input bg-white px-4 text-sm text-foreground outline-none transition focus:border-primary focus:ring-4 focus:ring-rose/15";
  return <form onSubmit={handleSubmit} className="mt-8 grid gap-5">
    <label className="grid gap-2 text-xs font-bold text-foreground">Name<input className={input} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required /></label>
    <label className="grid gap-2 text-xs font-bold text-foreground">City or place<input className={input} value={place} onChange={(event) => setPlace(event.target.value)} placeholder="e.g. Kochi" required /></label>
    <label className="grid gap-2 text-xs font-bold text-foreground">WhatsApp number<div className="grid grid-cols-[4rem_1fr] gap-2"><span className="grid min-h-12 place-items-center rounded-xl border border-input bg-blush-soft text-sm text-primary">+91</span><input className={input} value={mobile} onChange={(event) => setMobile(event.target.value.replace(/\D/g, "").slice(0, 10))} inputMode="numeric" autoComplete="tel" placeholder="10-digit mobile number" required /></div></label>
    {error ? <p className="text-xs leading-5 text-red-700" role="alert">{error}</p> : null}
    <button type="submit" disabled={busy} className="min-h-12 rounded-xl bg-primary px-5 text-sm font-bold text-white transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60">{busy ? "Saving your details…" : "Continue to editor"}</button>
  </form>;
}
