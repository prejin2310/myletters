"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import InitialsAvatar from "@/components/ui/InitialsAvatar";
import { useAuth } from "@/components/auth/AuthProvider";
import AccountPopover from "@/components/layout/AccountPopover";
import { activeTemplates } from "@/invitation-templates/catalog";
import { siteConfig } from "@/config/site";


function SearchIcon() {
  return <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>;
}

function MenuIcon({ open }) {
  return <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">{open ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>;
}

function SearchPanel({ open, onClose }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return activeTemplates.slice(0, 4);
    return activeTemplates.filter((template) => [template.name, template.category, template.style, ...(template.features || [])].join(" ").toLowerCase().includes(normalized));
  }, [query]);

  useEffect(() => { if (open) { setQuery(""); globalThis.setTimeout(() => inputRef.current?.focus(), 0); } }, [open]);
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => { if (event.key === "Escape") onClose(); };
    globalThis.document.addEventListener("keydown", onKeyDown);
    return () => globalThis.document.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  if (!open) return null;
  return (
    <section className="absolute left-1/2 top-[calc(100%+0.65rem)] z-[60] w-[min(30rem,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl border border-border bg-white p-3 text-left shadow-[0_18px_50px_rgba(108,28,55,.16)] max-md:fixed max-md:top-20" role="dialog" aria-label="Search invitations">
      <div className="flex items-center gap-2 rounded-xl border border-input px-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10"><SearchIcon /><input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && results[0]) globalThis.location.href = `/invitations/${results[0].slug}`; }} className="min-h-11 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" placeholder="Search invitations..." aria-label="Search invitations" /><button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full text-lg text-muted-foreground hover:bg-blush-soft" aria-label="Close search">×</button></div>
      <p className="mt-3 px-2 text-xs font-bold uppercase tracking-[.14em] text-rose">{query.trim() ? "Matching invitations" : "Featured designs"}</p>
      <div className="mt-1 grid gap-1">{results.length ? results.map((template) => <Link key={template.id} href={`/invitations/${template.slug}`} onClick={onClose} className="flex min-h-14 items-center gap-3 rounded-xl p-2 hover:bg-blush-soft"><img src={template.thumbnail} alt="" className="h-12 w-10 rounded-md object-cover" /><span className="min-w-0"><strong className="block truncate text-sm text-foreground">{template.name}</strong><span className="block truncate text-xs text-muted-foreground">{template.category} · {template.style}</span></span></Link>) : <p className="px-2 py-4 text-sm text-muted-foreground">No invitations found.</p>}</div>
    </section>
  );
}

export default function Navbar() {
  const { user, profile, authReady } = useAuth();
  const [accountOpen, setAccountOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const anchorRef = useRef(null);
  const toggleSearch = () => { setSearchOpen((current) => !current); setAccountOpen(false); setMenuOpen(false); };
  const toggleAccount = () => { setAccountOpen((current) => !current); setSearchOpen(false); setMenuOpen(false); };
  const toggleMenu = () => { setMenuOpen((current) => !current); setSearchOpen(false); setAccountOpen(false); };
  const avatar = !authReady ? <span className="h-10 w-10 rounded-full bg-white/10" aria-hidden="true" /> : user ? <button ref={anchorRef} type="button" className="grid min-h-11 min-w-11 place-items-center rounded-full p-0.5 transition hover:bg-white/10" aria-expanded={accountOpen} aria-haspopup="dialog" aria-label="Open account menu" onClick={toggleAccount}><InitialsAvatar user={user} profile={profile} size="sm" className="border-white bg-white text-primary" /></button> : <Link href="/login" className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-white/80 hover:text-white">Login</Link>;

  return (
    <header className="relative z-50 px-3 pt-3 sm:px-6 sm:pt-5">
      <Container className="px-0">
        <div className="relative flex min-h-16 items-center justify-between gap-2 rounded-full border border-white/15 bg-primary px-3 text-white shadow-[0_14px_36px_rgba(61,10,28,.22)] sm:min-h-[4.75rem] sm:px-5">
          <Link href="/" className="shrink-0 font-display text-2xl font-semibold tracking-[-.04em] text-white sm:text-3xl" aria-label={`${siteConfig.name} home`}>{siteConfig.name}</Link>
          <div className="ml-auto flex items-center gap-1">
            <div className="relative"><button type="button" onClick={toggleSearch} className="grid min-h-11 min-w-11 place-items-center rounded-full text-white/75 hover:bg-white/10 hover:text-white" aria-label="Search invitations" aria-expanded={searchOpen}><SearchIcon /></button><SearchPanel open={searchOpen} onClose={() => setSearchOpen(false)} /></div>
            <div className="flex items-center">{avatar}</div>
            <button type="button" onClick={toggleMenu} className="hidden min-h-11 min-w-11 place-items-center rounded-full text-white hover:bg-white/10 md:hidden" aria-expanded={menuOpen} aria-controls="mobile-navigation" aria-label={menuOpen ? "Close menu" : "Open menu"}><MenuIcon open={menuOpen} /></button>
          </div>
          {menuOpen ? null : null}
          <AccountPopover open={accountOpen} onClose={() => setAccountOpen(false)} anchorRef={anchorRef} />
        </div>
      </Container>
    </header>
  );
}
