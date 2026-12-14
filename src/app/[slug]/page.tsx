import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { notFound, permanentRedirect } from "next/navigation";
import InquiryComposer from "@/components/InquiryComposer";
import WhatsAppInquiry from "@/components/WhatsAppInquiry";
import { GalleryExplorer as GallerySection, ServiceExplorer } from "@/components/InteractiveSections";
import InnerHero from "@/components/InnerHero";
import { getJournalReadingTime, journalArticles } from "@/config/content";
import { getSiteContent } from "@/lib/site-content";
import { whatsappMessages } from "@/lib/whatsapp";
import { media } from "@/config/media";
import { business } from "@/config/business";
import { contentRouteSlugs, getPageMetadata } from "@/config/seo";

const slugs = [...contentRouteSlugs];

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
    eyebrow: "About Velvet",
    title: "A neighbourhood salon, done properly.",
    copy: "Velvet Salon and Spa is a unisex hair salon in Seawoods West, Navi Mumbai, for haircuts, colour, curls and texture, treatments, grooming and bridal hair.",
    sections: [
      ["Consultation first", "Every appointment starts with a conversation about your hair, your routine and the result you want, so the plan is agreed before any work begins."],
      ["For everyone", "Women's and men's cuts, colour, texture and grooming sit on one menu, with bridal and occasion hair planned in advance."],
      ["Honest guidance", "Your stylist will tell you what is realistic for your hair and how to look after it between visits."],
    ],
  },
  privacy: {
    eyebrow: "Legal",
    title: "Privacy at Velvet Salon and Spa.",
    copy: "This website is designed to collect as little personal information as possible.",
    sections: [
      ["Enquiries", "Inquiries open in WhatsApp on your own device. You choose whether to send the message, and the conversation is handled by the studio through WhatsApp."],
      ["Website data", "This website runs no booking form, account system, checkout or payment step. Enquiry details are not stored on the website."],
      ["Third parties", "When you use WhatsApp, that conversation is subject to WhatsApp's own terms and privacy policy."],
    ],
  },
};

const visitSteps = [
  { image: media.studio.reception, title: "Arrival", text: "Check in at reception. Let the team know if this is your first visit or if you are short on time." },
  { image: media.studio.station, title: "Consultation", text: "At your chair, your stylist looks at your hair, asks about your routine and agrees the plan and price with you." },
  { image: media.studio.wash, title: "Wash and care", text: "Cleansing, conditioning or a treatment at the basin, depending on your service." },
  { image: media.studio.interior, title: "The finish", text: "Your stylist finishes the look and shows you how to recreate it at home." },
] as const;

function JournalPreviewMeta({ slug }: { slug: string }) {
  const article = journalArticles.find((item) => item.slug === slug);
  if (!article) return null;
  return (
    <p className="journal-preview-meta">
      Editorial preview · Publication date pending · {getJournalReadingTime(article)} min read
    </p>
  );
}

function VisitLocation() {
  return (
    <div className="business-location">
      <p className="eyebrow">Find us</p>
      <address>{business.address.formatted}</address>
      <a
        className="text-link dark-link"
        href={business.googleMapsUrl}
        target="_blank"
        rel="noreferrer"
        aria-label={`Get directions to ${business.name}; opens a Google Maps address search`}
      >
        Get directions <ArrowRight size={14} aria-hidden="true" />
      </a>
      <p className="business-location-note">Opens a Google Maps search for this address.</p>
    </div>
  );
}

export default async function ContentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // The former booking route is retired in favour of direct WhatsApp enquiries.
  // A permanent redirect keeps any existing links or search results working.
  if (slug === "booking") permanentRedirect("/contact");
  if (!slugs.includes(slug)) notFound();

  const site = await getSiteContent();
  const serviceNames = site.services.map((service) => service.title);
  const artistNames = site.artists.map((artist) => artist.name ?? artist.role);

  if (slug === "services") {
    return (
      <main id="main" tabIndex={-1} className="inner-page">
        <InnerHero
          eyebrow="Service menu · Unisex"
          image={media.studio.interior}
          lede="Haircuts, colour, texture, treatments, grooming and bridal hair. Choose a service and plan your visit in under a minute."
        >
          Services for <em>every head of hair.</em>
        </InnerHero>
        <nav className="menu-jump" aria-label="Jump to a service">
          {site.services.map((service) => (
            <a key={service.id} href={`#${service.id}`}>{service.title}</a>
          ))}
        </nav>
        <ServiceExplorer services={site.services} />
      </main>
    );
  }

  if (slug === "gallery") {
    return (
      <main id="main" tabIndex={-1} className="inner-page">
        <InnerHero
          eyebrow="Lookbook"
          image={media.gallery[2].image}
          lede="Style references for cuts, colour, curls, styling, bridal and grooming. Bring one along to your consultation."
          disclosure="Illustration · Not a photograph of client work"
        >
          Looks to <em>start a conversation.</em>
        </InnerHero>
        <GallerySection variant="page" items={site.gallery} />
      </main>
    );
  }

  if (slug === "artists") {
    return (
      <main id="main" tabIndex={-1} className="inner-page">
        <InnerHero
          eyebrow="Artists"
          image={media.studio.station}
          lede="Hair, colour, grooming and bridal specialists. Ask for an artist when you plan your visit, or let the salon match you."
        >
          The team <em>behind the chair.</em>
        </InnerHero>
        <section className="inner-content artist-page" aria-labelledby="artist-directory-title">
          <h2 id="artist-directory-title" className="sr-only">Artist directory</h2>
          <p className="media-disclosure">
            Artist names, portraits, biographies and portfolios will be published once each team member approves them. Until then, profiles show the role and specialities only, with an illustrated station in place of a portrait.
          </p>
          <div className="artist-directory">
            {site.artists.map((artist) => {
              const label = artist.name ?? artist.role;
              return (
                <article key={artist.id} aria-labelledby={`${artist.id}-name`}>
                  <div className="artist-image">
                    <Image src={artist.image.src} alt={artist.image.alt} fill sizes="(max-width: 700px) 90vw, 33vw" />
                    <span className="image-disclosure">Illustration · Portrait coming soon</span>
                  </div>
                  <p className="artist-status">{artist.name ? artist.role : "Profile coming soon"}</p>
                  <h3 id={`${artist.id}-name`}>{label}</h3>
                  <span>{artist.specialties}</span>
                  <p>{artist.bio ?? "Biography and selected work will appear here once approved by the artist."}</p>
                  <Link
                    className="text-link dark-link"
                    href={`/contact?artist=${encodeURIComponent(label)}#plan`}
                    aria-label={`Request this artist: ${label}`}
                  >
                    Request this artist <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    );
  }

  if (slug === "experience") {
    return (
      <main id="main" tabIndex={-1} className="inner-page">
        <InnerHero
          eyebrow="The studio · Seawoods West"
          image={media.studio.interior}
          lede="What to expect from arrival to finish at Velvet Salon and Spa."
        >
          Your visit, <em>step by step.</em>
        </InnerHero>
        <section className="inner-content studio-page" aria-labelledby="visit-steps-title">
          <h2 id="visit-steps-title" className="section-title">A visit at <em>Velvet.</em></h2>
          <ol className="visit-steps">
            {visitSteps.map((step, index) => (
              <li key={step.title}>
                <div className="visit-step-image">
                  <Image src={step.image.src} alt={step.image.alt} fill sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 25vw" />
                  <span className="image-disclosure">Illustration</span>
                </div>
                <span className="journey-number">{String(index + 1).padStart(2, "0")}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <p className="media-disclosure">
            These illustrations show the kind of visit to expect; they are not photographs of the Velvet studio. Facilities and accessibility details will be added once the salon confirms them.
          </p>
          <VisitLocation />
          <div className="contact-actions">
            <Link className="primary-button" href="/contact#plan">
              Plan your visit <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <WhatsAppInquiry
              className="text-link dark-link"
              variant="text"
              label="Ask about the studio"
              context="the studio"
              message={whatsappMessages.studio}
              hideWhenUnconfigured
            />
          </div>
        </section>
      </main>
    );
  }

  if (slug === "contact") {
    return (
      <main id="main" tabIndex={-1} className="inner-page">
        <InnerHero
          eyebrow="Contact · Plan your visit"
          image={media.studio.reception}
          lede="Choose a service, an artist and a time that suits you. Your request opens in WhatsApp, and the salon replies to confirm."
        >
          Plan your <em>visit.</em>
        </InnerHero>
        <section className="inner-content contact-page" aria-label="Plan your visit and visit information">
          <div className="contact-layout">
            <div id="plan" className="contact-planner">
              <InquiryComposer serviceNames={serviceNames} artistNames={artistNames} idPrefix="contact-inquiry" />
            </div>
            <aside className="contact-aside" aria-labelledby="contact-visit-title">
              <h2 id="contact-visit-title">Visit information</h2>
              <VisitLocation />
              <dl className="contact-facts">
                <div>
                  <dt>After you send</dt>
                  <dd>The salon replies on WhatsApp to confirm a time, the service and the price. Nothing is booked until they confirm.</dd>
                </div>
                <div>
                  <dt>Opening hours</dt>
                  <dd>Not yet published. Please ask in your WhatsApp message.</dd>
                </div>
                <div>
                  <dt>Prices</dt>
                  <dd>Confirmed by the salon for your hair and service before your appointment.</dd>
                </div>
              </dl>
              <Link className="text-link dark-link" href="/services">
                Review the service menu <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </aside>
          </div>
        </section>
      </main>
    );
  }

  if (slug === "journal") {
    const [featuredArticle, ...articles] = journalArticles;
    return (
      <main id="main" tabIndex={-1} className="inner-page">
        <InnerHero
          eyebrow="Journal · Draft previews"
          image={media.services.consultation}
          lede="Short guides to help you plan your next cut, colour or texture appointment."
        >
          Notes from <em>the salon floor.</em>
        </InnerHero>
        <section className="inner-content journal-index" aria-labelledby="journal-index-title">
          <h2 id="journal-index-title" className="sr-only">Articles</h2>
          <p className="media-disclosure">
            These editorial previews are awaiting owner review. No publication dates or expert credentials have been supplied.
          </p>
          <article className="journal-featured">
            <Link className="journal-featured-image" href={`/journal/${featuredArticle.slug}`} aria-label={`Read preview: ${featuredArticle.title}. Illustration`}>
              <Image src={featuredArticle.image.src} alt={featuredArticle.image.alt} fill sizes="(max-width: 800px) 90vw, 55vw" />
              <span className="image-disclosure">Illustration</span>
            </Link>
            <div className="journal-featured-copy">
              <p>{featuredArticle.category} · Featured preview</p>
              <h3>{featuredArticle.title}</h3>
              <span>{featuredArticle.excerpt}</span>
              <JournalPreviewMeta slug={featuredArticle.slug} />
              <Link href={`/journal/${featuredArticle.slug}`}>Read preview <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
          </article>
          <div className="journal-grid">
            {articles.map((article) => (
              <article key={article.slug}>
                <Link className="journal-card-image" href={`/journal/${article.slug}`} aria-label={`Read preview: ${article.title}. Illustration`}>
                  <Image src={article.image.src} alt={article.image.alt} fill sizes="(max-width: 700px) 90vw, 33vw" />
                  <span className="image-disclosure">Illustration</span>
                </Link>
                <p>{article.category} · Preview</p>
                <h3>{article.title}</h3>
                <span>{article.excerpt}</span>
                <JournalPreviewMeta slug={article.slug} />
                <Link href={`/journal/${article.slug}`}>Read preview <ArrowRight size={14} aria-hidden="true" /></Link>
              </article>
            ))}
          </div>
        </section>
      </main>
    );
  }

  const content = pageContent[slug];
  if (!content) notFound();

  return (
    <main id="main" tabIndex={-1} className="inner-page">
      <InnerHero eyebrow={content.eyebrow} image={slug === "about" ? media.studio.interior : media.studio.reception}>
        {content.title}
      </InnerHero>
      <section className="inner-content story-content">
        <p className="lead">{content.copy}</p>
        <div className="story-content-grid">
          {content.sections.map(([title, text]) => (
            <article key={title}><h2>{title}</h2><p>{text}</p></article>
          ))}
        </div>
        {slug === "about" && (
          <>
            <VisitLocation />
            <div className="contact-actions">
              <Link className="primary-button" href="/contact#plan">
                Plan your visit <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link className="text-link dark-link" href="/services">
                See the service menu <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
