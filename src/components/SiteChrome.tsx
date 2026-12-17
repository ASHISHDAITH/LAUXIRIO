"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { business } from "@/config/business";
import WhatsAppInquiry from "@/components/WhatsAppInquiry";
import { useInquiry } from "@/components/InquiryProvider";
import { whatsappMessages } from "@/lib/whatsapp";

const links = [
  ["About", "/about"],
  ["Services", "/services"],
  ["Lookbook", "/gallery"],
  ["Artists", "/artists"],
  ["Studio", "/experience"],
  ["Journal", "/journal"],
];

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { openingHours } = useInquiry();

  useEffect(() => {
    if (!menuOpen || !window.matchMedia("(max-width: 980px)").matches) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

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
  }, [menuOpen, pathname]);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className={scrolled ? "nav-wrap scrolled" : "nav-wrap"}>
        <Link className="brand" href="/" aria-label={`${business.name} home`}>{business.name}</Link>
        <nav id="primary-navigation" className={menuOpen ? "nav-links open" : "nav-links"} aria-label="Main navigation">
          {links.map(([label, href]) => {
            const current = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            );
          })}
          <WhatsAppInquiry
            className="mobile-nav-inquiry"
            variant="nav"
            label="Enquire on WhatsApp"
            message={whatsappMessages.home}
            hideWhenUnconfigured
            fallbackHref="/contact"
            fallbackLabel="Contact the salon"
            onClick={() => setMenuOpen(false)}
          />
        </nav>
        <WhatsAppInquiry
          className="nav-inquiry"
          variant="nav"
          label="Enquire on WhatsApp"
          message={whatsappMessages.home}
          hideWhenUnconfigured
          fallbackHref="/contact"
          fallbackLabel="Contact the salon"
        />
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
            <p>Women’s hair and beauty in Seawoods.</p>
            <nav className="footer-nav" aria-label="Footer">
              {links.map(([label, href]) => (
                <Link key={href} href={href}>{label}</Link>
              ))}
            </nav>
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
            <p>Enquiries</p>
            <WhatsAppInquiry
              className="footer-inquiry"
              variant="text"
              label="Enquire on WhatsApp"
              message={whatsappMessages.home}
              hideWhenUnconfigured
              fallbackHref="/contact"
              fallbackLabel="Contact the salon"
            />
            <Link href="/contact">Contact information</Link>
          </div>
          <div className="footer-column">
            <p>Hours</p>
            {openingHours || business.openingHoursDisplay ? (
              <span>{openingHours || business.openingHoursDisplay}</span>
            ) : (
              <span>Schedule details will be published after verification.</span>
            )}
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 {business.name}</span>
          <div>
            <Link href="/privacy">Privacy</Link>
            <Link href="/contact">Contact</Link>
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
