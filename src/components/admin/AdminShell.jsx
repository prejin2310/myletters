"use client";
/* global document */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Icons from "lucide-react";
import { ADMIN_NAVIGATION } from "@/lib/admin/routes";
import AdminLogoutButton from "@/components/admin/auth/AdminLogoutButton";

function Avatar({ admin, size = "md" }) {
  const initial = (admin.name || admin.email || "A").trim().charAt(0).toUpperCase();
  const sizes = size === "sm" ? "h-8 w-8 text-xs" : "h-9 w-9 text-sm";
  return <span aria-label="Administrator profile" className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-blush-soft font-bold text-primary ${sizes}`}>{admin.picture ? <span aria-hidden="true" className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url("${admin.picture}")` }} /> : initial}</span>;
}

function isActive(pathname, href) {
  return pathname === href || (href !== "/a/admin" && pathname.startsWith(`${href}/`));
}

function Navigation({ onNavigate }) {
  const pathname = usePathname();
  return <nav aria-label="Admin navigation" className="space-y-6">{ADMIN_NAVIGATION.map((group) => <section key={group.label}><p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.14em] text-muted-foreground">{group.label}</p><div className="space-y-0.5">{group.items.map((item) => { const Icon = Icons[item.icon]; const active = isActive(pathname, item.href); return <Link key={item.href} href={item.href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={`flex min-h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-semibold transition-colors ${active ? "bg-blush-soft text-primary" : "text-muted-foreground hover:bg-gray-50 hover:text-foreground"}`}><Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />{item.label}</Link>; })}</div></section>)}</nav>;
}

function Brand({ siteName }) {
  return <Link href="/a/admin" className="flex min-h-14 items-center gap-3 px-5"><span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-sm font-bold text-white" aria-hidden="true">{siteName.charAt(0)}</span><span className="min-w-0"><span className="block truncate text-sm font-bold text-foreground">{siteName}</span><span className="block text-xs text-muted-foreground">Admin</span></span></Link>;
}

function UserMenu({ admin }) {
  const [open, setOpen] = useState(false);
  return <div className="relative"><button type="button" onClick={() => setOpen((value) => !value)} className="flex min-h-10 items-center gap-2 rounded-lg px-1 text-left hover:bg-gray-50" aria-expanded={open} aria-haspopup="menu" aria-label="Open administrator menu"><span className="hidden max-w-40 truncate text-sm font-semibold text-foreground sm:block">{admin.name || admin.email || "Administrator"}</span><Avatar admin={admin} /></button>{open ? <div role="menu" className="absolute right-0 top-[calc(100%+.5rem)] z-30 w-64 rounded-xl border border-border bg-white p-2 shadow-[0_10px_24px_rgba(23,19,19,.08)]"><p className="px-3 pb-2 pt-1 text-xs text-muted-foreground">Signed in as<br /><span className="font-semibold text-foreground">{admin.email || "Administrator"}</span></p><a href="/" target="_blank" rel="noreferrer" role="menuitem" className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-foreground hover:bg-gray-50"><Icons.ExternalLink className="h-4 w-4" aria-hidden="true" />View Website</a><div className="px-1 py-1"><AdminLogoutButton variant="menu" /></div></div> : null}</div>;
}

export default function AdminShell({ children, admin, siteName }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuButton = useRef(null);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    function closeOnEscape(event) { if (event.key === "Escape") setDrawerOpen(false); }
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", closeOnEscape); menuButton.current?.focus(); };
  }, [drawerOpen]);

  return <div className="min-h-svh bg-white text-foreground lg:grid lg:grid-cols-[248px_minmax(0,1fr)]"><aside className="fixed inset-y-0 left-0 hidden w-[248px] border-r border-border bg-white lg:flex lg:flex-col"><Brand siteName={siteName} /><div className="min-h-0 flex-1 overflow-y-auto px-3 py-4"><Navigation /></div></aside><div className="min-w-0 lg:col-start-2"><header className="sticky top-0 z-20 flex min-h-16 items-center justify-between border-b border-border bg-white px-4 sm:px-6 lg:px-8"><button ref={menuButton} type="button" onClick={() => setDrawerOpen(true)} className="grid h-11 w-11 place-items-center rounded-lg text-foreground hover:bg-gray-50 lg:hidden" aria-label="Open admin navigation"><Icons.Menu className="h-5 w-5" aria-hidden="true" /></button><p className="text-sm font-bold text-foreground lg:text-muted-foreground">Admin</p><div className="flex items-center gap-3"><a href="/" target="_blank" rel="noreferrer" className="hidden min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-muted-foreground hover:bg-gray-50 hover:text-foreground sm:inline-flex"><Icons.ExternalLink className="h-4 w-4" aria-hidden="true" />View Website</a><UserMenu admin={admin} /></div></header><main className="min-h-[calc(100svh-4rem)] bg-white p-4 sm:p-6 lg:p-8">{children}</main></div>{drawerOpen ? <div className="fixed inset-0 z-40 lg:hidden"><button type="button" className="absolute inset-0 bg-foreground/25" onClick={() => setDrawerOpen(false)} aria-label="Close admin navigation" /><aside className="relative flex h-full w-[min(280px,calc(100vw-2rem))] flex-col bg-white shadow-[12px_0_28px_rgba(23,19,19,.12)]"><div className="flex min-h-16 items-center justify-between border-b border-border"><Brand siteName={siteName} /><button type="button" onClick={() => setDrawerOpen(false)} className="mr-3 grid h-11 w-11 place-items-center rounded-lg text-foreground hover:bg-gray-50" aria-label="Close admin navigation"><Icons.X className="h-5 w-5" aria-hidden="true" /></button></div><div className="min-h-0 flex-1 overflow-y-auto px-3 py-4"><Navigation onNavigate={() => setDrawerOpen(false)} /></div></aside></div> : null}</div>;
}
