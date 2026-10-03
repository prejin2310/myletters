"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { getUserFacingError, normalizeIndianWhatsApp, validateProfile } from "@/lib/userErrors";
import { useToast } from "@/components/ui/ToastProvider";
import InitialsAvatar from "@/components/ui/InitialsAvatar";

function GoogleIcon() { return <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.35 12.23c0-.71-.06-1.39-.2-2.05H12v3.88h5.24a4.48 4.48 0 0 1-1.94 2.94v2.44h3.14c1.84-1.7 2.91-4.2 2.91-7.21Z" /><path fill="#34A853" d="M12 21.6c2.63 0 4.84-.87 6.46-2.36l-3.14-2.44c-.87.58-1.98.92-3.32.92-2.55 0-4.71-1.72-5.49-4.03H3.27v2.52A9.75 9.75 0 0 0 12 21.6Z" /><path fill="#FBBC05" d="M6.51 13.69A5.86 5.86 0 0 1 6.2 12c0-.59.11-1.16.31-1.69V7.79H3.27A9.74 9.74 0 0 0 2.23 12c0 1.57.38 3.05 1.04 4.21l3.24-2.52Z" /><path fill="#EA4335" d="M12 6.28c1.43 0 2.71.49 3.72 1.45l2.79-2.79C16.84 3.37 14.63 2.4 12 2.4a9.75 9.75 0 0 0-8.73 5.39l3.24 2.52c.78-2.31 2.94-4.03 5.49-4.03Z" /></svg>; }

export default function AuthModal({ open, onClose, onComplete }) {
  const { user, profile, profileComplete, signInWithGoogle, completeProfile } = useAuth();
  const toast = useToast();
  const dialogRef = useRef(null);
  const [step, setStep] = useState("sign-in");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  const [name, setName] = useState("");
  const [place, setPlace] = useState("");
  const [mobile, setMobile] = useState("");

  useEffect(() => {
    if (!open) return undefined;
    const previous = globalThis.document.activeElement;
    globalThis.document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    const onKeyDown = (event) => { if (event.key === "Escape" && !busy) onClose(); };
    globalThis.document.addEventListener("keydown", onKeyDown);
    return () => { globalThis.document.body.style.overflow = ""; globalThis.document.removeEventListener("keydown", onKeyDown); previous?.focus?.(); };
  }, [busy, onClose, open]);

  useEffect(() => {
    if (!open) return;
    setErrors({}); setSuccess(false);
    if (user && !profileComplete) {
      setStep("profile"); setName(profile?.name || user.displayName || ""); setPlace(profile?.place || ""); setMobile(profile?.whatsapp?.replace(/^\+91/, "") || "");
    } else if (!user) setStep("sign-in");
  }, [open, profile, profileComplete, user]);

  if (!open) return null;

  async function handleGoogleSignIn() {
    setBusy(true); setErrors({});
    try { const result = await signInWithGoogle(); if (result.profileComplete) onComplete(); else { setName(result.user.displayName || ""); setStep("profile"); } }
    catch (error) { const message = getUserFacingError(error, "sign-in"); setErrors({ form: message }); toast.error(message, "Sign-in unavailable"); }
    finally { setBusy(false); }
  }

  async function handleProfileSubmit(event) {
    event.preventDefault();
    const validation = validateProfile({ name, place, whatsapp: mobile });
    if (validation) { setErrors({ [validation.field]: validation.message }); toast.warning(validation.message); return; }
    setBusy(true); setErrors({});
    try { await completeProfile({ name, place, whatsapp: normalizeIndianWhatsApp(mobile) }); setSuccess(true); toast.success("Your details have been saved.", "Profile saved"); globalThis.setTimeout(onComplete, 450); }
    catch (error) { console.error("Profile save failed:", error); const message = getUserFacingError(error, "profile"); setErrors({ form: message }); toast.error(message, "Could not save profile"); setBusy(false); }
  }

  const inputClass = (field) => `mt-1.5 w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-primary focus:ring-4 focus:ring-rose/15 ${errors[field] ? "border-red-300" : "border-input"}`;

  return <div className="fixed inset-0 z-[60] flex items-end justify-center bg-foreground/35 p-0 backdrop-blur-md sm:items-center sm:p-5" onMouseDown={(event) => event.target === event.currentTarget && !busy && onClose()}>
    <section ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="auth-modal-title" className="max-h-[94svh] w-full overflow-y-auto rounded-t-[2rem] border border-white/80 bg-white/95 p-5 shadow-[0_24px_80px_rgba(70,17,38,.22)] outline-none sm:max-w-lg sm:rounded-[2rem] sm:p-7">
      <header className="flex items-center justify-between"><div className="flex items-center gap-2 text-lg font-bold tracking-tight text-primary"><span className="grid h-8 w-8 place-items-center rounded-full border border-rose text-xs">M</span>MyLetters</div><button type="button" onClick={onClose} disabled={busy} className="grid h-10 w-10 place-items-center rounded-full text-2xl text-muted-foreground transition hover:bg-blush-soft hover:text-primary disabled:opacity-50" aria-label="Close sign in">×</button></header>
      {step === "sign-in" ? <div className="px-1 pb-2 pt-12 sm:pt-14"><p className="text-xs font-bold uppercase tracking-[.18em] text-rose">Personalize this invitation</p><h2 id="auth-modal-title" className="mt-3 font-serif text-4xl leading-none text-foreground">Continue with Google</h2><p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">Sign in to save your invitation and keep it ready whenever inspiration strikes.</p><button type="button" onClick={handleGoogleSignIn} disabled={busy} className="mt-8 flex min-h-14 w-full items-center gap-3 rounded-2xl border border-border bg-white px-4 text-left text-sm font-bold text-foreground shadow-sm transition hover:border-rose hover:bg-blush-soft/40 disabled:cursor-wait disabled:opacity-60"><GoogleIcon /><span className="flex-1">{busy ? "Opening Google…" : "Continue with Google"}</span><span className="text-lg text-primary" aria-hidden="true">→</span></button><p className="mt-5 text-xs text-muted-foreground">Your draft stays private until you publish.</p></div> : <div className="px-1 pb-2 pt-7"><div className="flex items-center gap-3 border-b border-border pb-5"><InitialsAvatar user={user} profile={profile} size="lg" /><div className="min-w-0"><p className="truncate text-sm font-bold text-foreground">{user?.displayName || name}</p><p className="truncate text-xs text-muted-foreground">{user?.email}</p></div><span className="ml-auto rounded-full bg-blush-soft px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">Almost there</span></div>{success ? <div className="grid justify-items-center gap-3 py-16 text-center"><span className="grid h-14 w-14 place-items-center rounded-full bg-blush-soft text-2xl text-primary">✓</span><h2 className="text-xl font-bold text-primary">Profile saved</h2><p className="text-sm text-muted-foreground">Taking you to your invitation…</p></div> : <form onSubmit={handleProfileSubmit} className="mt-7 space-y-5"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-rose">One last step</p><h2 id="auth-modal-title" className="mt-2 font-serif text-4xl leading-none text-foreground">Finish your profile</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">A few details help us make your invitation feel like yours.</p></div><label className="block text-sm font-bold text-foreground">Your name<input className={inputClass("name")} value={name} onChange={(event) => { setName(event.target.value); setErrors((current) => ({ ...current, name: "" })); }} autoComplete="name" placeholder="e.g. Ananya & Arjun" />{errors.name && <span className="mt-1.5 block text-xs font-medium text-red-700">{errors.name}</span>}</label><label className="block text-sm font-bold text-foreground">Place<input className={inputClass("place")} value={place} onChange={(event) => { setPlace(event.target.value); setErrors((current) => ({ ...current, place: "" })); }} autoComplete="address-level2" placeholder="e.g. Kochi" />{errors.place && <span className="mt-1.5 block text-xs font-medium text-red-700">{errors.place}</span>}</label><label className="block text-sm font-bold text-foreground">WhatsApp number<div className="mt-1.5 flex gap-2"><span className="grid w-16 shrink-0 place-items-center rounded-xl border border-input bg-blush-soft/50 text-sm font-bold text-primary">+91</span><input className={`mt-0 ${inputClass("whatsapp")}`} value={mobile} onChange={(event) => { setMobile(event.target.value.replace(/\D/g, "").slice(0, 10)); setErrors((current) => ({ ...current, whatsapp: "" })); }} inputMode="numeric" autoComplete="tel" placeholder="10-digit number" /></div>{errors.whatsapp && <span className="mt-1.5 block text-xs font-medium text-red-700">{errors.whatsapp}</span>}</label>{errors.form && <p className="rounded-xl bg-red-50 px-3 py-2.5 text-xs leading-5 text-red-800" role="alert">{errors.form}</p>}<button type="submit" disabled={busy} className="w-full rounded-xl bg-primary px-4 py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(108,28,55,.18)] transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60">{busy ? "Saving your details…" : "Save & continue"}</button></form>}</div>}
      {step === "sign-in" && errors.form ? <p className="mt-4 rounded-xl bg-red-50 px-3 py-2.5 text-xs leading-5 text-red-800" role="alert">{errors.form}</p> : null}
    </section>
  </div>;
}
