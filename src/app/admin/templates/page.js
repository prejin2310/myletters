"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";

export default function AdminTemplatesPage() {
  const { user, isAdmin, loading } = useAuth();
  const [templates, setTemplates] = useState([]);
  useEffect(() => { if (!user || !isAdmin) return; user.getIdToken().then((token) => globalThis.fetch("/api/templates?admin=1", { headers: { Authorization: `Bearer ${token}` } })).then((response) => response.json()).then(setTemplates).catch(() => setTemplates([])); }, [isAdmin, user]);
  if (loading) return <main className="p-10">Loading...</main>;
  if (!isAdmin) return <main className="p-10"><h1 className="text-2xl font-semibold">Administrator access required</h1></main>;
  return <main className="min-h-screen bg-surface-subtle px-5 py-24 sm:px-10"><div className="mx-auto max-w-6xl"><div className="flex items-end justify-between"><div><p className="eyebrow">Admin</p><h1 className="font-display text-5xl font-semibold">Templates</h1></div><Link href="/" className="text-sm font-semibold text-primary">Back to site</Link></div><div className="mt-8 overflow-x-auto rounded-2xl bg-white shadow-sm"><table className="w-full text-left text-sm"><thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="p-4">Template</th><th>Category</th><th>Price</th><th>Visibility</th><th>Featured</th><th /></tr></thead><tbody>{templates.map((template) => <tr key={template.templateId} className="border-b border-border last:border-0"><td className="p-4"><p className="font-semibold">{template.name}</p><p className="text-xs text-muted-foreground">{template.templateId}{!template.configured ? " · Metadata not configured" : ""}</p></td><td>{template.category}</td><td>₹ {template.price}</td><td className="capitalize">{template.visibility}</td><td>{template.featured ? "Yes" : "No"}</td><td className="p-4 text-right"><Link href={`/admin/templates/${template.templateId}`} className="font-semibold text-primary">{template.configured ? "Edit" : "Configure"}</Link></td></tr>)}</tbody></table></div></div></main>;
}
