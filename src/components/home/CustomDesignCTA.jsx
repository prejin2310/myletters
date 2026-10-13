"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionReveal from "@/components/home/SectionReveal";

export default function CustomDesignCTA() {
  return (
    <SectionReveal as="section" className="custom-section" aria-labelledby="custom-design-title">
      <Container>
        <div className="custom-mosaic-intro">
          <div><span className="custom-eyebrow">04 / Custom Design</span><h2 id="custom-design-title">We design beyond<br /><em>the template.</em></h2></div>
          <div><p>Have a special invitation idea in mind? Tell us how you want it to look, and we'll create it just for you. From colours and photos to animations and special details, we'll work with you to bring your ideas to life.</p><Link href="/contact?topic=custom-design" className="custom-intro-link">Contact us for a custom design <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
        </div>
      </Container>
    </SectionReveal>
  );
}
