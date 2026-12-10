"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const NAV_LINKS = [
  { href: "#about", label: "About" },
  { href: "#showcase", label: "Gallery" },
  { href: "#membership", label: "Membership" },
  { href: "#contact", label: "Contact" },
];

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <nav id="main-nav" className={scrolled ? "scrolled" : undefined}>
        <a href="#hero" className="nav-brand" onClick={close}>
          <img src="/images/logo.svg" alt="Shape Squad" className="nav-logo-img" />
          <div className="nav-brand-text">
            SHAPE <span>SQUAD</span>
          </div>
        </a>
        <ul className="nav-links">
          {NAV_LINKS.slice(0, 1).map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
          <li className="nav-dropdown">
            <details
              onMouseEnter={(event) => {
                if (window.matchMedia("(hover: hover)").matches) event.currentTarget.open = true;
              }}
              onMouseLeave={(event) => {
                if (window.matchMedia("(hover: hover)").matches) event.currentTarget.open = false;
              }}
            >
              <summary>Our Services</summary>
              <ul className="nav-dropdown-menu">
                <li>
                  <a href="#programs">Program</a>
                </li>
                <li>
                  <Link href="/store">Our Store</Link>
                </li>
                <li>
                  <Link href="/blog">Fitness Blogs</Link>
                </li>
              </ul>
            </details>
          </li>
          {NAV_LINKS.slice(1).map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>
        <a href="#contact" className="nav-cta">
          Join Now
        </a>
        <button
          className={`hamburger${open ? " active" : ""}`}
          id="hamburger"
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>
      </nav>

      <div className={`mobile-menu${open ? " active" : ""}`} id="mobile-menu" aria-hidden={!open}>
        <a href="#about" onClick={close}>
          About
        </a>
        <details className="mobile-services-dropdown">
          <summary>Our Services</summary>
          <a href="#programs" onClick={close}>
            Program
          </a>
          <Link href="/store" onClick={close}>
            Our Store
          </Link>
          <Link href="/blog" onClick={close}>
            Fitness Blogs
          </Link>
        </details>
        <a href="#showcase" onClick={close}>
          Gallery
        </a>
        <a href="#membership" onClick={close}>
          Membership
        </a>
        <a href="#contact" onClick={close}>
          Contact
        </a>
        <a href="tel:+918871182361" style={{ color: "var(--blue-primary)" }} onClick={close}>
          Call Now
        </a>
      </div>
    </>
  );
}
