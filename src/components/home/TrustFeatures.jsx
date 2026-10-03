import Container from "@/components/ui/Container";
import { trustFeatures } from "@/data/home";

export default function TrustFeatures() {
  return <section className="border-y border-border bg-white py-10 sm:py-14"><Container><div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{trustFeatures.slice(0, 4).map((feature, index) => <article key={feature.title} className="flex gap-4"><span className="text-xs font-bold tracking-[.18em] text-rose">0{index + 1}</span><div><h2 className="font-serif text-xl text-foreground">{feature.title}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{feature.copy}</p></div></article>)}</div></Container></section>;
}
