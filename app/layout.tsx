import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import PawCursorTrail from "@/components/layout/PawCursorTrail";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ISFEST UMN 2027 | The Nine Trails Adventure",
    template: "%s | ISFEST UMN 2027",
  },
  description:
    "Portal resmi kompetisi Information Systems Festival (ISFEST) 2027 Universitas Multimedia Nusantara. Bertema The Nine Trails Adventure: Chase the Unknown, Beyond the Ordinary. Ikuti kompetisi UI/UX, Data Science, Mobile Legends, dan Valorant.",
  keywords: [
    "ISFEST 2027",
    "ISFEST UMN",
    "Nine Trails Adventure",
    "Chase the Unknown",
    "UI/UX Competition",
    "Data Science Competition",
    "Valorant Tournament",
    "Mobile Legends Tournament",
    "Nine Trails Adventure",
  ],
  authors: [{ name: "Panitia ISFEST UMN 2027" }],
  icons: {
    icon: "/logo isfest/logo-isfest.png",
    shortcut: "/logo isfest/logo-isfest.png",
    apple: "/logo isfest/logo-isfest.png",
  },
  openGraph: {
    title: "ISFEST 2027 | The Nine Trails Adventure",
    description:
      "Portal resmi kompetisi Information Systems Festival (ISFEST) 2027 Universitas Multimedia Nusantara. Bertema The Nine Trails Adventure: Chase the Unknown, Beyond the Ordinary.",
    images: ["/logo isfest/logo-isfest.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "ISFEST 2027 | The Nine Trails Adventure",
    description:
      "Portal resmi kompetisi Information Systems Festival (ISFEST) 2027 Universitas Multimedia Nusantara.",
    images: ["/logo isfest/logo-isfest.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="h-full antialiased dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Outfit:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col text-[#f4ede0] relative overflow-x-hidden selection:bg-[#f5b324] selection:text-[#081c12]">
        <PawCursorTrail />
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
