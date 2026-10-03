import Navbar from "@/components/layout/Navbar";
import AuthGate from "@/components/auth/AuthGate";

export const metadata = { title: "My Invitations | My Letter" };

export default function DashboardPage() {
  return <AuthGate returnTo="/dashboard"><Navbar /><main className="min-h-svh bg-surface-subtle px-5 pb-16 pt-32 sm:px-8 sm:pt-40"><div className="mx-auto max-w-3xl"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-rose">Your invitations</p><h1 className="mt-3 font-serif text-6xl leading-none text-foreground">My Invitations</h1><p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">Your invitation space is taking shape. Invitations you create will appear here.</p><div className="mt-10 rounded-3xl border border-dashed border-border bg-white px-6 py-20 text-center"><p className="font-serif text-3xl text-foreground">Nothing here yet.</p><p className="mt-3 text-sm text-muted-foreground">Your finished invitations will appear here.</p></div></div></main></AuthGate>;
}
