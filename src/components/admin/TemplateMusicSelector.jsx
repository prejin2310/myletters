"use client";
/* global fetch */
import { useState } from "react";
import { LoaderCircle, Music2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

export default function TemplateMusicSelector({ template, tracks }) {
  const toast = useToast(); const [trackId, setTrackId] = useState(template.defaultMusic?.trackId || ""); const [busy, setBusy] = useState(false); const selected = tracks.find((track) => track.id === trackId);
  async function save() { setBusy(true); try { const response = await fetch(`/api/admin/templates/${template.templateId}/music`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ trackId }) }); const body = await response.json(); if (!response.ok) throw new Error(body.error); toast.success("Default background music saved.", "Music updated"); } catch (error) { toast.error(error.message, "Music not saved"); } finally { setBusy(false); } }
  return <section className="mt-8 rounded-xl border border-[#E5DDE0] bg-white p-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-[#F8EEF0] text-[#6C1C37]"><Music2 size={18} /></span><div><h2 className="font-bold">Default background music</h2><p className="text-sm text-[#71696B]">Customers can keep this track or choose another licensed track.</p></div></div><div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]"><select className="min-h-11 rounded-lg border border-[#E5DDE0] bg-white px-3 text-sm" value={trackId} onChange={(event) => setTrackId(event.target.value)}><option value="">No default music</option>{tracks.map((track) => <option key={track.id} value={track.id}>{track.name} · {track.mood}</option>)}</select><button onClick={save} disabled={busy} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#6C1C37] px-4 text-sm font-bold text-white">{busy ? <LoaderCircle size={16} className="animate-spin" /> : null}Save music</button></div>{selected ? <audio className="mt-4 h-10 w-full" controls preload="none" src={selected.signedUrl} /> : null}</section>;
}
