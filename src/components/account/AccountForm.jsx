"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import InitialsAvatar from "@/components/ui/InitialsAvatar";
import { getUserFacingError, normalizeIndianWhatsApp, validateProfile } from "@/lib/userErrors";
import { useToast } from "@/components/ui/ToastProvider";

export default function AccountForm() {
  const { user, profile, updateProfile } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: "", place: "", whatsapp: "" });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm({ name: profile?.name || user?.displayName || "", place: profile?.place || "", whatsapp: profile?.whatsapp?.replace(/^\+91/, "") || "" });
  }, [profile, user]);

  const update = (key, value) => { setSaved(false); setForm((current) => ({ ...current, [key]: value })); };
  const changed = form.name.trim() !== (profile?.name || user?.displayName || "") || form.place.trim() !== (profile?.place || "") || `+91${form.whatsapp.replace(/\D/g, "")}` !== (profile?.whatsapp || "");

  async function handleSubmit(event) {
    event.preventDefault(); setError("");
    const validation = validateProfile(form);
    if (validation) { setError(validation.message); toast.warning(validation.message); return; }
    setBusy(true);
    try { await updateProfile({ name: form.name, place: form.place, whatsapp: normalizeIndianWhatsApp(form.whatsapp) }); setSaved(true); toast.success("Profile updated."); }
    catch (saveError) { const message = getUserFacingError(saveError, "profile"); setError(message); toast.error(message, "Could not update profile"); }
    finally { setBusy(false); }
  }

  const input = "min-h-12 w-full rounded-xl border border-input bg-white px-4 text-sm text-foreground outline-none transition focus:border-primary focus:ring-4 focus:ring-rose/15";
  return <form className="mt-7 grid gap-5" onSubmit={handleSubmit}>
    <div className="flex items-center gap-4 border-b border-border pb-5"><InitialsAvatar user={user} profile={profile} size="xl" /><div><strong className="block text-sm text-foreground">Profile initials</strong><span className="text-xs text-muted-foreground">Based on your saved name</span></div></div>
    <label className="grid gap-2 text-xs font-bold text-foreground">Name<input className={input} value={form.name} onChange={(event) => update("name", event.target.value)} autoComplete="name" required /></label>
    {user?.email || profile?.email ? <label className="grid gap-2 text-xs font-bold text-foreground">Email<input className={`${input} bg-blush-soft/40 text-muted-foreground`} value={user.email || profile.email} readOnly aria-readonly="true" /></label> : null}
    {!user?.email && (user?.phoneNumber || profile?.phone) ? <label className="grid gap-2 text-xs font-bold text-foreground">Verified phone<input className={`${input} bg-blush-soft/40 text-muted-foreground`} value={user.phoneNumber || profile.phone} readOnly aria-readonly="true" /></label> : null}
    <label className="grid gap-2 text-xs font-bold text-foreground">Place<input className={input} value={form.place} onChange={(event) => update("place", event.target.value)} autoComplete="address-level2" placeholder="e.g. Kochi" required /></label>
    <label className="grid gap-2 text-xs font-bold text-foreground">WhatsApp number<div className="grid grid-cols-[4rem_1fr] gap-2"><span className="grid min-h-12 place-items-center rounded-xl border border-input bg-blush-soft text-sm text-primary">+91</span><input className={input} value={form.whatsapp} onChange={(event) => update("whatsapp", event.target.value.replace(/\D/g, "").slice(0, 10))} inputMode="numeric" autoComplete="tel" required /></div></label>
    {error ? <p className="text-xs leading-5 text-red-700" role="alert">{error}</p> : null}
    {changed ? <button type="submit" className="min-h-12 rounded-xl bg-primary px-5 text-sm font-bold text-white transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button> : saved ? <p className="text-xs font-semibold text-primary" role="status">Changes saved</p> : null}
  </form>;
}
