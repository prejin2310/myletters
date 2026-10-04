import ContactForm from "@/components/contact/ContactForm";
import InfoPageShell from "@/components/layout/InfoPageShell";

export const metadata = { title: "Contact Us | My Letters", description: "Ask a question or tell us about a custom invitation idea." };

export default async function ContactPage({ searchParams }) {
  const { topic } = await searchParams;
  return <InfoPageShell eyebrow="Contact us" title={<>Tell us what<br /><em>you&apos;re imagining.</em></>} intro="Have a question, a custom design idea, or a privacy request? Send us a message below."><div className="contact-layout"><div><p className="eyebrow">A note to our team</p><h2>Your ideas are welcome here.</h2><p>For a custom invitation, share the occasion, the style you love, and the details you want to feel different from our existing themes.</p></div><ContactForm initialTopic={topic} /></div></InfoPageShell>;
}
