import AuthGate from "@/components/auth/AuthGate";
import Navbar from "@/components/layout/Navbar";
import PublishDetailsShell from "@/components/publish/PublishDetailsShell";

export default async function PublishPage({ params }) {
  const { id } = await params;
  return <AuthGate returnTo={`/publish/${id}`}><div className="publish-platform"><Navbar /><PublishDetailsShell /></div></AuthGate>;
}
