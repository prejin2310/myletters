import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/home/Footer";
import Container from "@/components/ui/Container";

export const metadata = { title: "Custom Design | My Letter" };

export default function CustomDesignPage() {
  return <><Navbar /><main className="min-h-svh bg-surface-subtle px-5 pb-24 pt-36 sm:px-8 sm:pt-44"><Container><div className="mx-auto max-w-3xl text-center"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-rose">Made just for you</p><h1 className="mt-4 font-serif text-6xl leading-[.92] tracking-[-.05em] text-foreground sm:text-7xl">Dream it.<br /><em className="text-primary">We’ll design it.</em></h1><p className="mx-auto mt-7 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">Have a different kind of celebration in mind? Tell us what you’re imagining and we’ll make an invitation that feels unmistakably yours.</p><div className="mx-auto mt-12 max-w-xl rounded-3xl border border-border bg-white p-6 text-left shadow-sm sm:p-8"><p className="font-serif text-3xl text-foreground">Tell us about your moment</p><p className="mt-3 text-sm leading-6 text-muted-foreground">Custom design requests are coming soon. For now, explore our collection and find a starting point you love.</p><a href="/invitations" className="mt-7 inline-flex min-h-11 items-center rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-hover">Explore invitations ↗</a></div></div></Container></main><Footer /></>;
}
