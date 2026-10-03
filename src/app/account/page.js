import Navbar from "@/components/layout/Navbar";
import AuthGate from "@/components/auth/AuthGate";
import AccountForm from "@/components/account/AccountForm";

export const metadata = { title: "Account | My Letter" };

export default function AccountPage() {
  return <AuthGate returnTo="/account"><Navbar /><main className="min-h-svh bg-surface-subtle px-5 pb-16 pt-32 sm:px-8 sm:pt-40"><div className="mx-auto max-w-2xl"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-rose">Your details</p><h1 className="mt-3 font-serif text-6xl leading-none text-foreground">Account</h1><p className="mt-4 text-sm leading-7 text-muted-foreground">Keep your profile ready for every invitation.</p><section className="mt-10 rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-8" aria-labelledby="profile-heading"><h2 id="profile-heading" className="font-serif text-3xl text-foreground">Profile</h2><AccountForm /></section></div></main></AuthGate>;
}
