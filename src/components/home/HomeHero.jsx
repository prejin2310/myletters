"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LockKeyhole, Send, WandSparkles } from "lucide-react";
import { activeTemplates } from "@/invitation-templates/catalog";

const slides = activeTemplates.slice(0, 3);

export default function HomeHero() {
  const [active, setActive] = useState(0);
  const [scrolling, setScrolling] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const timer = globalThis.setInterval(() => {
      if (globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setScrolling(true);
    }, 2200);
    return () => globalThis.clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    if (!scrolling) return;
    const timer = globalThis.setTimeout(() => {
      setActive((current) => (current + 1) % slides.length);
      setScrolling(false);
    }, 460);
    return () => globalThis.clearTimeout(timer);
  }, [scrolling]);

  const current = slides[active];
  const next = slides[(active + 1) % slides.length];

  return (
    <section className="home-hero product-hero" aria-labelledby="home-hero-title">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-glow hero-glow-one" aria-hidden="true" />
      <div className="hero-glow hero-glow-two" aria-hidden="true" />
      <div className="product-hero-inner">
        <div className="product-hero-copy">
          <h1 id="home-hero-title" className="hero-title">Make your invitation,<br /><em>unforgettable!</em></h1>
          <p className="hero-lede">Personalise your story, then share it with everyone you love.</p>
        </div>

        <div className="hero-showcase" aria-label="Invitation previews and benefits">
          <div className="hero-curve" aria-hidden="true" />
          <div className="hero-float-card hero-float-card-one"><WandSparkles size={20} /><strong>Tap to personalise</strong><p>Change every little detail.</p></div>
          <div className="hero-float-card hero-float-card-two"><Send size={20} /><strong>Share in seconds</strong><p>One beautiful, live link.</p></div>
          <div className="hero-float-card hero-float-card-three"><LockKeyhole size={20} /><strong>Safe and private</strong><p>Trusted encrypted data.</p></div>
          <div className="hero-phone-area" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onPointerDown={() => setPaused(true)}>
            <div className="phone-shell">
              <span className="phone-side-button phone-side-button-left" aria-hidden="true" />
              <span className="phone-side-button phone-side-button-right" aria-hidden="true" />
              <span className="phone-speaker" aria-hidden="true" />
              <span className="phone-live"><span /> DESIGN PREVIEW</span>
              <div className="phone-viewport">
                <div className={`phone-scroll-track ${scrolling ? "is-scrolling" : ""}`}>
                  {[current, next].map((template, index) => <Link key={`${template.id}-${index}`} href={`/demo/${template.id}`} aria-label={`Open live preview of ${template.name}`} aria-hidden={index === 1} tabIndex={index === 0 ? 0 : -1} className="phone-screen">
                    <Image src={template.thumbnail} alt={`${template.name} invitation template`} fill priority={index === 0 && active === 0} sizes="(max-width: 767px) 200px, 240px" className="object-cover" />
                  </Link>)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
