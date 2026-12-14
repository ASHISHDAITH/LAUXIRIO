import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, Scissors, Sparkles, Droplets, UserRound, Flower2 } from "lucide-react";
import WhatsAppInquiry from "@/components/WhatsAppInquiry";
import { getSiteContent } from "@/lib/site-content";
import { whatsappMessages } from "@/lib/whatsapp";
import { business } from "@/config/business";

// Site content is loaded from request-backed settings; block prerendering for this route.
export const instant = false;

const serviceGroups = [
  { title: "Haircuts & styling", detail: "Cuts, blow-dries and occasion styling shaped around your hair and routine.", icon: Scissors, tag: "CUT · FINISH" },
  { title: "Hair colour", detail: "Colour consultations, dimensional tones, highlights and maintenance planning.", icon: Sparkles, tag: "TONE · DIMENSION" },
  { title: "Hair & scalp care", detail: "Care-focused appointments for scalp comfort, softness and manageability.", icon: Droplets, tag: "CARE · CONDITION" },
  { title: "Grooming", detail: "Thoughtful grooming and finishing for all hair lengths and personal styles.", icon: UserRound, tag: "SHAPE · DETAIL" },
  { title: "Bridal & occasions", detail: "A considered look for celebrations, with details agreed in advance.", icon: Flower2, tag: "EVENT · BRIDAL" },
];

export default async function Home() {
  const content = await getSiteContent();
  return (
    <main id="main" className="salon-home" tabIndex={-1}>
      <section className="salon-hero" aria-labelledby="salon-hero-title">
        <div className="salon-hero-copy">
          <p className="salon-kicker"><span /> HAIR · BEAUTY · GROOMING · SEAWOODS</p>
          <h1 id="salon-hero-title">A good hair day<br /><em>starts here.</em></h1>
          <p className="salon-hero-lead">Your neighbourhood salon for considered cuts, colour, care and the little details that make a look feel like yours.</p>
          <div className="salon-hero-actions">
            <WhatsAppInquiry className="salon-button" variant="button" label="Enquire about an appointment" message={whatsappMessages.home} />
            <a className="salon-quiet-link" href="#salon-services">Explore services <ArrowDown size={16} /></a>
          </div>
          <div className="salon-hero-foot"><span>VELVET SALON AND SPA</span><span>SEAWOODS · NAVI MUMBAI</span></div>
        </div>
        <div className="salon-hero-visual">
          <Image src="/media/original/salon-interior-concept.svg" alt="Illustrated concept of a warm, contemporary salon interior. This is not a photograph of the Velvet premises." fill priority sizes="(max-width: 850px) 100vw, 52vw" />
          <span className="salon-visual-label">THE SALON EXPERIENCE <i>·</i> INTERIOR CONCEPT</span>
          <div className="salon-visual-stamp"><span>V</span><small>VELVET<br/>SALON & SPA</small></div>
        </div>
      </section>

      <section className="salon-proof-strip" aria-label="Salon service approach">
        <span>CONSULTATION FIRST</span><i />
        <span>UNISEX SERVICES</span><i />
        <span>PERSONAL STYLE</span><i />
        <span>SEAWOODS, NAVI MUMBAI</span>
      </section>

      <section className="salon-services" id="salon-services" aria-labelledby="salon-services-title">
        <div className="salon-section-head">
          <div><p className="salon-kicker">THE SERVICE MENU <span /></p><h2 id="salon-services-title">Your look.<br/><em>Your kind of care.</em></h2></div>
          <p>Start with what you have in mind. We can help you understand the options, discuss upkeep and confirm the details before you visit.</p>
        </div>
        <div className="salon-service-grid">
          {serviceGroups.map(({title,detail,icon:Icon,tag}, index) => (
            <article className="salon-service-card" key={title}>
              <div className="salon-service-card-top"><span>0{index+1}</span><Icon size={23} strokeWidth={1.35}/></div>
              <p>{tag}</p><h3>{title}</h3><div className="salon-service-card-bottom"><span>{detail}</span><WhatsAppInquiry className="salon-arrow-link" variant="text" label="Ask about this service" context={title} message={whatsappMessages.service(title)} hideWhenUnconfigured/></div>
            </article>
          ))}
        </div>
        <p className="salon-note">Service availability, exact inclusions, duration and pricing are confirmed directly with the salon. No unverified prices are displayed.</p>
      </section>

      <section className="salon-consult">
        <div className="salon-consult-image">
          <Image src="/media/original/studio-interior.svg" alt="Abstract architectural artwork used as a temporary visual concept, not a photograph of the salon." fill sizes="(max-width: 850px) 100vw, 48vw"/>
          <span>VISUAL CONCEPT · REPLACE WITH APPROVED SALON PHOTOGRAPHY</span>
        </div>
        <div className="salon-consult-copy">
          <p className="salon-kicker">A BETTER VISIT BEGINS WITH A CONVERSATION</p>
          <h2>Tell us what<br/><em>you have in mind.</em></h2>
          <p>Bring a reference, describe your usual routine or simply tell us what you would like to change. A clear conversation helps set expectations before any service begins.</p>
          <ul><li>Talk through your preferred look</li><li>Discuss hair type, upkeep and options</li><li>Confirm service details before arranging a visit</li></ul>
          <WhatsAppInquiry className="salon-button" variant="button" label="Start a WhatsApp enquiry" message={whatsappMessages.home} hideWhenUnconfigured/>
        </div>
      </section>

      <section className="salon-lookbook" aria-labelledby="salon-lookbook-title">
        <div className="salon-section-head"><div><p className="salon-kicker">FIND YOUR REFERENCE</p><h2 id="salon-lookbook-title">Looks to talk<br/><em>about.</em></h2></div><p>Use inspiration images to explain the length, tone, texture or finish you like. Final results depend on your hair and consultation.</p></div>
        <div className="salon-lookbook-grid">
          {content.gallery.slice(0,4).map((item,index)=>(
            <article key={item.id} className={`salon-look-card salon-look-${index+1}`}>
              <div className="salon-look-art"><Image src={item.image.src} alt={item.image.alt} fill sizes="(max-width: 700px) 50vw, 25vw"/></div>
              <span>REFERENCE {String(index+1).padStart(2,"0")}</span><h3>{item.label}</h3>
            </article>
          ))}
        </div>
        <p className="salon-note">Current lookbook visuals are original design concepts, not photographs of completed client work. Approved salon portfolio images can replace them.</p>
        <Link className="salon-quiet-link" href="/gallery">Explore the lookbook <ArrowRight size={16}/></Link>
      </section>

      <section className="salon-location">
        <div><p className="salon-kicker">COME BY AND SAY HELLO</p><h2>Find us in<br/><em>Seawoods.</em></h2><p>{business.address.formatted}</p><a className="salon-quiet-link" href={business.googleMapsUrl} target="_blank" rel="noreferrer">Get directions <ArrowRight size={16}/></a></div>
        <div className="salon-location-card"><span>VELVET</span><strong>Salon<br/>& Spa</strong><small>SEAWOODS · NAVI MUMBAI</small><div className="salon-location-rule"/></div>
      </section>
    </main>
  );
}
