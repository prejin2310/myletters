import Container from "@/components/ui/Container";
import SocialLinks from "@/components/shared/SocialLinks";

export default function TrustLine() {
  return (
    <div className="border-b border-border bg-blush-soft/65">
      <Container className="flex min-h-10 items-center justify-between gap-2 text-[0.7rem] font-semibold tracking-[0.03em] text-primary sm:text-xs">
        <span>Beautiful digital invitations for every celebration.</span>
        <SocialLinks theme="light" className="scale-75 origin-right sm:scale-90" />
      </Container>
    </div>
  );
}
