import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const title = "Стратегийн удирдлага — TWOGO";
const description = "СЭЗИС-ийн MGM121 хичээлийн багийн төсөл. Стратегийн удирдлагын 7 үндсэн хэсгийг оюуны зураглал болон түүний дэлгэрэнгүй тайлбаруудтай.";
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const metadataBase = new URL(
  process.env.SITE_URL ??
    (productionHost ? `https://${productionHost}` : "http://localhost:3000"),
);
const image = {
  url: "/twogo-og.png",
  width: 1200,
  height: 630,
  alt: "TWOGO лого болон стратегийн удирдлагын оюуны зураглал",
};

export const metadata: Metadata = {
  metadataBase,
  applicationName: "TWOGO",
  authors: [{ name: "TWOGO" }],
  creator: "TWOGO",
  publisher: "TWOGO",
  icons: {
    icon: [
      { url: "/twogo-icon.svg", type: "image/svg+xml" },
      { url: "/twogo-favicon.ico", type: "image/x-icon", sizes: "any" },
    ],
    shortcut: "/twogo-favicon.ico",
    apple: [{ url: "/twogo-apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  title: "Стратегийн удирдлага | TWOGO",
  description,
  openGraph: { title, description, type: "website", locale: "mn_MN", siteName: "TWOGO", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="mn"><body>{children}</body></html>;
}