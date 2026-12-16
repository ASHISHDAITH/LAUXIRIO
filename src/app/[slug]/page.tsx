import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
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
    copy: "Visit Velvet Salon and Spa at the owner-confirmed Seawoods address below. Enquiries are handled directly on WhatsApp; telephone, email and opening details have not been provided.",
    sections: [
      ["Enquiries", "Send a short message on WhatsApp and the studio replies from its own WhatsApp. Nothing is stored on this website."],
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
  // The former booking route is retired in favour of direct WhatsApp enquiries.
  // A permanent redirect keeps any existing links or search results working.
  if (slug === "booking") permanentRedirect("/contact");
  if (!slugs.includes(slug)) notFound();

  const site = await getSiteContent();

  if (slug === "services") {
    return (
      <main id="main" tabIndex={-1} className="inner-page">
        <InnerHero
          eyebrow="The menu · Unisex hair, beauty & grooming"
          image={media.hero.campaignPortrait}
          className="service-page-hero"
          description="Explore cuts, colour, texture, care, grooming and occasion styling. We confirm the right service, scope, timing and pricing with you before your visit."
          disclosure="Illustrative Pexels stock portrait · not a Velvet client or team member"
          actions={
            <Link className="inner-hero-action" href="#service-menu">
              Browse the service menu <ArrowDown size={15} aria-hidden="true" />
            </Link>
          }
        >
          Precision,<br /><em>made personal.</em>
        </InnerHero>
        <ServiceExplorer variant="page" services={site.services} />
      </main>
    );
  }

  if (slug === "gallery") {
    return (
      <main id="main" tabIndex={-1} className="inner-page">
        <InnerHero eyebrow="Lookbook · Original artwork" image={media.gallery[0].image}>
          Shape. Colour.<br /><em>Character.</em>
        </InnerHero>
        <GallerySection variant="page" items={site.gallery} />
      </main>
    );
  }

  if (slug === "artists") {
    return (
      <main id="main" tabIndex={-1} className="inner-page">
        <InnerHero eyebrow="Our collective · Profiles in progress" image={media.artists[0].image}>
          Artists with<br /><em>a point of view.</em>
        </InnerHero>
        <section className="inner-content artist-page">
          <p className="content-lead">
            Artist identities, biographies, qualifications and availability will be published after they are confirmed.
          </p>
          <p className="media-disclosure">
            Current role labels and artwork are illustrative, not representations of confirmed Velvet Salon and Spa staff.
          </p>
          <div className="artist-directory">
            {site.artists.map((artist) => (
              <article key={artist.id}>
                <div className="artist-image">
                  <Image src={artist.image.src} alt={artist.image.alt} fill sizes="(max-width: 700px) 90vw, 33vw" />
                  <span className="image-disclosure">Illustrative artwork</span>
                </div>
                <p>Profile in progress</p>
                <h2>{artist.role}</h2>
                <span>{artist.specialties}</span>
                <p>Profile details are pending confirmation.</p>
                <WhatsAppInquiry
                  className="text-link dark-link"
                  variant="text"
                  label="Discuss your look"
                  context={artist.role}
                  message={whatsappMessages.lookbook}
                  hideWhenUnconfigured
                  fallbackHref="/contact"
                  fallbackLabel="Contact the salon"
                />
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
      <main id="main" tabIndex={-1} className="inner-page journal-index-page">
        <InnerHero
          eyebrow="The Journal · Editorial previews"
          image={media.studio.detail}
          description="Short notes on colour, cutting and texture. A starting point for clearer conversations about the look and care you have in mind."
          disclosure="Original project artwork · Not client photography or verified salon results"
          actions={
            <>
              <Link className="inner-hero-action" href="#journal-notes">
                Browse the notes <ArrowDown size={15} aria-hidden="true" />
              </Link>
              <Link className="inner-hero-action" href="/services">
                Explore services <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </>
          }
        >
          Notes on<br /><em>hair & beauty.</em>
        </InnerHero>
        <section id="journal-notes" className="inner-content journal-index" aria-labelledby="journal-index-title">
          <div className="journal-index-intro">
            <div>
              <p className="eyebrow">Read at your pace</p>
              <h2 id="journal-index-title">A little more <em>to consider.</em></h2>
            </div>
            <p>
              {journalArticles.length} short editorial previews, written to help you prepare for a service conversation.
              Every note remains a draft until the salon approves it for publication.
            </p>
          </div>
          <p className="media-disclosure">
            Publication dates and author credentials have not been supplied. These drafts offer general salon information,
            not expert or medical advice.
          </p>
          <article className="journal-featured">
            <Link className="journal-featured-image" href={`/journal/${featuredArticle.slug}`} aria-label={`Read preview: ${featuredArticle.title} — Original studio artwork`}>
              <Image src={featuredArticle.image.src} alt={featuredArticle.image.alt} fill sizes="(max-width: 800px) 90vw, 55vw" />
              <span className="image-disclosure">Original studio artwork</span>
            </Link>
            <div className="journal-featured-copy">
              <p>{featuredArticle.category} · Editor’s preview</p>
              <h2>{featuredArticle.title}</h2>
              <span>{featuredArticle.excerpt}</span>
              <JournalPreviewMeta slug={featuredArticle.slug} />
              <Link href={`/journal/${featuredArticle.slug}`}>Read the preview <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
          </article>
          <div className="journal-grid" role="group" aria-label="More editorial previews">
            {articles.map((article) => (
              <article key={article.slug}>
                <Link className="journal-card-image" href={`/journal/${article.slug}`} aria-label={`Read preview: ${article.title} — Original studio artwork`}>
                  <Image src={article.image.src} alt={article.image.alt} fill sizes="(max-width: 700px) 90vw, 33vw" />
                  <span className="image-disclosure">Original studio artwork</span>
                </Link>
                <p>{article.category} · Draft preview</p>
                <h2>{article.title}</h2>
                <span>{article.excerpt}</span>
                <JournalPreviewMeta slug={article.slug} />
                <Link href={`/journal/${article.slug}`}>Read the preview <ArrowRight size={14} aria-hidden="true" /></Link>
              </article>
            ))}
          </div>
          <div className="journal-index-footer">
            <p>Have a look in mind already?</p>
            <Link href="/contact">Discuss it with the salon <ArrowRight size={14} aria-hidden="true" /></Link>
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
        : media.studio.detail;

  return (
    <main id="main" tabIndex={-1} className="inner-page">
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
              <Image src={media.studio.detail.src} alt={media.studio.detail.alt} fill sizes="(max-width: 700px) 90vw, 45vw" />
              <span className="image-disclosure">Original studio artwork</span>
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
        {slug === "experience" && (
          <div className="contact-actions">
            <WhatsAppInquiry
              className="primary-button"
              variant="button"
              label="Enquire on WhatsApp"
              context="the studio experience"
              message={whatsappMessages.studio}
              hideWhenUnconfigured
              fallbackHref="/contact"
              fallbackLabel="Contact the salon"
            />
            <Link className="text-link dark-link" href="/services">Review the service menu <ArrowRight size={14} /></Link>
          </div>
        )}
        {slug === "contact" && (
          <div className="contact-actions">
            <WhatsAppInquiry
              className="primary-button"
              variant="button"
              label="Enquire on WhatsApp"
              message={whatsappMessages.contact}
            />
            <Link className="text-link dark-link" href="/services">Review the service menu <ArrowRight size={14} /></Link>
          </div>
        )}
        {slug === "contact" && (
          <InquiryComposer
            serviceNames={site.services.map((service) => service.title)}
            idPrefix="contact-inquiry"
          />
        )}
        {slug === "contact" && (
          <section className="contact-visit" aria-labelledby="contact-visit-title">
            <p className="eyebrow">Visit information</p>
            <h2 id="contact-visit-title">Before your visit.</h2>
            <div className="contact-visit-grid">
              <article>
                <h3>WhatsApp enquiries</h3>
                <p>
                  Send a short message on WhatsApp and the studio replies from its own WhatsApp. Nothing is stored on this website.
                </p>
                <WhatsAppInquiry
                  className="text-link dark-link"
                  variant="text"
                  label="Contact the studio"
                  message={whatsappMessages.contact}
                />
              </article>
              <article>
                <h3>Services and pricing</h3>
                <p>
                  Service scope, timing, availability and any applicable price are confirmed directly with the salon before your visit.
                </p>
              </article>
              <article>
                <h3>Opening hours</h3>
                <p>
                  Confirmed public opening hours have not been supplied for this website. Please request confirmation before planning a visit.
                </p>
              </article>
              <article>
                <h3>Studio address</h3>
                <p>
                  Velvet Salon and Spa is at the owner-confirmed Seawoods West address shown above. Use the directions link to open it in Google Maps.
                </p>
              </article>
            </div>
          </section>
        )}
      </section>
    </main>
  );
}
