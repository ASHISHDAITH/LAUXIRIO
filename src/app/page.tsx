import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Droplets,
  Flower2,
  Scissors,
  Sparkles,
  UserRound,
} from "lucide-react";
import HeroScene from "@/components/HeroScene";
import WhatsAppInquiry from "@/components/WhatsAppInquiry";
import { getSiteContent } from "@/lib/site-content";
import { whatsappMessages } from "@/lib/whatsapp";
import { business } from "@/config/business";
import { media } from "@/config/media";

const serviceIcons = [Scissors, Sparkles, Droplets, UserRound, Flower2, ArrowRight];

export default async function Home() {
  const content = await getSiteContent();

  return (
    <main id="main" className="velvet-home" tabIndex={-1}>
      <section className="vh-hero" aria-labelledby="vh-hero-title">
        <div className="vh-hero-copy">
          <p className="vh-kicker">
            <span className="vh-kicker-line" />
            {business.name}
            <span className="vh-kicker-separator">/</span>
            Unisex salon & spa
          </p>

          <h1 id="vh-hero-title">
            Hair, with
            <br />
            <em>intention.</em>
          </h1>

          <p className="vh-hero-lead">
            A salon for cuts, colour, hair and scalp care, grooming and occasion styling.
            Start with what you have in mind; the service details can be discussed before
            you arrange a visit.
          </p>

          <div className="vh-hero-actions">
            <WhatsAppInquiry
              className="vh-button vh-button-primary"
              variant="button"
              label="Enquire on WhatsApp"
              message={whatsappMessages.home}
              hideWhenUnconfigured
            />
            <Link className="vh-button vh-button-quiet" href="/services">
              Explore the menu <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="vh-hero-foot">
            <span>{business.address.formatted}</span>
            <a href="#vh-menu" aria-label="Scroll to the salon service menu">
              Discover the menu <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="vh-hero-visual">
          <div className="vh-hero-arch-outline" aria-hidden="true" />
          <div className="vh-hero-portrait">
            <Image
              src={media.hero.campaignPortrait.src}
              alt={media.hero.campaignPortrait.alt}
              fill
              priority
              sizes="(max-width: 820px) 88vw, 48vw"
            />
            <div className="vh-hero-image-shade" />
            <div className="vh-hero-image-caption">
              <span>Editorial campaign concept</span>
              <span>Not a Velvet artist or client</span>
            </div>
          </div>
          <div className="vh-hero-monogram" aria-hidden="true">
            V<span>.</span>
          </div>
          <span className="vh-hero-plate" aria-hidden="true">PL. 01 / HAIR STUDY</span>
        </div>

        <div className="vh-hero-scroll" aria-hidden="true">
          <span />
          Scroll to explore
        </div>
      </section>

      <section className="vh-service-band" aria-label="Salon service categories">
        <span>Cut & styling</span>
        <i />
        <span>Colour</span>
        <i />
        <span>Texture & care</span>
        <i />
        <span>Grooming</span>
        <i />
        <span>Occasion</span>
      </section>

      <section className="vh-menu" id="vh-menu" aria-labelledby="vh-menu-title">
        <div className="vh-menu-heading">
          <div>
            <p className="vh-section-label">The menu / Velvet</p>
            <h2 id="vh-menu-title">
              Find your
              <br />
              <em>kind of care.</em>
            </h2>
          </div>
          <div className="vh-menu-intro">
            <p>
              Explore the service categories and choose a starting point. Inclusions,
              suitability, timing and pricing are confirmed with the salon before a
              service is arranged.
            </p>
            <Link href="/services" className="vh-inline-link">
              View all services <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="vh-service-list">
          {content.services.map((service, index) => {
            const Icon = serviceIcons[index % serviceIcons.length];
            return (
              <article className="vh-service-row" key={service.id}>
                <span className="vh-service-index">{service.number || String(index + 1).padStart(2, "0")}</span>
                <Icon className="vh-service-icon" size={22} strokeWidth={1.25} aria-hidden="true" />
                <div className="vh-service-copy">
                  <p>{service.category}</p>
                  <h3>{service.title}</h3>
                  <span>{service.description}</span>
                </div>
                <div className="vh-service-actions">
                  <WhatsAppInquiry
                    className="vh-service-enquire"
                    variant="text"
                    label="Ask about this service"
                    context={service.title}
                    message={whatsappMessages.service(service.title)}
                    hideWhenUnconfigured
                  />
                  <Link href="/services" aria-label={`View service details for ${service.title}`}>
                    <ArrowUpRight size={19} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
        <p className="vh-menu-note">
          Service availability, inclusions, duration and pricing are confirmed directly
          with the salon. No unverified prices are shown here.
        </p>
      </section>

      <section className="vh-craft" aria-labelledby="vh-craft-title">
        <div className="vh-craft-stage">
          <div className="vh-craft-stage-rule" />
          <div className="vh-craft-stage-label">
            <span>Digital study</span>
            <span>01 / 03</span>
          </div>
          <HeroScene />
          <p className="vh-craft-stage-note">
            Procedural 3D hair sculpture · generated geometry
          </p>
        </div>

        <div className="vh-craft-copy">
          <p className="vh-section-label">Form / movement / detail</p>
          <h2 id="vh-craft-title">
            Made of
            <br />
            <em>movement.</em>
          </h2>
          <p>
            Hair is shape, texture and movement. A good consultation makes space to
            describe the finish you want, the way you wear your hair and the routine
            you want to keep.
          </p>
          <Link href="/services" className="vh-inline-link vh-inline-link-light">
            Explore the service menu <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <p className="vh-craft-disclosure">
            This is an original digital sculpture, not a photograph of the salon,
            a stylist or a client result.
          </p>
        </div>
      </section>

      <section className="vh-studio" aria-labelledby="vh-studio-title">
        <div className="vh-studio-image">
          <Image
            src={media.studio.campaignInterior.src}
            alt={media.studio.campaignInterior.alt}
            fill
            sizes="(max-width: 820px) 100vw, 52vw"
          />
          <span className="vh-studio-image-note">
            AI-generated interior concept · not the actual premises
          </span>
        </div>
        <div className="vh-studio-copy">
          <p className="vh-section-label">The studio / Seawoods</p>
          <h2 id="vh-studio-title">
            A visit that
            <br />
            starts with
            <br />
            <em>a conversation.</em>
          </h2>
          <p>
            Bring a reference, describe what you would like to change, or talk through
            the look you want to maintain. The salon can confirm the suitable service
            and practical details with you before you visit.
          </p>
          <Link href="/experience" className="vh-inline-link vh-inline-link-light">
            Explore the experience <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="vh-visit" aria-labelledby="vh-visit-title">
        <div className="vh-visit-copy">
          <p className="vh-section-label">Find Velvet / Navi Mumbai</p>
          <h2 id="vh-visit-title">
            Around the
            <br />
            <em>corner.</em>
          </h2>
          <address>{business.address.formatted}</address>
          <a
            className="vh-inline-link"
            href={business.googleMapsUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Search the Velvet Salon and Spa address in Google Maps"
          >
            Search this address in Google Maps <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <p className="vh-visit-note">
            The map link opens an address search. It is not a verified business place pin.
          </p>
        </div>

        <div className="vh-visit-panel">
          <p className="vh-section-label">Before you visit</p>
          <details>
            <summary>Where is Velvet Salon and Spa?</summary>
            <p>{business.address.formatted}</p>
          </details>
          <details>
            <summary>How do I ask about a service?</summary>
            <p>
              Use the WhatsApp enquiry action when it is available, or visit the
              contact page for the current contact options. The website does not
              confirm appointments online.
            </p>
          </details>
          <details>
            <summary>Are service prices and timings listed?</summary>
            <p>
              Prices, duration and service inclusions are confirmed directly with
              the salon so the details are accurate for the requested service.
            </p>
          </details>
          <Link href="/contact" className="vh-inline-link vh-inline-link-light">
            Contact the studio <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="vh-final" aria-labelledby="vh-final-title">
        <p className="vh-section-label">Your next look starts here</p>
        <h2 id="vh-final-title">
          Tell us what
          <br />
          <em>you have in mind.</em>
        </h2>
        <div className="vh-final-actions">
          <WhatsAppInquiry
            className="vh-button vh-button-primary"
            variant="button"
            label="Start a WhatsApp enquiry"
            message={whatsappMessages.home}
            hideWhenUnconfigured
          />
          <Link href="/contact" className="vh-button vh-button-quiet">
            Contact details <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <p className="vh-final-note">
          Velvet Salon and Spa · {business.address.formatted}
        </p>
      </section>
    </main>
  );
}
