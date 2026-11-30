import type { ReactNode } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { business } from "@/config/business";

export default function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader businessName={business.name} />
      {children}
      <footer id="contact">
        <div className="footer-main">
          <div>
            <Link className="brand footer-brand" href="/" prefetch={false}>
              {business.name}
            </Link>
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
