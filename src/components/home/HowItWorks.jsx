"use client";

import Container from "@/components/ui/Container";
import SectionReveal from "@/components/home/SectionReveal";
import { Eye, Globe2, LayoutTemplate, PenLine, Share2 } from "lucide-react";

const steps = [
  { title: "Pick", detail: "Choose a design that fits your celebration.", Icon: LayoutTemplate },
  { title: "Make it yours", detail: "Add your names, photos, venue, and story.", Icon: PenLine },
  { title: "Review", detail: "See your invitation exactly as guests will.", Icon: Eye },
  { title: "Publish", detail: "Set it live whenever every detail feels right.", Icon: Globe2 },
  { title: "Send", detail: "Share one beautiful link with everyone.", Icon: Share2 },
];

export default function HowItWorks() {
  return (
    <SectionReveal as="section" className="process-blocks" aria-labelledby="how-it-works-title">
      <Container>
        <header className="process-blocks-head">
          <p>03 / HOW IT WORKS</p>
          <div>
            <h2 id="how-it-works-title">From an idea to an invitation.</h2>
            <span>Five simple moments</span>
          </div>
        </header>
        <ol className="process-blocks-list">
          {steps.map(({ Icon, title, detail }, index) => (
            <li key={title} className="process-block">
              <div className="process-block-count">{String(index + 1).padStart(2, "0")}</div>
              <span className="process-block-icon"><Icon size={19} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{detail}</p>
              <i aria-hidden="true" />
            </li>
          ))}
        </ol>
      </Container>
    </SectionReveal>
  );
}
