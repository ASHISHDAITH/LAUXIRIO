import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Droplets,
  Flower2,
  Scissors,
  Sparkles,
  UserRound,
} from "lucide-react";
import WhatsAppInquiry from "@/components/WhatsAppInquiry";
import { getSiteContent } from "@/lib/site-content";
import { whatsappMessages } from "@/lib/whatsapp";
import { business } from "@/config/business";

export const dynamic = "force-dynamic";

const services = [
  { title: "Cut & styling", descriptor: "CUT · FINISH", copy: "A shape and finish that feels natural to you.", icon: Scissors },
  { title: "Hair colour", descriptor: "TONE · DIMENSION", copy: "Explore colour ideas and the upkeep behind them.", icon: Sparkles },
  { title: "Hair & scalp care", descriptor: "CARE · CONDITION", copy: "A considered approach to comfort, softness and care.", icon: Droplets },
  { title: "Grooming", descriptor: "SHAPE · DETAIL", copy: "Thoughtful grooming, tailored to your everyday style.", icon: UserRound },
  { title: "Bridal & occasions", descriptor: "EVENT · BRIDAL", copy: "Plan the details of a look for a day that matters.", icon: Flower2 },
];

export default async function Home() {
  const content = await getSiteContent();

  return (
    <main id="main" className="home-v3" tabIndex={-1}>
      <section className="hv3-hero" aria-labelledby="hv3-title">
        <div className="hv3-hero-copy">
          <p className="hv3-eyebrow"><span /> VELVET SALON & SPA <i /> SEAWOODS, NAVI MUMBAI</p>
          <h1 id="hv3-title">Your style,<br /><em>beautifully</em><br />considered.</h1>
          <p className="hv3-intro">A neighbourhood salon for hair, beauty and grooming. Begin with a conversation, find the look that feels like you, and take the time to get the details right.</p>
          <div className="hv3-actions">
            <WhatsAppInquiry className="hv3-primary" variant="button" label="Enquire about a visit" message={whatsappMessages.home} />
            <a className="hv3-text-link" href="#hv3-services">Discover our services <ArrowDownRight size={17} /></a>
          </div>
          <div className="hv3-hero-index"><span>01</span><span>THE VELVET EXPERIENCE</span><span>NAVI MUMBAI</span></div>
        </div>
        <div className="hv3-hero-art">
          <Image
            src="/media/original/salon-interior-concept.svg"
            alt="Illustrated interior concept for a warm, contemporary salon. This is concept artwork, not a photograph of the premises."
            fill
            priority
            sizes="(max-width: 800px) 100vw, 58vw"
          />
          <div className="hv3-art-shade" />
          <div className="hv3-art-caption"><span>THE SPACE</span><span>INTERIOR CONCEPT · NOT A PREMISES PHOTO</span></div>
          <div className="hv3-monogram" aria-hidden="true">V<span>.</span></div>
        </div>
        <div className="hv3-scroll-cue" aria-hidden="true"><span /> SCROLL TO EXPLORE</div>
      </section>

      <section className="hv3-manifesto" aria-label="Our approach">
        <p>GOOD STYLE STARTS WITH <em>GOOD LISTENING.</em></p>
        <span>Consultation first <i /> Personal style <i /> Thoughtful care</span>
      </section>

      <section className="hv3-services" id="hv3-services" aria-labelledby="hv3-services-title">
        <div className="hv3-section-top">
          <div>
            <p className="hv3-label">01 / THE MENU</p>
            <h2 id="hv3-services-title">A little care.<br /><em>A lot of you.</em></h2>
          </div>
          <div className="hv3-section-aside">
            <p>Whether you know exactly what you want or are still finding the words, start here. We can talk through the options before you decide.</p>
            <Link href="/services">View all services <ArrowUpRight size={16} /></Link>
          </div>
        </div>
        <div className="hv3-service-list">
          {services.map(({ title, descriptor, copy, icon: Icon }, index) => (
            <article className="hv3-service" key={title}>
              <span className="hv3-service-no">0{index + 1}</span>
              <Icon className="hv3-service-icon" size={23} strokeWidth={1.25} aria-hidden="true" />
              <div className="hv3-service-name"><p>{descriptor}</p><h3>{title}</h3></div>
              <p className="hv3-service-copy">{copy}</p>
              <WhatsAppInquiry className="hv3-service-link" variant="text" label="Ask us" context={title} message={whatsappMessages.service(title)} hideWhenUnconfigured />
            </article>
          ))}
        </div>
        <p className="hv3-disclaimer">Service availability, inclusions, duration and pricing are confirmed with the salon before an appointment is arranged.</p>
      </section>

      <section className="hv3-consult">
        <div className="hv3-consult-art">
          <Image src="/media/original/studio-interior.svg" alt="Abstract studio artwork used as a visual concept, not a photograph of Velvet Salon and Spa." fill sizes="(max-width: 800px) 100vw, 50vw" />
          <span>STUDIO STUDY / CONCEPT ARTWORK</span>
        </div>
        <div className="hv3-consult-copy">
          <p className="hv3-label">02 / BEFORE THE VISIT</p>
          <h2>First, let's<br /><em>talk it through.</em></h2>
          <p>Bring a reference, tell us what you love about your current look, or describe what you would like to change. A good conversation helps make the next step clear.</p>
          <ul>
            <li><span>01</span> Share the look you have in mind</li>
            <li><span>02</span> Discuss options and upkeep</li>
            <li><span>03</span> Confirm the details with the salon</li>
          </ul>
          <WhatsAppInquiry className="hv3-primary hv3-primary-dark" variant="button" label="Start a conversation" message={whatsappMessages.home} hideWhenUnconfigured />
        </div>
      </section>

      <section className="hv3-lookbook" aria-labelledby="hv3-lookbook-title">
        <div className="hv3-section-top">
          <div><p className="hv3-label">03 / THE LOOKBOOK</p><h2 id="hv3-lookbook-title">Show us what<br /><em>you love.</em></h2></div>
          <div className="hv3-section-aside"><p>Use these visual references to talk about length, tone, texture and finish. They are concepts, not photographs of completed client work.</p><Link href="/gallery">Explore the lookbook <ArrowUpRight size={16} /></Link></div>
        </div>
        <div className="hv3-look-grid">
          {content.gallery.slice(0, 4).map((item, index) => (
            <Link href="/gallery" key={item.id} className={`hv3-look hv3-look-${index + 1}`}>
              <div className="hv3-look-image"><Image src={item.image.src} alt={item.image.alt} fill sizes="(max-width: 700px) 50vw, 25vw" /></div>
              <div className="hv3-look-meta"><span>REFERENCE 0{index + 1}</span><span>{item.label}</span></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="hv3-visit">
        <div className="hv3-visit-copy">
          <p className="hv3-label">04 / FIND VELVET</p>
          <h2>A little closer<br /><em>to your corner.</em></h2>
          <p>{business.address.formatted}</p>
          <a className="hv3-visit-link" href={business.googleMapsUrl} target="_blank" rel="noreferrer">Open directions <ArrowUpRight size={17} /></a>
        </div>
        <div className="hv3-visit-card">
          <span>VELVET</span>
          <strong>Salon <i>&</i> Spa</strong>
          <small>SEAWOODS · NAVI MUMBAI</small>
          <div />
        </div>
      </section>
    </main>
  );
}
