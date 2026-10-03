import Navbar from "@/components/layout/Navbar";
import AuthGate from "@/components/auth/AuthGate";
import MyInvitations from "@/components/invitations/MyInvitations";

export const metadata = { title: "My Invitations | My Letter" };

export function DashboardContent({ returnTo = "/dashboard" }) {
  return <AuthGate returnTo={returnTo}><Navbar /><main className="min-h-svh bg-surface-subtle px-5 pb-16 pt-32 sm:px-8 sm:pt-40"><div className="mx-auto max-w-5xl"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-rose">Your invitations</p><h1 className="mt-3 font-serif text-5xl leading-none text-foreground sm:text-6xl">My Invitations</h1><p className="mt-5 max-w-md text-sm leading-7 text-muted-foreground">Continue editing your invitations or manage the ones you&apos;ve shared.</p><MyInvitations /></div></main></AuthGate>;
}

export default function DashboardPage() {
  return <DashboardContent />;
}
