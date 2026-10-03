import { Suspense } from "react";
import Link from "next/link";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = { title: "Sign in | My Letter" };

export default function LoginPage() {
  return <main className="grid min-h-svh place-items-center bg-surface-subtle px-5 py-10"><div className="w-full max-w-md rounded-[2rem] border border-border bg-white p-7 text-center shadow-[0_20px_60px_rgba(108,28,55,.08)] sm:p-10"><Link href="/" className="text-xl font-bold tracking-tight text-primary">My Letter</Link><div className="mx-auto mt-12 grid h-14 w-14 place-items-center rounded-full bg-blush-soft text-2xl text-primary" aria-hidden="true">✦</div><p className="mt-7 text-[10px] font-bold uppercase tracking-[.18em] text-rose">Your invitation, your way</p><h1 className="mt-3 font-serif text-5xl leading-none text-foreground">Welcome back</h1><p className="mt-5 text-sm leading-7 text-muted-foreground">Sign in to start personalizing a beautiful invitation for your people.</p><Suspense fallback={<div className="mt-8 text-sm text-muted-foreground">Loading sign in…</div>}><div className="mt-8"><LoginForm /></div></Suspense><p className="mt-7 text-xs leading-5 text-muted-foreground">By continuing, you agree to keep your invitation details safe and private.</p></div></main>;
}
