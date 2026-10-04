import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/home/Footer";
import Container from "@/components/ui/Container";

export const metadata = { title: "Custom Design | My Letters", description: "Request an invitation designed around your celebration and feedback." };

export default function CustomDesignPage() {
  return <><Navbar /><main className="info-page"><Container><div className="info-page-intro"><p className="eyebrow">Made just for you</p><h1>Can't find the one?<br /><em>We'll create it for you.</em></h1><p>Have something different in mind? Tell us about your celebration, your style, and the details that matter to you. We’ll create a custom digital invitation shaped around your story.</p><Link href="/contact?topic=custom-design" className="info-primary-link">Start Your Custom Design <ArrowUpRight size={17} /></Link></div><div className="info-card-grid"><div><span>01</span><h2>Share your vision</h2><p>Describe the occasion, colours, references, and details you would love to see.</p></div><div><span>02</span><h2>Shape it together</h2><p>Tell us what works and what should change as the design takes form.</p></div><div><span>03</span><h2>Make it yours</h2><p>We create a digital invitation that feels distinct from the listed themes.</p></div></div></Container></main><Footer /></>;
}
