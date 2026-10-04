"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import LoginForm from "@/components/auth/LoginForm";
export default function AdminLoginPage() {
  const { user, isAdmin, loading } = useAuth(); const router = useRouter();
  useEffect(() => { if (!loading && user && isAdmin) router.replace("/admin"); }, [isAdmin, loading, router, user]);
  if (loading || (user && isAdmin)) return <main className="grid min-h-screen place-items-center text-sm text-muted-foreground">Verifying admin session…</main>;
  if (user) return <main className="grid min-h-screen place-items-center bg-surface-subtle px-6"><section className="rounded-2xl border border-border bg-white p-8 text-center"><h1 className="font-display text-3xl font-semibold">You don&apos;t have access to the admin area.</h1><p className="mt-3 text-sm text-muted-foreground">Sign out and continue with an authorized administrator account.</p></section></main>;
  return <main className="grid min-h-screen place-items-center bg-surface-subtle px-5"><section className="w-full max-w-md rounded-2xl border border-border bg-white p-7 shadow-sm"><p className="eyebrow">Admin area</p><h1 className="mt-2 font-display text-4xl font-semibold">Sign in to continue</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Use the platform&apos;s existing sign-in providers. Admin access is checked server-side.</p><div className="mt-7"><LoginForm adminMode /></div></section></main>;
}
