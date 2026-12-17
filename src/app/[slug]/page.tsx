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
        <section className="inner-content story-content service-consultation-guide" aria-labelledby="service-consultation-title">
          <p className="eyebrow">Before you enquire</p>
          <h2 id="service-consultation-title">Make the consultation useful.</h2>
          <p className="lead">
            The menu is unisex and organised around the result you have in mind. A clear
            starting point helps the salon discuss a suitable service and confirm its
            practical details with you.
          </p>
          <div className="story-content-grid">
            <article>
              <h2>1. Share the result you want.</h2>
              <p>
                Describe the shape, length, tone, texture or occasion you have in mind.
                A reference image can help explain the direction; say which details you
                like rather than expecting an identical result.
              </p>
            </article>
            <article>
              <h2>2. Explain your current routine.</h2>
              <p>
                Share how you currently wear and maintain your hair, what you would like
                to keep, and what you want to change. This gives the salon context for
                discussing cut, colour, care or styling options.
              </p>
            </article>
            <article>
              <h2>3. Confirm the plan before visiting.</h2>
              <p>
                Ask the salon to confirm the proposed service, inclusions, timing,
                availability and any applicable price directly. The website does not
                display live appointment slots or confirm bookings.
              </p>
            </article>
          </div>
          <p>
            Velvet Salon and Spa is in Seawoods, Navi Mumbai. See the confirmed address
            and enquiry route on the <Link href="/contact">Contact &amp; Location page</Link>.
          </p>
        </section>
      </main>
    );
  }

  if (slug === "gallery") {
    const galleryHeroImage = {
      ...media.gallery[0].image,
      src: "/media/gallery/editorial-cut-process.webp",
      width: 1600,
      height: 1100,
    };
    return (
      <main id="main" tabIndex={-1} className="inner-page">
        <InnerHero
          eyebrow="Lookbook · Editorial references"
          image={galleryHeroImage}
          description="Curated hair, colour, texture and occasion studies. Speak with the studio about the shape and finish you have in mind."
          disclosure="Illustrative editorial photography · not verified Velvet Salon and Spa client work"
        >
          Shape. Colour.<br /><em>Character.</em>
        </InnerHero>
        <GallerySection variant="page" items={site.gallery} />
      </main>
    );
  }

  if (slug === "artists") {
    const artistsHeroImage = {
      ...media.artists[0].image,
      src: "/media/hero/hero-inset-hair-texture.webp",
      width: 1600,
      height: 1100,
    };
    const artistCardImages = [
      "/media/services/precision-cut-detail.webp",
      "/media/services/dimensional-colour-curls.webp",
      "/media/services/bridal-updo-detail.webp",
    ];
    return (
      <main id="main" tabIndex={-1} className="inner-page">
        <InnerHero
          eyebrow="Our collective · Profiles in progress"
          image={artistsHeroImage}
          description="Specialist hair, colour, beauty and grooming disciplines. Artist identities and biographies will be published once confirmed."
          disclosure="Illustrative editorial photography · not Velvet Salon and Spa staff"
        >
          Artists with<br /><em>a point of view.</em>
        </InnerHero>
        <section className="inner-content artist-page">
          <p className="content-lead">
            Artist identities, biographies, qualifications and availability will be published after they are confirmed.
          </p>
          <p className="media-disclosure">
            Current role labels and photography are illustrative, not representations of confirmed Velvet Salon and Spa staff.
          </p>
          <div className="artist-directory">
            {site.artists.map((artist, index) => (
              <article className="artist-card" key={artist.id}>
                <div className="artist-image">
                  <Image
                    src={artistCardImages[index % artistCardImages.length] ?? artist.image.src}
                    alt={artist.image.alt}
                    fill
                    sizes="(max-width: 700px) 90vw, 33vw"
                  />
                  <span className="image-disclosure">Illustrative editorial image</span>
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
    const journalHeroImage = {
      ...media.studio.detail,
      src: "/media/gallery/colour-process-reference.webp",
      width: 1600,
      height: 1100,
    };
    const journalImages = [
      "/media/services/dimensional-colour-curls.webp",
      "/media/services/signature-cut-process.webp",
      "/media/gallery/wet-hair-texture-study.webp",
    ];
    return (
      <main id="main" tabIndex={-1} className="inner-page">
        <InnerHero
          eyebrow="Editorial · Draft previews"
          image={journalHeroImage}
          description="Considered notes on hair architecture, dimensional colour, and texture care — prepared for Velvet Salon and Spa."
          disclosure="Illustrative editorial photography · draft previews awaiting owner review"
        >
          Notes on<br /><em>hair & beauty.</em>
        </InnerHero>
        <section className="inner-content journal-index">
          <p className="media-disclosure">
            These original editorial previews are awaiting owner review. No publication dates or expert credentials have been supplied.
          </p>
          <article className="journal-featured">
            <Link className="journal-featured-image" href={`/journal/${featuredArticle.slug}`} aria-label={`Read preview: ${featuredArticle.title} — Illustrative editorial image`}>
              <Image src={journalImages[0]} alt={featuredArticle.image.alt} fill sizes="(max-width: 800px) 90vw, 55vw" />
              <span className="image-disclosure">Illustrative editorial image</span>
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
            {articles.map((article, index) => (
              <article className="journal-card" key={article.slug}>
                <Link className="journal-card-image" href={`/journal/${article.slug}`} aria-label={`Read preview: ${article.title} — Illustrative editorial image`}>
                  <Image src={journalImages[(index + 1) % journalImages.length]} alt={article.image.alt} fill sizes="(max-width: 700px) 90vw, 33vw" />
                  <span className="image-disclosure">Illustrative editorial image</span>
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
      ? {
          ...media.story,
          src: "/media/hero/hero-stylist-detail.webp",
          width: 1600,
          height: 1100,
        }
      : slug === "experience"
        ? media.studio.campaignInterior
        : {
            ...media.studio.detail,
            src: "/media/services/consultation-colour-swatches.webp",
            width: 1600,
            height: 1100,
          };
  const heroDisclosure =
    slug === "experience"
      ? "AI-generated interior concept · not the actual Seawoods premises"
      : "Illustrative editorial photography · not the actual Velvet premises or staff";

  return (
    <main id="main" tabIndex={-1} className="inner-page">
      <InnerHero eyebrow={content.eyebrow} image={heroImage} disclosure={heroDisclosure}>
        {content.title}
      </InnerHero>
      <section className="inner-content story-content">
        <p className="lead">{content.copy}</p>
        <div className="story-content-grid">
          {content.sections.map(([title, text]) => (
            <article className="experience-card" key={title}><h2>{title}</h2><p>{text}</p></article>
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
              <Image
                src={slug === "about" ? media.studio.campaignInterior.src : "/media/services/consultation-colour-swatches.webp"}
                alt={slug === "about" ? media.studio.campaignInterior.alt : media.studio.detail.alt}
                fill
                sizes="(max-width: 700px) 90vw, 45vw"
              />
              <span className="image-disclosure">
                {slug === "about" ? "AI-generated interior concept" : "Illustrative editorial image"}
              </span>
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
