import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import ServiceWorkerRegister from '@/components/ServiceWorkerRegister';

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-satoshi",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#FFF9F0",
};

export const metadata: Metadata = {
  title: "CHEF4 — Premium Global Restaurant, Commerce & On-Demand Delivery",
  description:
    "A premium international restaurant and local-commerce marketplace with transparent merchant economics, accurate orders, fair courier dispatch, and light-first design.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "default",
    "apple-mobile-web-app-title": "CHEF4",
    "theme-color": "#FFF9F0",
    "msapplication-TileColor": "#FFF9F0",
    "msapplication-TileImage": "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${geistMono.variable}`}>
      <body className="antialiased bg-[#FFF9F0] text-[#292725] selection:bg-[#E86F45]/20 selection:text-[#292725]">
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
