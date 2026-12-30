import type { Metadata, Viewport } from "next";
import "./globals.css";
import ThemeProvider from "@/components/shared/ThemeProvider";
import { fontVariables } from "@/lib/fonts";

export const viewport: Viewport = {
  themeColor: "#16A34A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_DOMAIN
      ? `https://${process.env.NEXT_PUBLIC_APP_DOMAIN}`
      : "https://clearus.tech"
  ),
  alternates: {
    canonical: "./",
  },
  title: {
    default: "ClearUs — Fast-Track University Clearance Processes",
    template: "%s | ClearUs",
  },
  description:
    "Unified institutional gateway to complete departmental, library, and bursary university clearances online with instant digital verification.",
  applicationName: "ClearUs",
  keywords: [
    "ClearUs",
    "university clearance",
    "student clearance portal",
    "digital academic clearance",
    "Nigeria university clearance",
    "ClearUs Digital Infrastructure Limited",
  ],
  authors: [{ name: "ClearUs Digital Infrastructure Limited" }],
  creator: "ClearUs Digital Infrastructure Limited",
  publisher: "ClearUs Digital Infrastructure Limited",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "https://clearus.tech",
    siteName: "ClearUs",
    title: "ClearUs — Fast-Track University Clearance Processes",
    description:
      "Unified institutional gateway to complete departmental, library, and bursary university clearances online with instant digital verification.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 690,
        alt: "ClearUs — Fast-Track University Clearance Processes",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ClearUs — Fast-Track University Clearance Processes",
    description:
      "Unified institutional gateway to complete departmental, library, and bursary university clearances online with instant digital verification.",
    images: ["/og-image.png"],
    creator: "@clearustech",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <body className="bg-bg-dark text-body antialiased select-none custom-scrollbar">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
