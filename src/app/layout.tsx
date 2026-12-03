import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { connection } from "next/server";
import { site } from "@config/survey";
import "./globals.css";

const figtree = localFont({
  src: [
    { path: "../fonts/figtree-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/figtree-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/figtree-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../fonts/figtree-latin-800-normal.woff2", weight: "800", style: "normal" },
    { path: "../fonts/figtree-latin-900-normal.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: { type: "website", siteName: site.name, title: site.name, description: site.description, url: "/" },
  twitter: { card: "summary_large_image", title: site.name, description: site.description },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Every page renders per request so it can carry the CSP nonce set in src/proxy.ts.
  await connection();
  return (
    <html lang="en" className={figtree.variable}>
      <body>{children}</body>
    </html>
  );
}
