import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import HeroScene from "@/components/HeroScene";
import HeroStrands from "@/components/HeroStrands";
import ServiceGridMotion from "@/components/ServiceGridMotion";
import CraftSectionMotion from "@/components/CraftSectionMotion";
import StudioImageReveal from "@/components/StudioImageReveal";
import VisitFaqPanel from "@/components/VisitFaqPanel";
import FinalParticles from "@/components/FinalParticles";
import StudioChair from "@/components/StudioChair";
import WhatsAppInquiry from "@/components/WhatsAppInquiry";
import { GalleryExplorer } from "@/components/InteractiveSections";
import { getSiteContent } from "@/lib/site-content";
import { whatsappMessages } from "@/lib/whatsapp";
import { business } from "@/config/business";
import { media } from "@/config/media";
import { homepageFaqItems } from "@/config/homepage-faq";
import { createHomepageFaqStructuredData, serializeJsonLd } from "@/lib/seo";

export default async function Home() {
  const content = await getSiteContent();
  const featuredServices = content.services.slice(0, 4);
  const additionalServices = content.services.slice(4);
  const craftHighlights = [
    {
      number: "01",
      label: "Cut & styling",
      title: "A shape that feels like you.",
      description: "A considered cut and finish shaped around your preferences and everyday routine.",
      image: media.gallery[0].image,
    },
    {
      number: "02",
      label: "Dimensional colour",
      title: "Colour with dimension.",
      description: "Explore tone and placement with the salon before settling on a colour plan.",
      image: media.gallery[6].image,
    },
    {
      number: "03",
      label: "Hair & scalp care",
      title: "Care from the roots.",
      description: "Discuss hair and scalp needs, product choices and a routine that suits you.",
      image: media.gallery[3].image,
    },
  ] as const;

  return (
    <main id="main" className="velvet-home" tabIndex={-1}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(createHomepageFaqStructuredData()) }}
      />
      <section className="vh-hero" aria-labelledby="vh-hero-title">
        <div className="vh-hero-visual">
          <div className="vh-hero-portrait">
            <Image
              src={media.hero.campaignPortrait.src}
              alt={media.hero.campaignPortrait.alt}
              fill
              priority
              quality={88}
              sizes="(max-width: 760px) 100vw, 58vw"
            />
            <div className="vh-hero-image-shade" aria-hidden="true" />
          </div>
        </div>

        <HeroStrands />

        <div className="vh-hero-copy">
          <p className="vh-kicker">
            <span className="vh-kicker-line" />
            Velvet Salon and Spa
            <span className="vh-kicker-separator">/</span>
            Seawoods · Navi Mumbai
          </p>

          <h1 id="vh-hero-title">
            Hair, with
            <br />
            <em>intention.</em>
          </h1>

          <p className="vh-hero-lead">
            Thoughtful haircuts, dimensional colour, hair and scalp care, and
            occasion styling in a women’s salon shaped around personal consultation
            and careful product selection.
          </p>

          <div className="vh-hero-actions">
            <WhatsAppInquiry
              className="vh-button vh-button-primary"
              variant="button"
              label="Enquire on WhatsApp"
              message={whatsappMessages.home}
              hideWhenUnconfigured
              fallbackHref="/contact"
              fallbackLabel="Contact the salon"
            />
            <Link className="vh-button vh-button-quiet" href="/services">
              Explore the menu <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="vh-hero-foot">
            <span>{business.address.formatted}</span>
            <a href="#vh-menu" aria-label="Discover the menu">
              Discover the menu <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="vh-hero-image-caption">
          <span>Editorial image / 01</span>
          <span>Pexels stock · not a Velvet team member or client</span>
        </div>
        <div className="vh-hero-scroll" aria-hidden="true">
          <span />
          Scroll to explore
        </div>
      </section>

      <section className="vh-service-band" aria-label="Salon service categories">
        <div className="vh-service-band-track">
          <div className="vh-service-band-group">
            <span>Cut & styling</span><i aria-hidden="true" />
            <span>Colour</span><i aria-hidden="true" />
            <span>Hair & scalp care</span><i aria-hidden="true" />
            <span>Bridal styling</span><i aria-hidden="true" />
            <span>Personal consultation</span><i aria-hidden="true" />
          </div>
          <div className="vh-service-band-group" aria-hidden="true">
            <span>Cut & styling</span><i />
            <span>Colour</span><i />
            <span>Hair & scalp care</span><i />
            <span>Bridal styling</span><i />
            <span>Personal consultation</span><i />
          </div>
        </div>
      </section>

      <section className="vh-menu" id="vh-menu" aria-labelledby="vh-menu-title">
        <div className="vh-menu-heading">
          <div>
            <p className="vh-section-label">The menu / Velvet</p>
            <h2 id="vh-menu-title">
              The right work.
              <br />
              <em>For your hair.</em>
            </h2>
          </div>
          <div className="vh-menu-intro">
            <p>
              Explore haircuts, colour, hair and scalp care, and occasion styling.
              Each service begins with a conversation about your preferences, hair
              and routine before the salon confirms the practical details.
            </p>
            <Link href="/services" className="vh-inline-link vh-inline-link-light">
              View the full service menu <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <ServiceGridMotion>
          <div className="vh-service-grid">
          {featuredServices.map((service, index) => {
            const artwork = media.homepageServices[index] ?? media.hero.campaignPortrait;
            return (
              <article className="vh-service-card" key={service.id}>
                <Link className="vh-service-card-visual" href="/services">
                  <Image
                    src={artwork.src}
                    alt={artwork.alt}
                    fill
                    quality={88}
                    sizes="(max-width: 560px) 92vw, (max-width: 980px) 45vw, 23vw"
                  />
                  <span className="vh-service-card-index">{service.number}</span>
                  <span className="vh-service-card-concept">Stock editorial image</span>
                  <span className="vh-service-card-sheen" aria-hidden="true" />
                  <div className="vh-service-card-shade" aria-hidden="true" />
                  <div className="vh-service-card-copy">
                    <p>{service.category}</p>
                    <h3>{service.title}</h3>
                    <span>{service.description}</span>
                  </div>
                </Link>
                <div className="vh-service-card-footer">
                  <WhatsAppInquiry
                    className="vh-service-card-enquire"
                    variant="text"
                    label="Enquire"
                    context={service.title}
                    message={whatsappMessages.service(service.title)}
                    hideWhenUnconfigured
                    fallbackHref="/contact"
                    fallbackLabel="Contact"
                  />
                  <Link href="/services" aria-label={`Service details for ${service.title}`}>
                    Service details <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
          </div>
        </ServiceGridMotion>

        {additionalServices.length > 0 && (
          <div className="vh-secondary-services" aria-label="More salon services">
            {additionalServices.map((service) => (
              <Link className="vh-secondary-service" href="/services" key={service.id}>
                <span>{service.number}</span>
                <div>
                  <p>{service.category}</p>
                  <h3>{service.title}</h3>
                </div>
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            ))}
          </div>
        )}

        <p className="vh-menu-note">
          Pexels stock imagery is illustrative only. It does not show Velvet
          clients, staff or completed salon work. Service inclusions, duration and
          pricing are confirmed directly with the salon.
        </p>
      </section>

      <CraftSectionMotion>
        <section className="vh-craft" aria-labelledby="vh-craft-title">
          <div className="vh-craft-stage">
            <div className="vh-craft-stage-rule" />
            <div className="vh-craft-stage-label">
              <span>Digital study / cut & colour in motion</span>
              <span data-craft-stage-index>01 — 03 · Cut</span>
            </div>
          <HeroScene />
          <p className="vh-craft-stage-note">
            Original procedural 3D salon study · generated geometry
          </p>
        </div>

        <div className="vh-craft-copy">
          <p className="vh-section-label">Form / movement / detail</p>
          <h2 id="vh-craft-title">
            Cut. Colour.
            <br />
            <em>Finish.</em>
          </h2>
          <p>
            Explore the salon process in three stages: a visible haircut, carefully placed
            colour, then a finished style. This is an original procedural 3D study,
            not a depiction of a real client or stylist.
          </p>
          <ol className="vh-craft-steps" aria-label="Cut, colour and finish stages">
            <li data-craft-step="0" className="is-active">
              <span>01</span>
              <div>
                <strong>Cut</strong>
                <small>Long hair shortens as the scissor blades open and close</small>
              </div>
            </li>
            <li data-craft-step="1">
              <span>02</span>
              <div>
                <strong>Colour</strong>
                <small>Caramel ribbons appear progressively as the brush moves</small>
              </div>
            </li>
            <li data-craft-step="2">
              <span>03</span>
              <div>
                <strong>Finish</strong>
                <small>A polished shorter style with dimensional highlights</small>
              </div>
            </li>
          </ol>
          <Link href="/services" className="vh-inline-link vh-inline-link-light">
            Explore the service menu <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <p className="vh-craft-disclosure">
            This is an original stylized procedural 3D concept, not an actual salon
            employee, customer, premises or photograph.
          </p>
        </div>
        </section>
      </CraftSectionMotion>

      <GalleryExplorer variant="home" items={content.gallery} />

      <section className="vh-artists" aria-labelledby="vh-artists-title">
        <div className="vh-artists-inner">
          <div className="vh-artists-heading">
            <div>
              <p className="vh-section-label">The craft / Service focus</p>
              <h2 id="vh-artists-title">Care, with <em>craft.</em></h2>
            </div>
            <div>
              <p className="vh-artists-intro">
                Explore the salon’s core areas of work, from a considered cut to
                dimensional colour and ongoing hair and scalp care. Every service
                starts with a personal conversation.
              </p>
              <Link href="/services" className="vh-inline-link">
                Explore the service menu <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="vh-craft-grid">
            {craftHighlights.map((item) => (
              <article className="vh-craft-card" key={item.number}>
                <Link className="vh-craft-card-link" href="/services" aria-label={`Explore ${item.label} services`}>
                  <div className="vh-craft-image">
                    <Image
                      src={item.image.src}
                      alt={item.image.alt}
                      fill
                      sizes="(max-width: 700px) 90vw, 31vw"
                    />
                    <span className="vh-craft-image-index">{item.number}</span>
                  </div>
                  <div className="vh-craft-copy">
                    <p>{item.label}</p>
                    <h3>{item.title}</h3>
                    <span>{item.description}</span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
          <p className="vh-artists-disclosure">
            These are service areas, not individual staff profiles. The images are
            illustrative stock photographs and do not depict Velvet staff, clients
            or completed salon work.
          </p>
        </div>
      </section>

      <section className="vh-studio" aria-labelledby="vh-studio-title">
        <StudioImageReveal>
          <Image
            src={media.studio.campaignInterior.src}
            alt={media.studio.campaignInterior.alt}
            fill
            quality={88}
            sizes="(max-width: 820px) 100vw, 56vw"
          />
          <span className="vh-studio-image-note">
            Illustrative salon-interior stock photograph · not the actual Seawoods premises
          </span>
        </StudioImageReveal>
        <div className="vh-studio-copy">
          <StudioChair />
          <p className="vh-section-label">The experience / Seawoods</p>
          <h2 id="vh-studio-title">
            A visit that
            <br />
            begins with
            <br />
            <em>a conversation.</em>
          </h2>
          <p>
            Bring a reference, describe what you would like to change, or talk through
            the look you want to maintain. The salon can help confirm the most
            appropriate service and practical details before you visit.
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
            Seawoods,
            <br />
            <em>this way.</em>
          </h2>
          <address>{business.address.formatted}</address>
          <div className="vh-visit-hours">
            <span>Opening hours</span>
            <strong>{business.openingHoursDisplay}</strong>
          </div>
          <a
            className="vh-inline-link"
            href={business.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Get directions to Velvet Salon and Spa on Google Maps"
          >
            Get directions <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <p className="vh-visit-note">
            Opens the owner-provided Google Maps listing for Velvet Salon and Spa.
          </p>
        </div>

        <VisitFaqPanel>
          <p className="vh-section-label">Before you visit</p>
          {homepageFaqItems.map((item) => (
            <details key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
          <Link href="/contact" className="vh-inline-link vh-inline-link-light">
            Contact the studio <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </VisitFaqPanel>
      </section>

      <section className="vh-final" id="enquire" aria-labelledby="vh-final-title">
        <FinalParticles />
        <p className="vh-section-label">Your next look starts here</p>
        <h2 id="vh-final-title">
          Start with
          <br />
          <em>a conversation.</em>
        </h2>
        <div className="vh-final-actions">
          <WhatsAppInquiry
            className="vh-button vh-button-primary"
            variant="button"
            label="Start a WhatsApp enquiry"
            message={whatsappMessages.home}
            hideWhenUnconfigured
            fallbackHref="/contact"
            fallbackLabel="Contact the salon"
          />
          <Link href="/services" className="vh-button vh-button-quiet">
            View the service menu <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <p className="vh-final-note">
          Velvet Salon and Spa · {business.address.formatted}
        </p>
      </section>
    </main>
  );
}
