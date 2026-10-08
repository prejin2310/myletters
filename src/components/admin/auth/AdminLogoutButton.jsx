"use client";
/* global fetch */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { LogOut, LoaderCircle } from "lucide-react";
import { auth } from "@/lib/firebase";

export default function AdminLogoutButton({ variant = "primary" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    try { await fetch("/api/admin/session", { method: "DELETE", credentials: "same-origin" }); } finally {
      if (auth) await signOut(auth);
      router.replace("/a/admin/login");
      router.refresh();
    }
  }

  const className = variant === "primary" ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60" : "flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-[13px] font-semibold text-muted-foreground transition hover:bg-gray-50 hover:text-foreground disabled:opacity-60";
  return <button type="button" onClick={handleLogout} disabled={busy} className={className}>{busy ? <><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />Signing out...</> : <><LogOut className="h-[18px] w-[18px]" aria-hidden="true" />Sign out</>}</button>;
}
