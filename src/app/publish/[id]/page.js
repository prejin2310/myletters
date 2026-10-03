import AuthGate from "@/components/auth/AuthGate";
import PublishDetailsShell from "@/components/publish/PublishDetailsShell";

export default async function PublishPage({ params }) {
  const { id } = await params;
  return <AuthGate returnTo={`/publish/${id}`}><PublishDetailsShell /></AuthGate>;
}
