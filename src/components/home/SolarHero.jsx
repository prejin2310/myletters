"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Eye, Flower2, Heart, Share2, Sparkles, WandSparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { activeTemplates } from "@/invitation-templates/catalog";

const previews = activeTemplates.slice(0, 6);
const previewTints = {
  "lotus-sacred": "#dce9df",
  "heritage-doorway": "#f1e1cf",
  "botanical-monogram": "#e4eadc",
  "watercolor-bloom": "#f8e2e4",
  "golden-bloom": "#f6ead0",
  "navy-botanical": "#e1e7ef",
};
const benefits = [
  { Icon: WandSparkles, label: "Create in minutes" },
  { Icon: Heart, label: "Make it personal" },
  { Icon: Eye, label: "Preview everything" },
  { Icon: Share2, label: "Share one link" }
];

export default function SolarHero() {
  const sceneRef = useRef(null);
  const [active, setActive] = useState(0);
  const [scrolling, setScrolling] = useState(false);

  useEffect(() => {
    if (previews.length < 2) return undefined;
    const timer = globalThis.setInterval(() => {
      if (!globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) setScrolling(true);
    }, 3000);
    return () => globalThis.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!scrolling) return undefined;
    const timer = globalThis.setTimeout(() => {
      setActive((value) => (value + 1) % previews.length);
      setScrolling(false);
    }, 620);
    return () => globalThis.clearTimeout(timer);
  }, [scrolling]);

  function handlePointerMove(event) {
    const scene = sceneRef.current;
    if (!scene || event.pointerType === "touch") return;
    const bounds = scene.getBoundingClientRect();
    scene.style.setProperty("--cursor-x", `${((event.clientX - bounds.left) / bounds.width - .5) * 2}`);
    scene.style.setProperty("--cursor-y", `${((event.clientY - bounds.top) / bounds.height - .5) * 2}`);
  }

  function resetPointer() {
    sceneRef.current?.style.setProperty("--cursor-x", "0");
    sceneRef.current?.style.setProperty("--cursor-y", "0");
  }

  const current = previews[active];
  const previewSequence = Array.from({ length: previews.length }, (_, index) => previews[(active + index) % previews.length]);

  return <section ref={sceneRef} className="moment-solar" aria-labelledby="solar-hero-title" onPointerMove={handlePointerMove} onPointerLeave={resetPointer} style={{ "--hero-tint": previewTints[current.id] || "#e9eee5" }}>
    <div className="moment-solar-rings" aria-hidden="true"><i /><i /><i /><i /></div>
    <div className="moment-solar-grid" aria-hidden="true" />
    <div className="moment-solar-particles" aria-hidden="true"><Flower2 /><Sparkles /><Heart /><span /><span /><span /></div>
    <div className="moment-solar-copy"><h1 id="solar-hero-title">Your celebration,<br /><em>made to move.</em></h1><p>Choose a design, make it yours, and share one beautiful invitation with everyone you love.</p><div className="moment-solar-actions"><Link href="/invitations">Explore templates <ArrowUpRight size={17} /></Link><Link href="/custom-design">Custom design</Link></div></div>
    <div className="moment-solar-phone" aria-label="Live invitation preview"><div className="moment-phone-frame"><span className="moment-phone-island" aria-hidden="true"><i /></span><span className="moment-phone-button moment-phone-button--left" aria-hidden="true" /><span className="moment-phone-button moment-phone-button--right" aria-hidden="true" /><span className="moment-phone-live"><i /> LIVE PREVIEW</span><div className="moment-phone-screen"><div className={`moment-phone-track ${scrolling ? "is-scrolling" : ""}`}>{previewSequence.map((template, index) => <Link key={`${template.id}-${index}`} href={`/demo/${template.id}`} className="moment-phone-slide" aria-label={`Open ${template.name} preview`} aria-hidden={index > 0} tabIndex={index ? -1 : 0}><Image src={template.thumbnail} alt={`${template.name} invitation template`} fill priority={index === 0 && active === 0} loading={index === 0 && active === 0 ? "eager" : "lazy"} sizes="(max-width: 767px) 210px, 320px" className="object-cover" /></Link>)}</div></div></div></div>
    <div className="moment-solar-benefits">{benefits.map(({ Icon, label }, index) => <span key={label} className={`moment-benefit moment-benefit--${index + 1}`}><Icon size={16} /><b>{label}</b></span>)}</div>
    <p className="moment-solar-note" aria-hidden="true">TAP · EDIT · SHARE</p>
  </section>;
}
