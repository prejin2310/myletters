import AuthGate from "@/components/auth/AuthGate";
import Navbar from "@/components/layout/Navbar";
import DraftShell from "@/components/invitations/DraftShell";
import { getTemplateById } from "@/invitation-templates/catalog";
import { notFound } from "next/navigation";

export default async function CustomizePage({ params }) {
  const { templateSlug } = await params;
  const template = getTemplateById(templateSlug);
  if (!template) notFound();
  const returnTo = `/customize/${templateSlug}`;
  return <AuthGate returnTo={returnTo}><Navbar /><DraftShell templateId={template.id} templateName={template.name} /></AuthGate>;
}
