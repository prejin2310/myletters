"use client";

import Image from "next/image";
import Link from "next/link";
import { activeTemplates } from "@/invitation-templates/catalog";

const heroPanels = [
  { template: activeTemplates[1], className: "hero-panel hero-panel--far-left" },
  { template: activeTemplates[0], className: "hero-panel hero-panel--left" },
  { template: activeTemplates[1], className: "hero-panel hero-panel--main" },
  { template: activeTemplates[0], className: "hero-panel hero-panel--right" },
  { template: activeTemplates[1], className: "hero-panel hero-panel--far-right" }
];

export default function HomeHero() {
  return <section className="home-hero" aria-labelledby="home-hero-title"><div className="hero-ambient hero-ambient--one" aria-hidden="true" /><div className="hero-ambient hero-ambient--two" aria-hidden="true" /><div className="hero-inner"><div className="hero-copy"><p className="eyebrow hero-reveal">Digital invitations</p><h1 id="home-hero-title" className="hero-title hero-reveal">Make your moment<br /><em>feel like yours.</em></h1><p className="hero-lede hero-reveal">Beautifully designed invitations made to share.</p><div className="hero-reveal hero-actions"><Link href="/invitations" className="button-primary">Explore invitations</Link><Link href="/custom-design" className="button-secondary">Custom design</Link></div></div><div className="hero-stage" aria-label="Invitation design previews"><div className="hero-color-plane hero-color-plane--left" aria-hidden="true" /><div className="hero-color-plane hero-color-plane--center" aria-hidden="true" /><div className="hero-color-plane hero-color-plane--right" aria-hidden="true" />{heroPanels.map(({ template, className }, index) => <Link href={`/invitations/${template.slug}`} key={`${className}-${index}`} className={className} aria-label={`View ${template.name} invitation`}><Image src={template.thumbnail} alt="" fill priority={index === 2} sizes="(min-width: 1024px) 250px, 30vw" className="object-cover" /></Link>)}</div></div></section>;
}
