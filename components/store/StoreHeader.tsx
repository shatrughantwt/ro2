"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";

export function StoreHeader() {
  const pathname = usePathname();
  const { count, openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(false);
  const [activeLink, setActiveLink] = useState("Home");
  const [menuOpen, setMenuOpen] = useState(false);
  const home = pathname === "/store";

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const syncActiveLink = () => {
      if (pathname === "/store") {
        const hash = window.location.hash;
        setActiveLink(hash === "#about" ? "About" : hash === "#shop" ? "Our Products" : "Home");
      } else if (pathname.startsWith("/store/") && !pathname.startsWith("/store/checkout")) {
        setActiveLink("Our Products");
      } else if (pathname.startsWith("/blog")) {
        setActiveLink("Blog");
      } else {
        setActiveLink("");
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

  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const setHeight = () =>
      document.documentElement.style.setProperty("--nav-h", `${header.clientHeight}px`);
    setHeight();
    const observer = new ResizeObserver(setHeight);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.classList.toggle("scrolled", scrolled);
  }, [scrolled]);

  function toggleTheme() {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const current = root.dataset.theme ? root.dataset.theme === "dark" : media.matches;
    const next = current ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be unavailable in private mode.
    }
  }

  const isSolid = scrolled || !home;

  return (
    <header className={isSolid ? "solid" : undefined}>
      <nav aria-label="Main">
        <Link className="logo" href="/store" onClick={() => setMenuOpen(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.svg" alt="" aria-hidden="true" />
          Shape Squad
        </Link>
        <ul className={`links${menuOpen ? " open" : ""}`} id="store-mobile-menu">
          <li>
            <Link href="/store" aria-current={activeLink === "Home" ? "true" : undefined} onClick={() => { setActiveLink("Home"); setMenuOpen(false); }}>
              Home
            </Link>
          </li>
          <li>
            <Link href="/store#about" aria-current={activeLink === "About" ? "true" : undefined} onClick={() => { setActiveLink("About"); setMenuOpen(false); }}>
              About
            </Link>
          </li>
          <li>
            <Link href="/blog" aria-current={activeLink === "Blog" ? "true" : undefined} onClick={() => { setActiveLink("Blog"); setMenuOpen(false); }}>
              Blog
            </Link>
          </li>
          <li>
            <Link href="/store#shop" aria-current={activeLink === "Our Products" ? "true" : undefined} onClick={() => { setActiveLink("Our Products"); setMenuOpen(false); }}>
              Our Products
            </Link>
          </li>
          <li>
            <Link href="/store/admin" onClick={() => setMenuOpen(false)}>Store Admin</Link>
          </li>
          <li className="mobile-join">
            <Link className="mobile-join-link" href="/?join=1" onClick={() => setMenuOpen(false)}>
              Join Now
            </Link>
          </li>
        </ul>
        <div className="actions">
          <button
            className="mobile-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="store-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
          <button
            className="theme"
            id="theme"
            type="button"
            data-dark={dark}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={toggleTheme}
          >
            <svg className="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 14.5A8.5 8.5 0 0012 3a8.5 8.5 0 108.5 11.5Z" />
            </svg>
            <svg className="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5" />
            </svg>
          </button>
          <button
            className="btn cart-button"
            id="cart-button"
            type="button"
            aria-label={`Shopping cart, ${count} items`}
            onClick={openCart}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 4h2l2.1 11.2a2 2 0 002 1.6h8.7a2 2 0 001.9-1.4L22 8H6" />
              <circle cx="10" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>
            <span className="cart-count" id="cart-count" aria-live="polite">
              {count}
            </span>
          </button>
          <Link className="btn desktop-join" href="/?join=1" id="join">
            Join
          </Link>
        </div>
      </nav>
    </header>
  );
}
