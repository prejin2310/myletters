import AuthGate from "@/components/auth/AuthGate";
import Navbar from "@/components/layout/Navbar";

export default async function CustomizePage({ params }) {
  const { templateSlug } = await params;
  const returnTo = `/customize/${templateSlug}`;
  return <AuthGate returnTo={returnTo}><Navbar /><main className="grid min-h-svh place-items-center bg-surface-subtle px-6 text-center"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-rose">{templateSlug.replaceAll("-", " ")}</p><h1 className="mt-4 font-serif text-6xl leading-none text-foreground">Your invitation editor is coming next.</h1><p className="mx-auto mt-5 max-w-md text-sm leading-7 text-muted-foreground">Your profile is ready. We will bring the editor here in the next phase.</p></div></main></AuthGate>;
}
