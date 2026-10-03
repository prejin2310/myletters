import Container from "@/components/ui/Container";
import TemplateCard from "@/components/shared/TemplateCard";
import { activeTemplates } from "@/invitation-templates/catalog";

export default function NewInvitations() {
  return <section className="bg-white py-20 sm:py-28"><Container><div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><p className="flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[.16em] text-rose"><span className="h-px w-6 bg-rose" /> A collection to fall for</p><h2 className="mt-6 font-serif text-5xl leading-[.95] tracking-[-.05em] text-foreground sm:text-6xl">Good things start<br /><em className="text-primary">with an invitation.</em></h2><p className="mt-5 text-sm text-muted-foreground">Meet the designs made for your next big little moment.</p></div><a className="text-sm font-semibold text-primary hover:underline" href="/invitations">Explore the collection ↗</a></div><div className="mt-12 grid grid-cols-1 gap-x-5 gap-y-10 min-[420px]:grid-cols-2 lg:grid-cols-4">{activeTemplates.map((template) => <TemplateCard key={template.id} template={template} />)}</div></Container></section>;
}
