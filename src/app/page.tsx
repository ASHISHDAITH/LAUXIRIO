import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import InquiryComposer from "@/components/InquiryComposer";
import WhatsAppInquiry from "@/components/WhatsAppInquiry";
import { GalleryExplorer } from "@/components/InteractiveSections";
import { journalArticles } from "@/config/content";
import { business } from "@/config/business";
import { media } from "@/config/media";
import { getSiteContent } from "@/lib/site-content";
import { whatsappMessages } from "@/lib/whatsapp";

const journey = [
  ["Choose a service", "Pick from the menu, or ask for advice if you are not sure yet."],
  ["Pick an artist", "Optional. Tell us if you have a preference."],
  ["Suggest a date and time", "Share when suits you; nothing is booked yet."],
  ["Send it on WhatsApp", "The salon replies to confirm availability and details."],
] as const;

const studioMoments = [
  { image: media.studio.reception, title: "Arrival", text: "A calm welcome at reception before your appointment begins." },
  { image: media.studio.station, title: "Consultation at the chair", text: "Your stylist listens first and agrees the plan with you." },
  { image: media.studio.wash, title: "Wash and care", text: "A reclining basin for cleansing, treatments and a moment to unwind." },
] as const;

export default async function Home() {
  const site = await getSiteContent();
  const homeServices = site.services.filter((service) => service.id !== "consultation").slice(0, 6);

  return (
    <main id="main" tabIndex={-1} className="home">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-content">
          <p className="eyebrow">Unisex hair salon · Seawoods West, Navi Mumbai</p>
          <h1 id="hero-title">
            Hair, cut and coloured <em>around you.</em>
          </h1>
          <p className="hero-lede">
            {business.name} is a salon for women and men: haircuts, colour, curls and texture,
            treatments, grooming and bridal hair. Every visit starts with a proper consultation.
          </p>
          <div className="hero-actions">
            <Link className="primary-button" href="/contact#plan">
              Plan your visit <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link className="text-link" href="/services">
              See the service menu
            </Link>
          </div>
          <WhatsAppInquiry
            className="hero-whatsapp"
            variant="text"
            label="Or message the salon on WhatsApp"
            message={whatsappMessages.home}
            hideWhenUnconfigured
          />
          <p className="hero-address">
            <MapPin size={15} aria-hidden="true" />
            <span>Shop No. 4, Sector 44A, Seawoods West</span>
            <a href={business.googleMapsUrl} target="_blank" rel="noreferrer" aria-label={`Get directions to ${business.name}; opens a Google Maps address search`}>
              Directions
            </a>
          </p>
        </div>
        <figure className="hero-media">
          <Image
            src={media.hero.src}
            alt={media.hero.alt}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 820px) 100vw, 56vw"
          />
          <figcaption>Illustration · Salon photography coming soon</figcaption>
        </figure>
      </section>

      <section className="home-services section" aria-labelledby="home-services-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Services</p>
            <h2 id="home-services-title">What we <em>do.</em></h2>
          </div>
          <p>Prices and timings are confirmed by the salon when you enquire.</p>
        </div>
        <ul className="service-card-grid">
          {homeServices.map((service) => (
            <li key={service.id} className="service-card">
              <Link href={`/services#${service.id}`} className="service-card-link">
                <span className="service-card-image">
                  <Image src={service.image.src} alt="" fill sizes="(max-width: 700px) 45vw, (max-width: 1100px) 30vw, 22vw" />
                </span>
                <span className="service-card-copy">
                  <strong>{service.title}</strong>
                  <span>{service.description}</span>
                  <span className="service-card-more">
                    Details <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="section-actions">
          <Link className="text-link dark-link" href="/services">
            Full service menu <ArrowRight size={14} aria-hidden="true" />
          </Link>
          <Link className="text-link dark-link" href="/services#consultation">
            Not sure? Book a consultation <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <GalleryExplorer variant="home" items={site.gallery} />

      <section className="home-journey section" aria-labelledby="home-journey-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Booking</p>
            <h2 id="home-journey-title">Four steps to <em>your chair.</em></h2>
          </div>
          <p>No accounts and no forms stored on this site. Your request goes straight to the salon on WhatsApp.</p>
        </div>
        <ol className="journey-steps">
          {journey.map(([title, text], index) => (
            <li key={title}>
              <span className="journey-number">{String(index + 1).padStart(2, "0")}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <Link className="primary-button" href="/contact#plan">
          Start planning <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>

      <section className="home-studio section" aria-labelledby="home-studio-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">The studio</p>
            <h2 id="home-studio-title">Inside <em>Velvet.</em></h2>
          </div>
          <p>
            A neighbourhood salon in Seawoods West. These are illustrations of the visit; photographs
            of the studio will replace them.
          </p>
        </div>
        <ul className="studio-moments">
          {studioMoments.map((moment) => (
            <li key={moment.title}>
              <div className="studio-moment-image">
                <Image src={moment.image.src} alt={moment.image.alt} fill sizes="(max-width: 700px) 90vw, 30vw" />
                <span className="image-disclosure">Illustration</span>
              </div>
              <h3>{moment.title}</h3>
              <p>{moment.text}</p>
            </li>
          ))}
        </ul>
        <Link className="text-link dark-link" href="/experience">
          Your visit, step by step <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </section>

      <section className="home-artists section" aria-labelledby="home-artists-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Artists</p>
            <h2 id="home-artists-title">The team <em>behind the chair.</em></h2>
          </div>
          <p>Names, portraits and portfolios will be published once the team approves them.</p>
        </div>
        <ul className="artist-cards">
          {site.artists.map((artist) => (
            <li key={artist.id}>
              <div className="artist-card-image">
                <Image src={artist.image.src} alt={artist.image.alt} fill sizes="(max-width: 700px) 90vw, 30vw" />
                <span className="image-disclosure">Illustration</span>
              </div>
              <h3>{artist.name ?? artist.role}</h3>
              {artist.name && <p className="artist-role">{artist.role}</p>}
              <p>{artist.specialties}</p>
            </li>
          ))}
        </ul>
        <Link className="text-link dark-link" href="/artists">
          Meet the artists <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </section>

      <section className="home-journal section" aria-labelledby="home-journal-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Journal</p>
            <h2 id="home-journal-title">Before your <em>appointment.</em></h2>
          </div>
          <p>Short guides to help you plan a cut, colour or texture service.</p>
        </div>
        <ul className="journal-cards">
          {journalArticles.map((article) => (
            <li key={article.slug}>
              <Link href={`/journal/${article.slug}`}>
                <span className="journal-card-thumb">
                  <Image src={article.image.src} alt="" fill sizes="(max-width: 700px) 30vw, 12vw" />
                </span>
                <span>
                  <small>{article.category}</small>
                  <strong>{article.title}</strong>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="enquire" className="home-enquire section is-dark" aria-labelledby="enquire-title">
        <div className="enquire-intro">
          <p className="eyebrow">Plan your visit</p>
          <h2 id="enquire-title">Ready when <em>you are.</em></h2>
          <p>
            Tell us what you would like and when. The salon replies on WhatsApp to confirm a time;
            nothing is booked until they do.
          </p>
          <address>{business.address.formatted}</address>
          <a className="text-link" href={business.googleMapsUrl} target="_blank" rel="noreferrer" aria-label={`Get directions to ${business.name}; opens a Google Maps address search`}>
            Get directions <ArrowRight size={14} aria-hidden="true" />
          </a>
        </div>
        <div id="plan">
          <InquiryComposer
            serviceNames={site.services.map((service) => service.title)}
            artistNames={site.artists.map((artist) => artist.name ?? artist.role)}
            idPrefix="home-plan"
          />
        </div>
      </section>
    </main>
  );
}
