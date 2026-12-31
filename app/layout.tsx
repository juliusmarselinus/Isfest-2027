import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Cinzel, Outfit } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import MascotGuide from "@/app/components/layout/MascotGuide";
import "./globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-cinzel",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#081c12",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    (process.env.NEXT_PUBLIC_SITE_URL || "https://isfestumn.my.id").replace(/\/$/, "")
  ),
  applicationName: "ISFEST 2027 UMN",
  appleWebApp: { title: "ISFEST 2027 UMN" },
  title: {
    default: "ISFEST UMN 2027 | The Nine Trails Adventure",
    template: "%s | ISFEST UMN 2027",
  },
  description:
    "Portal resmi kompetisi Information Systems Festival (ISFEST) 2027 Universitas Multimedia Nusantara. Bertema The Nine Trails Adventure: Chase the Unknown, Beyond the Ordinary. Ikuti kompetisi UI/UX, Data Science, Mobile Legends, dan Valorant.",
  keywords: [
    "ISFEST 2027",
    "ISFEST",
    "ISFEST UMN 2027",
    "Information Systems Festival 2027 UMN",
    "The Nine Trails Adventure",
    "Chase the Unknown",
    "UI/UX Competition",
    "Data Competition",
    "Data Science Competition",
    "Valorant Tournament",
    "Mobile Legends Tournament",
    "Universitas Multimedia Nusantara",
    "HIMSI UMN",
    "Sistem Informasi UMN",
    "Lomba IT Mahasiswa",
  ],
  authors: [{ name: "Panitia ISFEST UMN 2027" }],
  icons: {
    icon: "/logo isfest/logo-isfest.png",
    shortcut: "/logo isfest/logo-isfest.png",
    apple: "/logo isfest/logo-isfest.png",
  },
  openGraph: {
    title: "ISFEST UMN 2027 | The Nine Trails Adventure",
    description:
      "Portal resmi kompetisi Information Systems Festival (ISFEST) 2027 oleh Universitas Multimedia Nusantara.",
    url: "/",
    siteName: "UMN Information Systems Festival 2027",
    images: [
      {
        url: "/logo isfest/logo-isfest.png",
        width: 800,
        height: 600,
        alt: "UMN Information Systems Festival 2027",
      },
    ],
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ISFEST UMN 2027 | The Nine Trails Adventure",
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
    <html lang="id" className={`${cinzel.variable} ${outfit.variable} h-full antialiased dark`}>
      <body className="min-h-full flex flex-col text-[#f4ede0] relative overflow-x-hidden selection:bg-[#f5b324] selection:text-[#081c12]">
        {children}
        <Suspense fallback={null}>
          <MascotGuide />
        </Suspense>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
