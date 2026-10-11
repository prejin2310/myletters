"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Container from "@/components/ui/Container";
import InitialsAvatar from "@/components/ui/InitialsAvatar";
import { useAuth } from "@/components/auth/AuthProvider";
import AccountPopover from "@/components/layout/AccountPopover";
import { activeTemplates, eventCategories } from "@/invitation-templates/catalog";
import { siteConfig } from "@/config/site";
import { ArrowUpRight, LogOut, Menu, Search, UserRound, X } from "lucide-react";


function SearchPanel({ open, onClose, query, setQuery }) {
  const inputRef = useRef(null);
  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return activeTemplates.filter((template) => [template.name, template.category, template.style, ...(template.features || [])].join(" ").toLowerCase().includes(normalized));
  }, [query]);

  useEffect(() => { if (open) globalThis.setTimeout(() => inputRef.current?.focus(), 0); }, [open]);
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => { if (event.key === "Escape") onClose(); };
    globalThis.document.addEventListener("keydown", onKeyDown);
    return () => globalThis.document.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  const submitSearch = () => { if (results[0]) globalThis.location.href = `/invitations/${results[0].slug}`; };

  if (!open) return null;
  return (
    <section className="search-panel absolute z-[60] text-left" role="dialog" aria-label="Search invitations">
      <div className="search-panel-input flex items-center gap-2 rounded-xl border border-input px-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10"><Search size={18} /><input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") submitSearch(); }} className="min-h-11 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" placeholder="Search invitations..." aria-label="Search invitations" /><button type="button" onClick={submitSearch} className="search-panel-submit">Search</button><button type="button" onClick={onClose} className="search-panel-close grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:bg-blush-soft" aria-label="Close search"><X size={18} /></button></div>
      <div className="search-suggestions" aria-label="Browse invitation occasions"><span>Browse occasions</span><div>{eventCategories.filter((category) => category.slug !== "all").map((category) => <Link key={category.slug} href={category.href} onClick={onClose}>{category.name}</Link>)}</div></div>
      <p className="mt-3 px-2 text-xs font-bold uppercase tracking-[.14em] text-rose">{query.trim() ? "Matching invitations" : "Search invitations"}</p>
      <div className="mt-1 grid gap-1">{results.length ? results.map((template) => <Link key={template.id} href={`/invitations/${template.slug}`} onClick={onClose} className="flex min-h-14 items-center gap-3 rounded-xl p-2 hover:bg-blush-soft"><img src={template.thumbnail} alt="" className="h-12 w-10 rounded-md object-cover" /><span className="min-w-0"><strong className="block truncate text-sm text-foreground">{template.name}</strong><span className="block truncate text-xs text-muted-foreground">{template.category} · {template.style}</span></span></Link>) : <p className="px-2 py-4 text-sm text-muted-foreground">No invitations found.</p>}</div>
    </section>
  );
}

export default function Navbar({ overlapHero = false }) {
  const { user, profile, authReady, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [accountOpen, setAccountOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const anchorRef = useRef(null);
  const toggleSearch = () => { setSearchOpen((current) => !current); setAccountOpen(false); setMenuOpen(false); };
  const toggleAccount = () => { setAccountOpen((current) => !current); setSearchOpen(false); setMenuOpen(false); };
  const toggleMenu = () => { setMenuOpen((current) => !current); setSearchOpen(false); setAccountOpen(false); };
  async function handleMobileLogout() {
    await signOut();
    setMenuOpen(false);
    router.replace("/");
  }
  const avatar = !authReady ? <span className="h-10 w-10 rounded-full bg-white/80" aria-hidden="true" /> : user ? <button ref={anchorRef} type="button" className="nav-avatar-button" aria-expanded={accountOpen} aria-haspopup="dialog" aria-label="Open account menu" onClick={toggleAccount}><InitialsAvatar user={user} profile={profile} size="sm" /></button> : null;

  return (
    <header className={`platform-navbar ${overlapHero ? "platform-navbar--overlap" : ""}`}>
      <Container className="nav-shell px-0">
        <div className="nav-inner relative grid items-center gap-3 px-3 sm:px-5">
          <Link href="/" className="brand shrink-0" aria-label={`${siteConfig.name} home`}><span className="brand-mark" aria-hidden="true"><svg viewBox="3 3 26 26" fill="none"><path d="M5 26V6l11 12L27 6v20" stroke="currentColor" strokeWidth="4" strokeLinecap="square" strokeLinejoin="miter" /></svg></span><span className="brand-name">{siteConfig.name}</span></Link>
          <nav className="nav-pills hidden items-stretch min-[1100px]:flex" aria-label="Main navigation">
            <Link href="/" className={pathname === "/" ? "is-current" : ""}>Home</Link>
            <Link href="/invitations" className={pathname === "/invitations" ? "is-current" : ""}>Templates</Link>
            <Link href="/#how-it-works-title">The process</Link>
            <Link href="/custom-design">Custom design</Link>
          </nav>
          <div className="nav-actions flex items-center justify-end gap-1">
            <button type="button" onClick={toggleSearch} className="nav-search-icon hidden min-[1100px]:grid" aria-label="Search invitations" aria-expanded={searchOpen}><Search size={19} /></button>
            <div><button type="button" onClick={toggleSearch} className="platform-search-button grid min-h-11 min-w-11 place-items-center rounded-full min-[1100px]:hidden" aria-label="Search invitations" aria-expanded={searchOpen}><Search size={19} /></button></div>
            <div className="hidden items-center min-[1100px]:flex">{avatar}</div>
            {user ? <Link href="/my-invitations" className="nav-create hidden min-[1100px]:inline-flex">My invitations</Link> : <Link href="/login" className="nav-create hidden min-[1100px]:inline-flex">Login now</Link>}
            {!user && authReady ? <Link href="/login" className="nav-mobile-login min-[1100px]:hidden">Login</Link> : null}
            <button type="button" onClick={toggleMenu} className="grid min-h-11 min-w-11 place-items-center rounded-full text-primary hover:bg-blush-soft min-[1100px]:hidden" aria-expanded={menuOpen} aria-controls="mobile-navigation" aria-label={menuOpen ? "Close menu" : "Open menu"}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
          <SearchPanel open={searchOpen} onClose={() => setSearchOpen(false)} query={searchQuery} setQuery={setSearchQuery} />
          {menuOpen ? <nav id="mobile-navigation" className="platform-mobile-nav absolute inset-x-0 top-[calc(100%+.5rem)] grid gap-1 p-3 shadow-sm min-[1100px]:hidden" aria-label="Mobile navigation"><Link href="/invitations" onClick={() => setMenuOpen(false)}>Browse templates <span className="mobile-nav-arrow"><ArrowUpRight size={17} /></span></Link><Link href="/#how-it-works-title" onClick={() => setMenuOpen(false)}>The process <span className="mobile-nav-arrow"><ArrowUpRight size={17} /></span></Link><Link href="/custom-design" onClick={() => setMenuOpen(false)}>Custom design <span className="mobile-nav-arrow"><ArrowUpRight size={17} /></span></Link><Link href="/my-invitations" onClick={() => setMenuOpen(false)}>My invitations <span className="mobile-nav-arrow"><ArrowUpRight size={17} /></span></Link>{user ? <div className="mobile-account-actions"><Link href="/account" onClick={() => setMenuOpen(false)} className="mobile-profile-button"><span className="mobile-account-icon"><UserRound size={17} /></span><span className="min-w-0 flex-1 text-left"><strong>Profile</strong><small>{profile?.name || user.displayName || "Your account"}</small></span><span className="mobile-nav-arrow"><ArrowUpRight size={17} /></span></Link><button type="button" onClick={handleMobileLogout} className="mobile-logout-button"><LogOut size={17} />Log out</button></div> : null}</nav> : null}
          <AccountPopover open={accountOpen} onClose={() => setAccountOpen(false)} anchorRef={anchorRef} />
        </div>
      </Container>
    </header>
  );
}
