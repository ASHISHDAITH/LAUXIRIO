import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { GalleryExplorer, ServiceExplorer } from "@/components/InteractiveSections";
import InquiryComposer from "@/components/InquiryComposer";
import WhatsAppInquiry from "@/components/WhatsAppInquiry";
import Preloader from "@/components/Preloader";
import HeroCampaignMedia from "@/components/HeroCampaignMedia";
import HeroScene from "@/components/HeroScene";
import { getSiteContent } from "@/lib/site-content";
import { whatsappMessages } from "@/lib/whatsapp";
import { media } from "@/config/media";
import { business } from "@/config/business";

export default async function Home() {
  const content = await getSiteContent();
  const heroPosterImageProps = getImageProps({
    src: media.hero.poster.src,
    alt: media.hero.poster.alt,
    fill: true,
    sizes: "100vw",
    priority: true,
  }).props;
  const serviceNames = content.services.map((service) => service.title);

  return (
    <>
      <Preloader />
      <main id="main" tabIndex={-1}>
        <section className="hero hero-editorial" aria-labelledby="hero-title">
          <HeroCampaignMedia
            posterSrc={media.hero.poster.src}
            posterImageProps={heroPosterImageProps}
            videoSrc={process.env.NEXT_PUBLIC_LAUXIRIO_HERO_VIDEO_SRC}
          />
          <div className="hero-grain" aria-hidden="true" />
          <div className="hero-vignette" aria-hidden="true" />
          <div className="hero-scene-layer">
            <HeroScene />
          </div>
          <div className="hero-editorial-index" aria-hidden="true">
            <span>THE ART OF PERSONAL STYLE</span>
            <span>CRAFT, CONSIDERED · MADE FOR YOU</span>
          </div>
          <div className="hero-content">
            <p className="eyebrow"><span className="hero-eyebrow-mark" /> Luxury hair, beauty & grooming <span className="hero-eyebrow-divider">/</span> Unisex</p>
            <h1 id="hero-title">Beauty,<br /><em>considered.</em></h1>
            <p className="hero-copy">A considered approach to hair, beauty and self-expression. Crafted around you, finished with intention.</p>
            <div className="hero-actions">
              <WhatsAppInquiry
                className="primary-button"
                variant="button"
                label="Enquire on WhatsApp"
                message={whatsappMessages.home}
              />
              <a className="text-link" href="#services">Discover the menu <ArrowDown size={14} /></a>
            </div>
            <p className="hero-stock-disclosure">Original studio artwork · created for {business.name}</p>
          </div>
          <div className="hero-scene-note">
            <span className="hero-scene-note-mark" aria-hidden="true" />
            <span>Foreground: a sculptural scene generated in code — not actual staff, clients or premises</span>
          </div>
          <p className="sr-only">
            A sculptural three-dimensional scene of flowing hair strands settling
            into a polished basin. It is generated geometry, not a photograph, and
            does not depict an actual {business.name} employee, customer or studio.
          </p>
          <div className="hero-bottomline">
            <div className="hero-bottom-note"><span>01</span><span>Considered craft</span></div>
            <div className="hero-bottom-center">CUT · COLOUR · FORM · FINISH</div>
            <a className="scroll-cue" href="#story" aria-label={`Scroll to explore: discover the ${business.name} philosophy`}><span>Scroll to explore</span><ArrowDown size={15} /></a>
          </div>
        </section>

        <section className="story section" id="story">
          <div className="story-index">01 / Philosophy</div>
          <div className="story-heading">
            <p className="eyebrow">The {business.name} philosophy</p>
            <h2>Not a trend.<br /><em>A point of view.</em></h2>
          </div>
          <div className="story-image">
            <Image
              src={media.story.src}
              alt={media.story.alt}
              fill
              sizes="(max-width: 700px) 82vw, 45vw"
            />
            <span className="image-disclosure">Original studio artwork · not photography</span>
          </div>
          <div className="story-copy">
            <p className="lead">We believe beauty is most powerful when it feels unmistakably yours.</p>
            <p>{business.name} brings together exacting technique, intuitive artistry and genuine care. Every cut, color and ritual begins with listening.</p>
            <a className="text-link dark-link" href="#experts">Meet our artists <ArrowRight size={15} /></a>
          </div>
        </section>

        <ServiceExplorer services={content.services} />

        <section className="craft" aria-labelledby="craft-title">
          <div className="craft-media">
            <Image
              src={media.hero.inset.src}
              alt={media.hero.inset.alt}
              fill
              sizes="(max-width: 820px) 100vw, 52vw"
            />
            <span className="image-disclosure">Original studio artwork · not photography</span>
          </div>
          <div className="craft-copy">
            <p className="eyebrow">Sculpted for you</p>
            <h2 id="craft-title">Every detail,<br /><em>in balance.</em></h2>
            <p>A cut is a shape. Colour is a light. A finish is the way both move. We consider them together, around proportion, texture and the person in the chair.</p>
            <p className="craft-focus" aria-label="What we consider">
              <span>Proportion</span><span>Texture</span><span>Movement</span>
            </p>
            <WhatsAppInquiry
              className="text-link dark-link"
              variant="text"
              label="Begin your ritual"
              message={whatsappMessages.service("a signature cut and finish")}
              hideWhenUnconfigured
            />
          </div>
        </section>

        <GalleryExplorer items={content.gallery} />

        <section className="experts section" id="experts">
          <div className="section-heading"><div><p className="eyebrow">At your chair</p><h2>Meet the <em>artists</em></h2></div></div>
          <p className="media-disclosure">Profile labels and artwork are illustrative. Artist identities, biographies and availability await confirmation.</p>
          <div className="expert-grid">
            {content.artists.map((artist) => (
              <article className="expert-card" key={artist.id}>
                <div className="expert-image">
                  <Image src={artist.image.src} alt={artist.image.alt} fill sizes="(max-width: 700px) 90vw, 33vw" />
                  <span className="image-disclosure">Illustrative artwork</span>
                </div>
                <p>{artist.specialties}</p><h3>{artist.role}</h3>
                <span>Profile to be updated after artist details are confirmed.</span>
                <WhatsAppInquiry
                  className="text-link"
                  variant="text"
                  label="Discuss your look"
                  context={artist.role}
                  message={whatsappMessages.lookbook}
                  hideWhenUnconfigured
                />
              </article>
            ))}
          </div>
        </section>

        <section className="standard is-dark" aria-label={`The ${business.name} standard`}>
          <div className="standard-heading"><p className="eyebrow">The {business.name} standard</p><h2>Care, in<br /><em>every detail.</em></h2></div>
          <div className="standard-grid">
            <article><span>01</span><h3>Listen first</h3><p>Each appointment begins with your hair, routine and the way you want to feel.</p></article>
            <article><span>02</span><h3>Design precisely</h3><p>Cut, colour and finishing are considered as one coherent, wearable result.</p></article>
            <article><span>03</span><h3>Support the result</h3><p>Clear maintenance guidance helps you preserve the work beyond the chair.</p></article>
          </div>
        </section>

        <section className="pricing section" id="visit">
          <div className="pricing-heading"><p className="eyebrow">Enquire</p><h2>A clear path to <em>your visit.</em></h2></div>
          <div className="package-grid">
            <article><p>01 / Discover</p><h3>Explore the salon</h3><span>Start with the services and lookbook</span><ul><li>Signature services</li><li>Recent work and references</li><li>The studio experience</li></ul><Link href="/services">Review the service menu <ArrowRight size={14} /></Link></article>
            <article className="featured-package"><p>02 / Ask</p><h3>Share what you have in mind</h3><span>Start the conversation on WhatsApp</span><ul><li>Your preferred look</li><li>Your everyday routine</li><li>What you want to explore</li></ul><WhatsAppInquiry className="text-link" variant="text" label="Start an enquiry" message={whatsappMessages.home} hideWhenUnconfigured /></article>
            <article><p>03 / Continue</p><h3>Agree the details</h3><span>Directly with the studio</span><ul><li>Service scope</li><li>Timing and availability</li><li>Any applicable price</li></ul><Link href="/contact">Contact the studio <ArrowRight size={14} /></Link></article>
          </div>
        </section>

        <section className="inquiry section is-dark" id="enquire">
          <div className="inquiry-intro">
            <p className="eyebrow">Enquire</p>
            <h2>Let&rsquo;s talk about<br /><em>your look.</em></h2>
            <p>Compose a short enquiry and continue the conversation directly on WhatsApp. The studio replies from its own WhatsApp; nothing is stored on this website.</p>
            <div className="inquiry-details">
              <span>Your message opens in WhatsApp, ready to review and send.</span>
              <span>No account, calendar or payment is required.</span>
            </div>
            <WhatsAppInquiry
              className="text-link"
              variant="text"
              label="Message the studio directly"
              message={whatsappMessages.home}
              hideWhenUnconfigured
            />
          </div>
          <InquiryComposer serviceNames={serviceNames} idPrefix="home-inquiry" />
        </section>
      </main>
    </>
  );
}
