import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/home/Footer";
import Container from "@/components/ui/Container";

export const metadata = { title: "Data Storage Policy | Momentia", description: "A clear guide to how Momentia keeps your account and invitation information." };

const sections = [
  { id: "account", number: "01", title: "Your account and invitations", body: <>We keep the information needed to run your Momentia account and help you create, save, publish, and manage invitations. This can include your profile details, invitation content, messages you send us, and the records needed to support your order. Your unpublished work is available only to you when you are signed in. Once you publish an invitation, the details you choose to share can be viewed by people who have its link.</> },
  { id: "uploads", number: "02", title: "Photos and other uploads", body: <>Photos and other media you add are kept so they can appear in your invitation. We protect access to your uploads and use them only to provide the invitation experience you create. Please remember that any photo or detail included in a published invitation can be seen by anyone you share its link with.</> },
  { id: "payments", number: "03", title: "Payments and orders", body: <>When you make a purchase, we keep the order details needed to confirm payment, provide your purchase, and help with support. We do not keep your card or bank details in Momentia.</> },
  { id: "retention", number: "04", title: "How long we keep information", body: <>We keep information only for as long as it is needed to provide our services or meet legal and business requirements. Unpaid invitation drafts may be removed after 15 days. Media from purchased invitations may become eligible for deletion 30 days after the event. Some completed order records may need to be kept for a longer period.</> },
  { id: "requests", number: "05", title: "Your choices", body: <>You can edit your profile and invitation details from your Momentia account. You can also delete unpublished drafts. If you need help with a published invitation, uploaded media, or personal information, please send us a <Link href="/contact?topic=privacy">privacy request</Link>. We will review your request and let you know what we can do.</> }
];

export default function DataStoragePolicyPage() {
  return <><Navbar /><main className="privacy-page"><Container><header className="privacy-header"><div><p className="privacy-kicker">Momentia / Legal</p><h1>Data storage policy</h1></div><p>Last updated: <time dateTime="2026-10-12">12 October 2026</time></p></header><div className="privacy-layout"><aside className="privacy-aside"><p>On this page</p><nav aria-label="Data storage policy sections">{sections.map(({ id, number, title }) => <a key={id} href={`#${id}`}><span>{number}</span>{title}</a>)}</nav></aside><article className="privacy-content">{sections.map(({ id, number, title, body }) => <section id={id} key={id}><div className="privacy-section-number">{number}</div><div><h2>{title}</h2><p>{body}</p></div></section>)}<div className="privacy-closing">Momentia <span>—</span> Your moments matter. We look after them with care.</div></article></div></Container></main><Footer /></>;
}
