import "./globals.css";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { ToastProvider } from "@/components/ui/ToastProvider";
import MomentiaLoader from "@/components/ui/MomentiaLoader";
import NavigationFeedback from "@/components/ui/NavigationFeedback";
import { siteConfig } from "@/config/site";

export const metadata = {
  title: `${siteConfig.name} | Digital invitations with a little more feeling`,
  description: "A premium home for beautifully made digital invitations."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body><MomentiaLoader /><NavigationFeedback /><ToastProvider><AuthProvider>{children}</AuthProvider></ToastProvider></body>
    </html>
  );
}
