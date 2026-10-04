import Image from "next/image";
import Container from "@/components/ui/Container";
import { activeTemplates } from "@/invitation-templates/catalog";
import { CalendarDays, Image as ImageIcon, MapPin, Music2 } from "lucide-react";

const features = [[Music2, "Music & memories", "Set the mood before guests arrive."], [MapPin, "Maps for guests", "Make every venue easy to find."], [CalendarDays, "Save the date", "Keep the details close at hand."], [ImageIcon, "A living gallery", "Share more than a single image."]];

export default function ProductExperience() {
  const template = activeTemplates[0];
  return <section className="border-y border-border bg-blush-soft py-20 sm:py-28" aria-labelledby="experience-title"><Container><div className="grid items-center gap-12 lg:grid-cols-[.9fr_1.1fr] lg:gap-24"><div className="mx-auto w-full max-w-[18rem] overflow-hidden rounded-2xl border-8 border-white bg-white shadow-[0_16px_40px_rgba(108,28,55,.12)]"><Image src={template.thumbnail} alt={`${template.name} invitation preview`} width={760} height={980} className="aspect-[4/5] w-full object-cover" /></div><div><p className="eyebrow text-rose">More than a message</p><h2 id="experience-title" className="mt-3 max-w-lg font-display text-5xl font-semibold leading-[.9] tracking-[-.04em] sm:text-6xl">A little more life in every invitation.</h2><p className="mt-6 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">Bring the feeling of your celebration with you. Your invitation can hold the music, places, memories and moments your guests need.</p><div className="mt-8 grid gap-5 sm:grid-cols-2">{features.map(([Icon, title, copy]) => <div key={title} className="flex gap-3 border-t border-border pt-4"><Icon size={19} className="mt-0.5 shrink-0 text-primary" /><div><h3 className="text-sm font-bold">{title}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{copy}</p></div></div>)}</div></div></div></Container></section>;
}
