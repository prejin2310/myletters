import "./globals.css";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { ToastProvider } from "@/components/ui/ToastProvider";
import MomentiaLoader from "@/components/ui/MomentiaLoader";
import { siteConfig } from "@/config/site";
import Script from "next/script";

export const metadata = {
  title: `${siteConfig.name} | Digital invitations with a little more feeling`,
  description: "A premium home for beautifully made digital invitations."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body><Script src="https://sdk.cashfree.com/js/v3/cashfree.js" strategy="afterInteractive" /><MomentiaLoader /><ToastProvider><AuthProvider>{children}</AuthProvider></ToastProvider></body>
    </html>
  );
}
