import type { Metadata, Viewport } from "next";
import { inter, outfit } from "@/lib/fonts";
import { SITE } from "@/lib/site";
import "./home.css";
import "../card-select.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: "Shape Squad Fitness Centre — Ladies & Gents Gym | Anantpur, Rewa",
  description:
    "Shape Squad Fitness Centre — premium ladies and gents gym in Anantpur, Rewa, Madhya Pradesh. Strength training, cardio, personal coaching and more. Call +91 88711 82361.",
  icons: { icon: "/images/logo.svg" },
};

export const viewport: Viewport = {
  themeColor: "#050505",
};

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
