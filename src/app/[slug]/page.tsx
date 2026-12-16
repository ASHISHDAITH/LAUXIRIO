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
      <main id="main" tabIndex={-1} className="inner-page">
        <InnerHero eyebrow="Editorial · Draft previews" image={media.studio.detail}>
          Notes on<br /><em>hair & beauty.</em>
        </InnerHero>
        <section className="inner-content journal-index">
          <p className="media-disclosure">
            These original editorial previews are awaiting owner review. No publication dates or expert credentials have been supplied.
          </p>
          <article className="journal-featured">
            <Link className="journal-featured-image" href={`/journal/${featuredArticle.slug}`} aria-label={`Read preview: ${featuredArticle.title} — Original studio artwork`}>
              <Image src={featuredArticle.image.src} alt={featuredArticle.image.alt} fill sizes="(max-width: 800px) 90vw, 55vw" />
              <span className="image-disclosure">Original studio artwork</span>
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
                <Link className="journal-card-image" href={`/journal/${article.slug}`} aria-label={`Read preview: ${article.title} — Original studio artwork`}>
                  <Image src={article.image.src} alt={article.image.alt} fill sizes="(max-width: 700px) 90vw, 33vw" />
                  <span className="image-disclosure">Original studio artwork</span>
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

  if (slug === "contact") {
    return (
      <main id="main" tabIndex={-1} className="inner-page inner-page-contact">
        <InnerHero
          eyebrow="Contact · Velvet Salon and Spa"
          image={media.studio.detail}
          description="Send a service enquiry or open the Seawoods address in Maps. Telephone, email and public opening hours have not been supplied for this website."
          disclosure="Original studio artwork · Not a photograph of the salon premises"
          actions={
            <>
              <Link className="inner-hero-action" href="#contact-start">
                Start an enquiry <ArrowDown size={15} aria-hidden="true" />
              </Link>
              <a className="inner-hero-action" href={business.googleMapsUrl} target="_blank" rel="noreferrer">
                Find the address <ArrowRight size={15} aria-hidden="true" />
              </a>
            </>
          }
        >
          Start a<br /><em>conversation.</em>
        </InnerHero>

        <section id="contact-start" className="inner-content contact-page">
          <div className="contact-page-intro">
            <p className="eyebrow">Direct contact · Seawoods</p>
            <p className="lead">
              Tell the salon what you have in mind. The right service and its practical details can be discussed before you visit.
            </p>
          </div>

          <div className="contact-page-layout">
            <div className="contact-page-compose">
              <p className="eyebrow">Service enquiries</p>
              <h2>What would you like to explore?</h2>
              <InquiryComposer
                serviceNames={site.services.map((service) => service.title)}
                idPrefix="contact-inquiry"
              />
            </div>

            <aside className="contact-address-panel" aria-labelledby="contact-address-title">
              <p className="eyebrow">Find Velvet</p>
              <h2 id="contact-address-title">Seawoods West.</h2>
              <address>{business.address.formatted}</address>
              <a
                className="contact-address-directions"
                href={business.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Open a Google Maps address search for Velvet Salon and Spa"
              >
                Open directions <ArrowRight size={15} aria-hidden="true" />
              </a>
              <p className="contact-address-note">
                This link opens a Google Maps search for the owner-confirmed address, not a verified place pin.
              </p>

              <div className="contact-address-detail">
                <span>Opening hours</span>
                <p>Public opening hours have not been supplied. Please confirm them with the salon before planning your visit.</p>
              </div>
              <div className="contact-address-detail">
                <span>Telephone and email</span>
                <p>No public telephone number or email address has been provided for this website.</p>
              </div>
            </aside>
          </div>

          <div className="contact-page-footer">
            <span>Still deciding on a service?</span>
            <Link href="/services">
              Explore the service menu <ArrowRight size={15} aria-hidden="true" />
            </Link>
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
    <main id="main" tabIndex={-1} className={`inner-page inner-page-${slug}`}>
      <InnerHero
        eyebrow={content.eyebrow}
        image={heroImage}
        description={
          slug === "about"
            ? "An inclusive salon approach shaped around individual style, attentive conversation and care that fits everyday life."
            : slug === "experience"
              ? "From the first enquiry to the final review, the visit is guided by a clear conversation about your preferences and the details that matter."
              : undefined
        }
        actions={
          slug === "about" ? (
            <>
              <Link className="inner-hero-action" href="/services">
                Explore the menu <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link className="inner-hero-action" href="/experience">
                How a visit works <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </>
          ) : slug === "experience" ? (
            <>
              <Link className="inner-hero-action" href="#experience-flow">
                See the visit flow <ArrowDown size={15} aria-hidden="true" />
              </Link>
              <Link className="inner-hero-action" href="/contact">
                Ask the salon <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </>
          ) : undefined
        }
      >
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
          <section className="about-principles" aria-labelledby="about-principles-title">
            <div className="about-principles-heading">
              <p className="eyebrow">The Velvet approach</p>
              <h2 id="about-principles-title">Personal style, <em>never a template.</em></h2>
            </div>
            <div className="about-principle-grid">
              <article>
                <h3>Listen first.</h3>
                <p>Every appointment begins with listening, so preferences and everyday routines shape the conversation.</p>
              </article>
              <article>
                <h3>Interpret individually.</h3>
                <p>Technical discipline meets individual interpretation. The aim is work that feels expressive rather than manufactured.</p>
              </article>
              <article>
                <h3>Care you can maintain.</h3>
                <p>The finish and its care routine should feel wearable, understood and suited to the way you live with your hair.</p>
              </article>
            </div>
          </section>
        )}
        {slug === "experience" && (
          <section id="experience-flow" className="experience-flow" aria-labelledby="experience-flow-title">
            <div className="experience-flow-heading">
              <p className="eyebrow">Before · during · after</p>
              <h2 id="experience-flow-title">A clear conversation, <em>at every step.</em></h2>
              <p>Service suitability and practical details are discussed directly with the salon. This is an enquiry-led visit, not an online booking or instant confirmation.</p>
            </div>
            <ol className="experience-flow-grid">
              <li>
                <span>01</span>
                <h3>Share your brief.</h3>
                <p>Describe the look, service or change you have in mind. Reference images and details of your everyday routine can help explain your preferences.</p>
              </li>
              <li>
                <span>02</span>
                <h3>Discuss the options.</h3>
                <p>Talk through suitability, the finish you prefer and the level of care you are comfortable maintaining.</p>
              </li>
              <li>
                <span>03</span>
                <h3>Confirm the details.</h3>
                <p>The salon confirms the service scope, timing, availability and price directly before your visit.</p>
              </li>
              <li>
                <span>04</span>
                <h3>Review the finish.</h3>
                <p>Use the final conversation to understand the result and any suggested care or upkeep for your everyday routine.</p>
              </li>
            </ol>
          </section>
        )}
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
      </section>
    </main>
  );
}
