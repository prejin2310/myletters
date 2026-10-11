import Navbar from "@/components/layout/Navbar";
import AuthGate from "@/components/auth/AuthGate";
import MyInvitations from "@/components/invitations/MyInvitations";

export const metadata = { title: "My Invitations | My Letter" };

export function DashboardContent({ returnTo = "/dashboard" }) {
  return <AuthGate returnTo={returnTo}><Navbar /><main className="my-invitations-page"><div className="my-invitations-shell"><header className="my-invitations-head"><div><p>MY INVITATIONS</p><h1>Your invitation space</h1><span>Continue editing, publish, or share your celebrations.</span></div><b>YOUR WORK</b></header><MyInvitations /></div></main></AuthGate>;
}

export default function DashboardPage() {
  return <DashboardContent />;
}
