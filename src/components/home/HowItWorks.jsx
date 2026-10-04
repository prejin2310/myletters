"use client";

import { useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import Container from "@/components/ui/Container";

const steps = [
  { title: "Choose", detail: "Explore the collection and pick an invitation that feels right for your occasion." },
  { title: "Personalize", detail: "Add your names, date, venue, photos, and message. Make every detail yours with a few taps." },
  { title: "Preview", detail: "See the finished invitation on screen and make any last changes before it goes live." },
  { title: "Pay and Publish", detail: "When you love how it looks, complete payment and publish your invitation in minutes." },
  { title: "Share", detail: "Send your invitation link to friends and family, wherever they are." }
];

export default function HowItWorks() {
  const [openStep, setOpenStep] = useState(0);

  return (
    <section className="how-section" aria-labelledby="how-it-works-title">
      <Container>
        <div className="section-heading">
          <div><p className="eyebrow">How it works</p><h2 id="how-it-works-title">No forms. No code.<br /><em>Just your story.</em></h2></div>
          <p className="section-note">Five simple steps from finding your design to sharing your moment.</p>
        </div>
        <ol className="how-steps">
          {steps.map((step, index) => {
            const open = openStep === index;
            return (
              <li key={step.title} className={`how-step ${open ? "is-open" : ""}`}>
                <button type="button" aria-expanded={open} aria-controls={`how-step-panel-${index}`} onClick={() => setOpenStep(open ? -1 : index)} className="how-step-trigger">
                  <span className="how-step-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="how-step-title">{step.title}</span>
                  <span className="how-step-arrow">{open ? <ArrowUpRight size={22} aria-hidden="true" /> : <ArrowDownRight size={22} aria-hidden="true" />}</span>
                </button>
                <div id={`how-step-panel-${index}`} className="how-step-panel" hidden={!open}><p>{step.detail}</p></div>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
