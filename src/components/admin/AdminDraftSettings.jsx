"use client";
/* global fetch */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/ToastProvider";

export default function AdminDraftSettings({ activeDraftLimit }) {
  const [limit, setLimit] = useState(activeDraftLimit); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const toast = useToast(); const router = useRouter();
  async function save(event) { event.preventDefault(); setBusy(true); setError(""); try { const response = await fetch("/api/admin/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ activeDraftLimit: Number(limit) }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error); setLimit(result.activeDraftLimit); toast.success("Draft limit updated.", "Settings saved"); router.refresh(); } catch (reason) { setError(reason.message || "Unable to save settings."); } finally { setBusy(false); } }
  return <form onSubmit={save} className="mt-7 max-w-xl border border-border bg-white p-5"><h2 className="text-lg font-bold">Draft limit</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">The maximum unpublished invitation drafts each customer can have at one time.</p><label className="mt-5 grid gap-2 text-sm font-semibold">Active drafts per customer<input type="number" min="1" max="12" value={limit} onChange={event => setLimit(event.target.value)} className="min-h-11 w-32 rounded-lg border border-input px-3 text-sm" /></label>{error ? <p role="alert" className="mt-3 text-sm text-red-700">{error}</p> : null}<button disabled={busy} className="mt-5 min-h-11 rounded-lg bg-primary px-4 text-sm font-bold text-white disabled:opacity-50">{busy ? "Saving…" : "Save draft limit"}</button></form>;
}
