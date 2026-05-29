import type { Metadata, Viewport } from "next";
import { Nunito, Inter } from "next/font/google";
import { config } from "@/lib/config";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const nunito = Nunito({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
});

export const metadata: Metadata = {
  metadataBase: new URL(config.appUrl),
  title: {
    default: `${config.appName} · Year Group 2008 · Busua D/A JSS`,
    template: `%s · ${config.appName}`,
  },
  description:
    "The official portal of the Old Skull Association — Year Group 2008 of Busua D/A JSS. Contributions, welfare, gatherings, and the family that holds us together.",
  applicationName: config.appName,
  openGraph: {
    title: config.appName,
    description: config.associationMotto,
    url: config.appUrl,
    siteName: config.appName,
    locale: "en_GH",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: config.appName },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#1E3A5F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${nunito.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
