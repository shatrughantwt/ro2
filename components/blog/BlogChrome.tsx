"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";

const LINKS = [
  { href: "/blog#app", label: "Home" },
  { href: "/blog#articles", label: "Blog" },
  { href: "/store", label: "Our Store" },
];

export function BlogHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(false);
  const [activeLink, setActiveLink] = useState("Home");

  useEffect(() => {
    const syncActiveLink = () => {
      if (pathname.startsWith("/store")) {
        setActiveLink("Our Store");
      } else if (pathname.startsWith("/blog/") || window.location.hash === "#articles") {
        setActiveLink("Blog");
      } else if (pathname === "/blog") {
        setActiveLink("Home");
      }
    };

    syncActiveLink();
    window.addEventListener("hashchange", syncActiveLink);
    return () => window.removeEventListener("hashchange", syncActiveLink);
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const read = () => {
      const saved = root.dataset.theme;
      setDark(saved ? saved === "dark" : media.matches);
    };

    read();
    media.addEventListener("change", read);
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      media.removeEventListener("change", read);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function toggleTheme() {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const current = root.dataset.theme ? root.dataset.theme === "dark" : media.matches;
    const next = current ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("ss-theme", next);
    } catch {
      // Storage can be unavailable in private mode.
    }
  }

  return (
    <header className={`blog-header${scrolled ? " scrolled" : ""}`}>
      <div className="wrap nav">
        <Link className="logo" href="/blog#app">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.svg" alt="" aria-hidden="true" />
          Shape Squad
        </Link>
        <nav aria-label="Main">
          {LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              aria-current={activeLink === link.label ? "page" : undefined}
              onClick={() => setActiveLink(link.label)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="actions">
          <button
            className="icon-btn"
            id="theme"
            type="button"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={toggleTheme}
          >
            {dark ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4.5" />
                <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 14.5A8.5 8.5 0 019.5 4 8.5 8.5 0 1020 14.5z" />
              </svg>
            )}
          </button>
          <Link className="btn join-button" href="/?join=1" id="join">
            Join
          </Link>
        </div>
      </div>
    </header>
  );
}

export function BlogFooter() {
  return (
    <footer className="blog-footer">
      <div className="wrap blog-footer-content">
        <div>
          <strong>Shape Squad</strong>
          <p>Train together, get stronger.</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/">Gym Home</Link>
          <Link href="/blog">Blog Home</Link>
          <Link href="/store">Store</Link>
          <Link href="/admin" id="adminlink">Admin</Link>
        </nav>
        <div className="blog-footer-socials" aria-label="Social media">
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
