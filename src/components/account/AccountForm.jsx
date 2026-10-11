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

  useEffect(() => setForm({ name: profile?.name || user?.displayName || "", place: profile?.place || "", whatsapp: profile?.whatsapp?.replace(/^\+91/, "") || "" }), [profile, user]);

  const update = (key, value) => { setSaved(false); setForm((current) => ({ ...current, [key]: value })); };
  const changed = form.name.trim() !== (profile?.name || user?.displayName || "") || form.place.trim() !== (profile?.place || "") || `+91${form.whatsapp.replace(/\D/g, "")}` !== (profile?.whatsapp || "");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const validation = validateProfile(form);
    if (validation) { setError(validation.message); toast.warning(validation.message); return; }
    setBusy(true);
    try { await updateProfile({ name: form.name, place: form.place, whatsapp: normalizeIndianWhatsApp(form.whatsapp) }); setSaved(true); toast.success("Profile updated."); }
    catch (saveError) { const message = getUserFacingError(saveError, "profile"); setError(message); toast.error(message, "Could not update profile"); }
    finally { setBusy(false); }
  }

  const contact = user?.email || profile?.email || user?.phoneNumber || profile?.phone;
  return <form className="account-form" onSubmit={handleSubmit}>
    <div className="account-person"><InitialsAvatar user={user} profile={profile} size="xl" /><div><strong>{form.name || "Your profile"}</strong><span>{contact || "Account details"}</span></div><i>EDITABLE</i></div>
    <div className="account-fields">
      <label><span>Name</span><input value={form.name} onChange={(event) => update("name", event.target.value)} autoComplete="name" required /></label>
      <label><span>Place</span><input value={form.place} onChange={(event) => update("place", event.target.value)} autoComplete="address-level2" placeholder="e.g. Kochi" required /></label>
      {user?.email || profile?.email ? <label className="account-readonly"><span>Email</span><input value={user?.email || profile?.email} readOnly aria-readonly="true" /></label> : <label className="account-readonly"><span>Verified phone</span><input value={user?.phoneNumber || profile?.phone || ""} readOnly aria-readonly="true" /></label>}
      <label><span>WhatsApp number</span><div className="account-phone"><b>+91</b><input value={form.whatsapp} onChange={(event) => update("whatsapp", event.target.value.replace(/\D/g, "").slice(0, 10))} inputMode="numeric" autoComplete="tel" required /></div></label>
    </div>
    <footer className="account-form-footer">{error ? <p role="alert">{error}</p> : saved && !changed ? <p className="is-saved" role="status">Changes saved</p> : <span>Your details are private to your account.</span>}{changed ? <button type="submit" disabled={busy}>{busy ? "Saving..." : "Save changes"}</button> : null}</footer>
  </form>;
}
