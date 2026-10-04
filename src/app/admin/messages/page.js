"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";

export default function AdminMessagesPage() {
  const { user, isAdmin } = useAuth();
  const [messages, setMessages] = useState(null);

  useEffect(() => {
    if (!user || !isAdmin) return;
    user.getIdToken().then((token) => globalThis.fetch("/api/admin/collection?collection=contactRequests", { headers: { Authorization: `Bearer ${token}` } })).then((response) => response.json()).then((result) => setMessages(Array.isArray(result) ? result : [])).catch(() => setMessages([]));
  }, [user, isAdmin]);

  return <section className="mx-auto max-w-5xl"><p className="eyebrow">Admin / contact</p><h1 className="mt-2 font-display text-5xl font-semibold">Messages</h1><p className="mt-3 text-sm text-muted-foreground">Custom design ideas, general questions, and privacy requests.</p><div className="mt-8 grid gap-4">{messages === null ? <p>Loading messages…</p> : messages.length ? messages.map((item) => <article key={item.id} className="rounded-2xl border border-border bg-white p-5"><div className="flex flex-wrap justify-between gap-2"><div><h2 className="text-lg font-bold">{item.name}</h2><p className="text-sm text-muted-foreground">{item.email}</p></div><span className="text-xs font-bold uppercase tracking-wider text-primary">{item.topic?.replaceAll("-", " ")}</span></div><p className="mt-4 whitespace-pre-wrap text-sm leading-7">{item.message}</p><p className="mt-4 text-xs text-muted-foreground">{item.createdAt ? new Date(item.createdAt).toLocaleString() : "New"}</p></article>) : <p className="rounded-2xl border border-border bg-white p-8 text-sm text-muted-foreground">No messages yet.</p>}</div></section>;
}
