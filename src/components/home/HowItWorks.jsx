import Container from "@/components/ui/Container";

const steps = [["01", "Choose a design"], ["02", "Make it yours"], ["03", "Preview & publish"], ["04", "Share your invitation"]];

export default function HowItWorks() {
  return <section className="how-section" aria-labelledby="how-it-works-title"><Container><div className="section-heading"><div><p className="eyebrow">How it works</p><h2 id="how-it-works-title">From first look<br /><em>to shared.</em></h2></div><p className="section-note">A beautiful invitation is only a few simple steps away.</p></div><ol className="how-grid">{steps.map(([number, title]) => <li key={number}><span className="how-number">{number}</span><span className="how-title">{title}</span></li>)}</ol></Container></section>;
}
