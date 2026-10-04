import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import InfoPageShell from "@/components/layout/InfoPageShell";

export const metadata = { title: "About Us | My Letters", description: "Learn about My Letters and the invitations we create." };

export default function AboutPage() {
  return <InfoPageShell eyebrow="About us" title={<>Every celebration has a story.<br /><em>We help it begin.</em></>} intro="My Letters is a space for digital invitations that feel personal from the first hello."><div className="info-card-grid"><div><span>01 / Design</span><h2>Made for feeling</h2><p>Our collection brings typography, imagery, and movement together for moments worth sharing.</p></div><div><span>02 / Simplicity</span><h2>Easy to make yours</h2><p>Choose a design, add your details, preview it on screen, then publish and share one link.</p></div><div><span>03 / Collaboration</span><h2>Beyond our themes</h2><p>Have another idea? We also take custom design requests shaped by your celebration and feedback.</p></div></div><Link href="/contact?topic=custom-design" className="info-primary-link">Tell us about your moment <ArrowUpRight size={17} /></Link></InfoPageShell>;
}
