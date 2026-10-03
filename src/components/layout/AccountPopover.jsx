"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import InitialsAvatar from "@/components/ui/InitialsAvatar";

function Icon({ name }) {
  const paths = { invitations: <><path d="M4 7.5 12 12l8-4.5" /><rect x="3" y="5" width="18" height="14" rx="2" /></>, account: <><circle cx="12" cy="8" r="3" /><path d="M5.5 20c.6-3.2 2.7-4.8 6.5-4.8s5.9 1.6 6.5 4.8" /></>, logout: <><path d="M10 5H5v14h5" /><path d="m14 8 4 4-4 4M18 12H9" /></> };
  return <svg className="h-5 w-5 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export function AccountAvatar({ user, profile, size = "md" }) { return <InitialsAvatar user={user} profile={profile} size={size === "default" ? "md" : size === "large" ? "lg" : size} />; }

export default function AccountPopover({ open, onClose, anchorRef }) {
  const { user, profile, signOut } = useAuth();
  const panelRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => { if (!panelRef.current?.contains(event.target) && !anchorRef.current?.contains(event.target)) onClose(); };
    const onKeyDown = (event) => { if (event.key === "Escape") onClose(); };
    globalThis.document.addEventListener("pointerdown", onPointerDown); globalThis.document.addEventListener("keydown", onKeyDown);
    panelRef.current?.querySelector("a, button")?.focus();
    return () => { globalThis.document.removeEventListener("pointerdown", onPointerDown); globalThis.document.removeEventListener("keydown", onKeyDown); };
  }, [anchorRef, onClose, open]);
  if (!open || !user) return null;
  async function handleLogout() { await signOut(); onClose(); if (["/account", "/onboarding", "/dashboard", "/my-invitations"].some((route) => pathname === route || pathname.startsWith(`${route}/`)) || pathname.startsWith("/customize")) router.replace("/"); }
  const itemClass = "flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-foreground transition hover:bg-blush-soft hover:text-primary";
  return <div className="pointer-events-none absolute inset-0 z-[55]"><section ref={panelRef} className="pointer-events-auto absolute right-0 top-full mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-border bg-white p-4 shadow-[0_16px_40px_rgba(108,28,55,.16)] max-md:fixed max-md:inset-x-4 max-md:right-auto max-md:top-20 max-md:mt-0 max-md:w-auto" role="dialog" aria-label="Account menu"><div className="mx-auto mb-3 h-1 w-9 rounded-full bg-primary/15 md:hidden" /><div className="flex items-center gap-3 border-b border-border pb-3"><AccountAvatar user={user} profile={profile} size="lg" /><div className="min-w-0"><strong className="block truncate text-sm text-foreground">{profile?.name || user.displayName || "Your account"}</strong><span className="block truncate text-xs text-muted-foreground">{user.email}</span></div></div>{profile?.place || profile?.whatsapp ? <p className="py-2.5 text-xs text-muted-foreground">{[profile.place, profile.whatsapp].filter(Boolean).join(" · ")}</p> : null}<nav className="grid gap-1 border-b border-border py-2" aria-label="Account"><Link href="/my-invitations" onClick={onClose} className={itemClass}><Icon name="invitations" />My Invitations<span className="ml-auto text-muted-foreground">↗</span></Link><Link href="/account" onClick={onClose} className={itemClass}><Icon name="account" />Account<span className="ml-auto text-muted-foreground">↗</span></Link></nav><button type="button" className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-muted-foreground transition hover:bg-blush-soft hover:text-primary" onClick={handleLogout}><Icon name="logout" />Log out</button></section></div>;
}
