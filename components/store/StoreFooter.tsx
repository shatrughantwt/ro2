import Link from "next/link";
import { SITE } from "@/lib/site";

export function StoreFooter() {
  return (
    <footer className="store-footer">
      <div className="store-footer-inner">
        <div className="store-footer-brand">
          <Link href="/store">Shape Squad</Link>
          <p>Training essentials for every workout.</p>
        </div>
        <nav aria-label="Footer navigation">
          <Link href="/">Gym Home</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/store">Store Home</Link>
        </nav>
        <div className="store-footer-socials" aria-label="Social media">
          <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href={SITE.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>
          <a href={SITE.youtube} target="_blank" rel="noopener noreferrer">YouTube</a>
          <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </div>
        <small>© {new Date().getFullYear()} Shape Squad. All rights reserved.</small>
      </div>
    </footer>
  );
}
