import type { Metadata } from "next";
import { bricolage, figtree } from "@/lib/fonts";
import { CartDrawer } from "@/components/store/CartDrawer";
import { CartProvider } from "@/components/store/CartProvider";
import { StoreHeader } from "@/components/store/StoreHeader";
import { StoreFooter } from "@/components/store/StoreFooter";
import "./store.css";
import "../card-select.css";

export const metadata: Metadata = {
  title: {
    default: "Shape Squad Store — Gym clothing and training essentials",
    template: "%s | Shape Squad Store",
  },
  description:
    "Performance tees, training layers and gym essentials built for every workout. Cash on delivery across India.",
  icons: { icon: "/images/logo.svg" },
};

const themeScript = `try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${figtree.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <CartProvider>
          <StoreHeader />
          {children}
          <StoreFooter />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
