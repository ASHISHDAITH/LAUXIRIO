"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { business } from "@/config/business";

const links = [
  ["About", "/about"],
  ["Services", "/services"],
  ["Lookbook", "/gallery"],
  ["Artists", "/artists"],
  ["Studio", "/experience"],
  ["Journal", "/journal"],
];

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <header className={scrolled ? "nav-wrap scrolled" : "nav-wrap"}>
        <Link className="brand" href="/" aria-label={`${business.name} home`}>{business.name}</Link>
        <nav id="primary-navigation" className={menuOpen ? "nav-links open" : "nav-links"} aria-label="Main navigation">
          {links.map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</Link>
          ))}
          <Link className="mobile-nav-book" href="/booking" onClick={() => setMenuOpen(false)}>
            Book appointment <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </nav>
        <Link className="nav-book" href="/booking">Book appointment</Link>
        <button
          ref={menuButtonRef}
          className="menu-button"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((value) => !value)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>
      {children}
      <footer id="contact">
        <div className="footer-main">
          <div>
            <Link className="brand footer-brand" href="/">{business.name}</Link>
            <p>Beauty, considered.</p>
          </div>
          <div className="footer-column">
            <p>Studio</p>
            <address>{business.address.formatted}</address>
            <a
              href={business.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Get directions to ${business.name}; opens a Google Maps address search`}
            >
              Get Directions
            </a>
          </div>
          <div className="footer-column">
            <p>Appointments</p>
            <Link href="/booking">Request an appointment</Link>
            <Link href="/contact">Contact information</Link>
          </div>
          <div className="footer-column">
            <p>Hours</p>
            <span>Schedule details will be published after verification.</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 {business.name}</span>
          <div>
            <Link href="/privacy">Privacy</Link>
            <Link href="/booking">Booking information</Link>
            <Link href="/journal">Journal</Link>
          </div>
          <a
            className="developer-credit"
            href="https://aesthenixtech.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Made with care by AESTHENIXtech
          </a>
        </div>
      </footer>
    </>
  );
}
