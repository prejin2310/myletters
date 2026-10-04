import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { siteConfig } from "@/config/site";
import Script from "next/script";

const bodyFont = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"]
});

const displayFont = Cormorant_Garamond({
  variable: "--font-display-face",
  subsets: ["latin"],
  weight: ["500", "600", "700"]
});

export const metadata = {
  title: `${siteConfig.name} | Digital invitations with a little more feeling`,
  description: "A premium home for beautifully made digital invitations."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${bodyFont.variable} ${displayFont.variable}`}><Script src="https://sdk.cashfree.com/js/v3/cashfree.js" strategy="afterInteractive" /><ToastProvider><AuthProvider>{children}</AuthProvider></ToastProvider></body>
    </html>
  );
}
