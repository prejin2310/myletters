import ContactForm from "@/components/contact/ContactForm";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/home/Footer";
import Container from "@/components/ui/Container";

export const metadata = { title: "Contact Us | Momentia", description: "Ask a question or tell us about a custom invitation idea." };

export default async function ContactPage({ searchParams }) {
  const { topic } = await searchParams;
  return <><Navbar /><main className="contact-page"><Container><header className="contact-page-header contact-page-header--simple"><h1>Contact us</h1><p>We&apos;re here to help with your invitation, a custom design, or a privacy request.</p></header><div className="contact-page-layout contact-page-layout--simple"><ContactForm initialTopic={topic} /></div></Container></main><Footer /></>;
}
