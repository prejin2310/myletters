import { Suspense } from "react";
import OnboardingForm from "@/components/auth/OnboardingForm";
import AuthGate from "@/components/auth/AuthGate";

export const metadata = { title: "Complete your profile | My Letter" };

export default function OnboardingPage() {
  return <AuthGate requireProfile={false} returnTo="/customize"><main className="grid min-h-svh place-items-center bg-surface-subtle px-5 py-10"><div className="w-full max-w-md rounded-[2rem] border border-border bg-white p-7 shadow-[0_20px_60px_rgba(108,28,55,.08)] sm:p-10"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-rose">Just a few details</p><h1 className="mt-3 font-serif text-5xl leading-none text-foreground">Make it personal</h1><p className="mt-5 text-sm leading-7 text-muted-foreground">Tell us a little about yourself so your invitation workspace is ready when you are.</p><Suspense fallback={<div className="mt-8 text-sm text-muted-foreground">Loading your profile…</div>}><OnboardingForm /></Suspense><p className="mt-7 text-xs leading-5 text-muted-foreground">Your details stay private and are only used for your My Letter experience.</p></div></main></AuthGate>;
}
