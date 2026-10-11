import Navbar from "@/components/layout/Navbar";
import AuthGate from "@/components/auth/AuthGate";
import AccountForm from "@/components/account/AccountForm";
import AccountBackButton from "@/components/account/AccountBackButton";

export const metadata = { title: "Account | My Letter" };

export default function AccountPage() {
  return <AuthGate returnTo="/account"><Navbar /><main className="account-page account-page-clean"><div className="account-shell"><AccountBackButton /><header className="account-intro"><div><p>ACCOUNT SETTINGS</p><span>Manage the details used across your invitations.</span></div></header><section className="account-profile-panel" aria-labelledby="profile-heading"><div className="account-profile-title"><div><p>PROFILE</p><h2 id="profile-heading">Personal details</h2></div><span>Saved securely to your account</span></div><AccountForm /></section></div></main></AuthGate>;
}
