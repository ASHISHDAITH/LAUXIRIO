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
              <span>Digital study / hair in motion</span>
              <span data-craft-stage-index>01 — 03 · Straight</span>
            </div>
          <HeroScene />
          <p className="vh-craft-stage-note">
            Original procedural 3D sculpture · generated geometry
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
            Hair is shape, texture and movement. A good consultation starts with the
            finish you want, how you wear your hair and the routine you want to keep.
          </p>
          <ol className="vh-craft-steps" aria-label="Hair movement stages">
            <li data-craft-step="0" className="is-active">
              <span>01</span>
              <div>
                <strong>Straight</strong>
                <small>Clean architectural fall and controlled line</small>
              </div>
            </li>
            <li data-craft-step="1">
              <span>02</span>
              <div>
                <strong>Wavy</strong>
                <small>Soft movement and natural dimensional bend</small>
              </div>
            </li>
            <li data-craft-step="2">
              <span>03</span>
              <div>
                <strong>Curled</strong>
                <small>Defined volume, bounce and sculpted texture</small>
              </div>
            </li>
          </ol>
          <Link href="/services" className="vh-inline-link vh-inline-link-light">
            Explore the service menu <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <p className="vh-craft-disclosure">
            This is an original digital sculpture, not a photograph of the salon, a
            stylist or a client result.
          </p>
        </div>
        </section>
      </CraftSectionMotion>

      <GalleryExplorer variant="home" items={content.gallery} />

      <section className="vh-artists" aria-labelledby="vh-artists-title">
        <div className="vh-artists-inner">
          <div className="vh-artists-heading">
            <div>
              <p className="vh-section-label">The people / The craft</p>
              <h2 id="vh-artists-title">A point of <em>view.</em></h2>
            </div>
            <div>
              <p className="vh-artists-intro">
                Hair, colour, beauty and occasion styling each call for a
                considered approach. Explore the specialist focus, then contact
                the salon to discuss the service that suits your brief.
              </p>
              <Link href="/artists" className="vh-inline-link">
                Meet the artists <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="vh-artists-grid">
            {content.artists.slice(0, 3).map((artist, index) => {
              const artistImage = /\.svg(?:$|[?#])/i.test(artist.image.src)
                ? media.homepageServices[index % media.homepageServices.length]
                : artist.image;
              return (
                <article className="vh-artist-card" key={artist.id}>
                  <Link href="/artists" aria-label={`Explore ${artist.role} profile`}>
                    <div className="vh-artist-image">
                      <Image
                        src={artistImage.src}
                        alt={artistImage.alt}
                        fill
                        sizes="(max-width: 700px) 50vw, 31vw"
                      />
                    </div>
                    <div className="vh-artist-copy">
                      <p>Specialist profile / 0{index + 1}</p>
                      <h3>{artist.role}</h3>
                      <span>{artist.specialties}</span>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
          <p className="vh-artists-disclosure">
            Illustrative stock photography only. These images do not depict
            confirmed Velvet Salon and Spa staff; artist identities and
            biographies are published once verified.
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
          <a
            className="vh-inline-link"
            href={business.googleMapsUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Search this address in Google Maps"
          >
            Search this address in Google Maps <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <p className="vh-visit-note">
            The map link opens an address search. It is not a verified business place pin.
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
