import AuthGate from "@/components/auth/AuthGate";
import Navbar from "@/components/layout/Navbar";
import DemoPayUShell from "@/components/publish/DemoPayUShell";

export default function DemoPaymentPage() {
  return <AuthGate returnTo="/payment/demo"><div className="publish-platform"><Navbar /><DemoPayUShell /></div></AuthGate>;
}
