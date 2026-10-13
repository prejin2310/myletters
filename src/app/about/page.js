import Link from "next/link";
import { ArrowUpRight, HeartHandshake, PanelsTopLeft, Sparkles } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/home/Footer";
import Container from "@/components/ui/Container";

export const metadata = { title: "About Us | Momentia", description: "Learn about Momentia and the invitations we create." };

const principles = [
  { icon: Sparkles, number: "01", title: "Made for feeling", text: "We bring typography, imagery, and movement together for moments worth sharing." },
  { icon: PanelsTopLeft, number: "02", title: "Easy to make yours", text: "Choose a design, add your details, preview it, then publish one link to share." },
  { icon: HeartHandshake, number: "03", title: "Designed around you", text: "For a different vision, our custom design service starts with your celebration." }
];

export default function AboutPage() {
  return <><Navbar /><main className="about-page"><Container><section className="about-intro"><div><p className="eyebrow">About Momentia</p><h1>Invitations for the moments<br /><em>you want to remember.</em></h1></div><p>Momentia is a home for digital invitations that feel personal from the first hello—thoughtful in detail, simple to make, and beautiful to share.</p></section><section className="about-principles" aria-label="What guides us">{principles.map(({ icon: Icon, number, title, text }) => <article key={number}><span className="about-principle-icon"><Icon size={18} strokeWidth={1.7} /></span><span className="about-principle-number">{number}</span><h2>{title}</h2><p>{text}</p></article>)}</section><section className="about-cta"><div><p className="eyebrow">A celebration of your own</p><h2>Have a different idea in mind?</h2><p>Tell us what you are celebrating and we will help shape an invitation that feels unmistakably yours.</p></div><Link href="/contact?topic=custom-design" className="button-primary">Start a conversation <ArrowUpRight size={16} /></Link></section></Container></main><Footer /></>;
}
