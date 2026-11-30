import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LiveTicker from "@/components/LiveTicker";
import SiteRibbon from "@/components/SiteRibbon";
import LivePopups from "@/components/LivePopups";

export const metadata: Metadata = {
  title: {
    default: "Secure Capitals International | Since 2001",
    template: "%s | Secure Capitals International",
  },
  description: "Secure Your Future. Grow Your Capital. Anywhere In The World. One bank for the whole world — bank, save, borrow and invest globally.",
  keywords: ["international banking", "global wealth", "loans", "savings", "investments", "trading", "gold", "forex", "crypto"],
  metadataBase: new URL("https://securecapitalsinternational.com"),
  authors: [{ name: "Secure Capitals International" }],
  openGraph: {
    title: "Secure Capitals International — Since 2001",
    description: "Secure Your Future. Grow Your Capital. Anywhere In The World.",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0A1931",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="flex min-h-screen flex-col bg-navy-950 text-navy-100">
        <SiteRibbon />
        <Header />
        <LiveTicker />
        <main className="flex-1">{children}</main>
        <Footer />
        <LivePopups />
      </body>
    </html>
  );
}
