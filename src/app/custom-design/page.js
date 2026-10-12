import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/home/Footer";
import Container from "@/components/ui/Container";

export const metadata = { title: "Custom Design | Momentia", description: "Request an invitation designed around your celebration and feedback." };

const steps = [["01", "Share your vision", "Tell us about the occasion, your style, and the details you want your guests to feel."], ["02", "Shape it together", "We turn your ideas into a design direction, then refine it with your feedback."], ["03", "Make it yours", "Receive a digital invitation that feels personal, polished, and ready to share."]];

export default function CustomDesignPage() {
  return <><Navbar /><main className="custom-design-page"><Container className="custom-design-shell"><header className="custom-design-header"><div><p>01 / CUSTOM DESIGN</p><h1>Made around <em>your moment.</em></h1></div><div><p>Have something different in mind? We create custom digital invitations shaped around your celebration, your ideas, and the details that matter most.</p><Link href="/contact?topic=custom-design">Start a custom design <ArrowUpRight size={16} aria-hidden="true" /></Link></div></header><section className="custom-design-steps" aria-label="How custom design works">{steps.map(([number, title, detail]) => <article key={number}><span>{number}</span><h2>{title}</h2><p>{detail}</p></article>)}</section><section className="custom-design-note"><p>Not sure where to begin?</p><h2>Send us your idea. We&apos;ll help shape the rest.</h2><Link href="/contact?topic=custom-design">Contact Momentia <ArrowUpRight size={16} aria-hidden="true" /></Link></section></Container></main><Footer /></>;
}
