import type { Metadata } from "next";
/* eslint-disable @next/next/no-img-element -- getImageProps keeps Next.js image optimization without importing the client Image component into the shared route. */
import { getImageProps } from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import InnerHero from "@/components/InnerHero";
import ServiceExplorerLoading from "@/components/ServiceExplorerLoading";
import { artistProfiles, getJournalReadingTime, journalArticles } from "@/config/content";
import { media } from "@/config/media";
import { business } from "@/config/business";
import { contentRouteSlugs, getPageMetadata } from "@/config/seo";

const slugs = [...contentRouteSlugs];

const BookingForm = dynamic(() => import("@/components/BookingForm"), {
  loading: () => <div className="booking-form" aria-label="Loading booking form" />,
});

const ServiceExplorer = dynamic(() => import("@/components/ServiceExplorer"), {
  loading: () => <ServiceExplorerLoading />,
});

const GallerySection = dynamic(() => import("@/components/GalleryExplorer"), {
  loading: () => <div className="gallery-grid" aria-label="Loading lookbook" />,
});

export const instant = false;

export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return getPageMetadata(`/${slug}`);
}

const pageContent: Record<string, {
  eyebrow: string;
  title: string;
  copy: string;
  sections: [string, string][];
}> = {
  about: {
    eyebrow: "The studio",
    title: "Beauty, without excess.",
    copy: "Velvet Salon and Spa is attentive to the person in the chair, with an experience shaped around individual style and personal care.",
    sections: [
      ["Our philosophy", "We balance technical discipline with individual interpretation, creating work that feels expressive rather than manufactured."],
      ["Our promise", "Every appointment begins with listening, continues with honest guidance and ends with care you can maintain."],
    ],
  },
  experience: {
    eyebrow: "Inside Velvet Salon and Spa",
    title: "A space for considered ritual.",
    copy: "The studio experience is being shaped around calm hospitality, considered design and personal attention.",
    sections: [
      ["Arrival", "A composed welcome establishes time, intention and the direction of the appointment."],
      ["The studio", "Studio facilities and accessibility information will be added after they are confirmed."],
      ["The finish", "A final review makes the result wearable, understood and genuinely yours."],
    ],
  },
  contact: {
    eyebrow: "Contact",
    title: "Start a conversation.",
    copy: "Visit Velvet Salon and Spa at the owner-confirmed Seawoods address below. Telephone, email and opening details have not been provided.",
    sections: [
      ["Appointments", "Appointment requests depend on confirmed salon locations, artists, opening slots and database configuration."],
    ],
  },
  privacy: {
    eyebrow: "Legal",
    title: "Privacy at Velvet Salon and Spa.",
    copy: "Appointment and enquiry information is limited to the details needed to handle the salon request.",
    sections: [
      ["Information", "The booking form collects a name, contact details, appointment preference and optional notes."],
      ["Storage", "Requests are stored in the configured PostgreSQL database. The salon is responsible for access control, retention, deletion and backup policies."],
      ["Status", "A submitted request remains pending until the salon confirms availability."],
    ],
  },
};

function JournalPreviewMeta({ slug }: { slug: string }) {
  const article = journalArticles.find((item) => item.slug === slug);
  if (!article) return null;
  return (
    <p className="journal-preview-meta">
      Editorial preview · Publication date pending · {getJournalReadingTime(article)} min read
    </p>
  );
}

export default async function ContentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!slugs.includes(slug)) notFound();

  if (slug === "booking") {
    return (
      <main className="inner-page booking-page">
        <InnerHero eyebrow="Appointment" image={media.hero.poster} className="booking-inner-hero">
          Plan your<br /><em>visit.</em>
        </InnerHero>
        <section className="inner-content booking-inner">
          <div className="booking-intro">
            <p className="eyebrow">How to prepare</p>
            <h2>Tell us what<br /><em>you have in mind.</em></h2>
            <p>Choose a service, preferred artist and time. Your request is reviewed before it is confirmed.</p>
          </div>
          <BookingForm />
        </section>
      </main>
    );
  }

  if (slug === "services") {
    return (
      <main className="inner-page">
        <InnerHero eyebrow="Service menu" image={media.services.signatureCut}>
          Precision,<br /><em>made personal.</em>
        </InnerHero>
        <ServiceExplorer variant="page" />
      </main>
    );
  }

  if (slug === "gallery") {
    return (
      <main className="inner-page">
        <InnerHero eyebrow="Lookbook · Concept imagery" image={media.gallery[0].image}>
          Shape. Colour.<br /><em>Character.</em>
        </InnerHero>
        <GallerySection variant="page" />
      </main>
    );
  }

  if (slug === "artists") {
    return (
      <main className="inner-page">
        <InnerHero eyebrow="Our collective · Profiles in progress" image={media.artists[0].image}>
          Artists with<br /><em>a point of view.</em>
        </InnerHero>
        <section className="inner-content artist-page">
          <p className="content-lead">
            Artist identities, biographies, qualifications and availability will be published after they are confirmed.
          </p>
          <p className="media-disclosure">
            Current role labels and portraits are illustrative placeholders, not representations of confirmed Velvet Salon and Spa staff.
          </p>
          <div className="artist-directory">
            {artistProfiles.map((artist) => (
              <article key={artist.id}>
                <div className="artist-image">
                  <img
                    {...getImageProps({
                      src: artist.image.src,
                      alt: artist.image.alt,
                      width: artist.image.width ?? 900,
                      height: artist.image.height ?? 1200,
                      sizes: "(max-width: 700px) 90vw, 33vw",
                      quality: 75,
                    }).props}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="image-disclosure">Illustrative portrait</span>
                </div>
                <p>Profile in progress</p>
                <h2>{artist.role}</h2>
                <span>{artist.specialties}</span>
                <p>Profile details are pending confirmation.</p>
                <Link href="/booking">Request an appointment <ArrowRight size={14} /></Link>
              </article>
            ))}
          </div>
        </section>
      </main>
    );
  }

  if (slug === "journal") {
    const [featuredArticle, ...articles] = journalArticles;
    return (
      <main className="inner-page">
        <InnerHero eyebrow="Editorial · Draft previews" image={media.studio.detail}>
          Notes on<br /><em>hair & beauty.</em>
        </InnerHero>
        <section className="inner-content journal-index">
          <p className="media-disclosure">
            These original editorial previews are awaiting owner review. No publication dates or expert credentials have been supplied.
          </p>
          <article className="journal-featured">
            <Link className="journal-featured-image" href={`/journal/${featuredArticle.slug}`} aria-label={`Read preview: ${featuredArticle.title}`}>
              <img
                {...getImageProps({
                  src: featuredArticle.image.src,
                  alt: featuredArticle.image.alt,
                  width: featuredArticle.image.width ?? 1200,
                  height: featuredArticle.image.height ?? 900,
                  sizes: "(max-width: 800px) 90vw, 55vw",
                  quality: 75,
                }).props}
                loading="lazy"
                decoding="async"
              />
              <span className="image-disclosure">Illustrative stock · not Velvet Salon and Spa work</span>
            </Link>
            <div className="journal-featured-copy">
              <p>{featuredArticle.category} · Featured preview</p>
              <h2>{featuredArticle.title}</h2>
              <span>{featuredArticle.excerpt}</span>
              <JournalPreviewMeta slug={featuredArticle.slug} />
              <Link href={`/journal/${featuredArticle.slug}`}>Read preview <ArrowRight size={14} /></Link>
            </div>
          </article>
          <div className="journal-grid">
            {articles.map((article) => (
              <article key={article.slug}>
                <Link className="journal-card-image" href={`/journal/${article.slug}`} aria-label={`Read preview: ${article.title}`}>
                  <img
                    {...getImageProps({
                      src: article.image.src,
                      alt: article.image.alt,
                      width: article.image.width ?? 1200,
                      height: article.image.height ?? 900,
                      sizes: "(max-width: 700px) 90vw, 33vw",
                      quality: 75,
                    }).props}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="image-disclosure">Illustrative stock · not Velvet Salon and Spa work</span>
                </Link>
                <p>{article.category} · Preview</p>
                <h2>{article.title}</h2>
                <span>{article.excerpt}</span>
                <JournalPreviewMeta slug={article.slug} />
                <Link href={`/journal/${article.slug}`}>Read preview <ArrowRight size={14} /></Link>
              </article>
            ))}
          </div>
        </section>
      </main>
    );
  }

  const content = pageContent[slug];
  if (!content) notFound();
  const heroImage =
    slug === "about"
      ? media.story
      : slug === "experience"
        ? media.studio.interior
        : media.hero.poster;

  return (
    <main className="inner-page">
      <InnerHero eyebrow={content.eyebrow} image={heroImage}>
        {content.title}
      </InnerHero>
      <section className="inner-content story-content">
        <p className="lead">{content.copy}</p>
        <div className="story-content-grid">
          {content.sections.map(([title, text]) => (
            <article key={title}><h2>{title}</h2><p>{text}</p></article>
          ))}
        </div>
        {(slug === "about" || slug === "experience") && (
          <div className="studio-editorial">
            <div className="studio-editorial-copy">
              <p className="eyebrow">Studio concept</p>
              <h2>{slug === "about" ? <>A considered point <em>of view.</em></> : <>A space taking <em>shape.</em></>}</h2>
              <p>
                These images are visual references only and do not depict the actual Velvet Salon and Spa interior. Facilities and accessibility details are pending confirmation.
              </p>
            </div>
            <div className="studio-editorial-image">
              <img
                {...getImageProps({
                  src: media.studio.detail.src,
                  alt: media.studio.detail.alt,
                  width: media.studio.detail.width ?? 1200,
                  height: media.studio.detail.height ?? 1400,
                  sizes: "(max-width: 700px) 90vw, 45vw",
                  quality: 75,
                }).props}
                loading="lazy"
                decoding="async"
              />
              <span className="image-disclosure">Illustrative concept image</span>
            </div>
          </div>
        )}
        {(slug === "about" || slug === "experience" || slug === "contact") && (
          <div className="business-location">
            <p className="eyebrow">Visit Velvet Salon and Spa</p>
            <address>{business.address.formatted}</address>
            <a
              className="text-link dark-link"
              href={business.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Get directions to ${business.name}; opens a Google Maps address search`}
            >
              Get Directions <ArrowRight size={14} />
            </a>
            <p className="business-location-note">Opens a Google Maps search for this address.</p>
          </div>
        )}
        {slug === "contact" && (
          <div className="contact-actions">
            <Link className="primary-button" href="/booking">Request appointment</Link>
          </div>
        )}
        {slug === "contact" && (
          <section className="contact-visit" aria-labelledby="contact-visit-title">
            <p className="eyebrow">Visit information</p>
            <h2 id="contact-visit-title">Before your visit.</h2>
            <div className="contact-visit-grid">
              <article>
                <h3>Appointment requests</h3>
                <p>
                  Use the booking page to send an appointment request. A request remains pending until the salon reviews it and confirms availability.
                </p>
                <Link href="/booking">Request an appointment <ArrowRight size={14} /></Link>
              </article>
              <article>
                <h3>Services and pricing</h3>
                <p>
                  Service scope, timing, availability and any applicable price should be confirmed with the salon before an appointment is arranged.
                </p>
              </article>
              <article>
                <h3>Opening hours</h3>
                <p>
                  Confirmed public opening hours have not been supplied for this website. Please request confirmation before planning a visit.
                </p>
              </article>
              <article>
                <h3>Telephone contact</h3>
                <p>
                  A public telephone number has not been supplied for publication. Use the booking page to send an appointment request.
                </p>
                <Link href="/booking">Send an appointment request <ArrowRight size={14} /></Link>
              </article>
            </div>
          </section>
        )}
      </section>
    </main>
  );
}
