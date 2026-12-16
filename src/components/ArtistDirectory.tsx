import Image from "next/image";
import WhatsAppInquiry from "@/components/WhatsAppInquiry";
import { media, type MediaImage } from "@/config/media";
import type { SiteArtist } from "@/config/content";
import { whatsappMessages } from "@/lib/whatsapp";
import styles from "./ArtistDirectory.module.css";

type ArtistVisual = {
  image: MediaImage;
  label: string;
  note: string;
};

const ROLE_ARTWORK: Record<string, MediaImage> = {
  "hair-artist": media.services.signatureCut,
  "colour-artist": media.services.dimensionalColour,
  "beauty-artist": media.services.bridal,
};

function isApprovedStatus(image: MediaImage): boolean {
  return image.status === "approved-owned" || image.status === "approved-licensed";
}

function visualForArtist(artist: SiteArtist): ArtistVisual {
  const publishedImage =
    artist.image.id.startsWith("supabase-artist-") && isApprovedStatus(artist.image);

  if (publishedImage) {
    return {
      image: artist.image,
      label: "Studio-published image",
      note: "Published artist media supplied by the studio.",
    };
  }

  return {
    image: ROLE_ARTWORK[artist.id] ?? media.artists[0].image,
    label: "Original artwork",
    note: "A visual study for this discipline, not a staff portrait or service result.",
  };
}

export default function ArtistDirectory({ artists }: { artists: readonly SiteArtist[] }) {
  return (
    <section id="artist-directory" className={styles.section} aria-labelledby="artist-directory-title">
      <div className={styles.intro}>
        <div>
          <p className="eyebrow">Areas of craft</p>
          <h2 id="artist-directory-title">The work, <em>in focus.</em></h2>
        </div>
        <p>
          The directory is organised around the work itself. Individual names, qualifications
          and biographies will be added when the salon confirms the details.
        </p>
      </div>

      <div className={styles.grid}>
        {artists.map((artist) => {
          const visual = visualForArtist(artist);

          return (
            <article className={styles.card} data-artist-card key={artist.id}>
              <div className={styles.imageFrame}>
                <Image
                  src={visual.image.src}
                  alt={visual.image.alt}
                  fill
                  sizes="(max-width: 700px) 92vw, (max-width: 1050px) 46vw, 30vw"
                />
                <span className={styles.imageLabel}>{visual.label}</span>
              </div>

              <div className={styles.cardContent}>
                <p className={styles.cardEyebrow}>Discipline</p>
                <h3>{artist.role}</h3>
                <p className={styles.specialties}>{artist.specialties}</p>
                <p className={styles.mediaNote}>{visual.note}</p>
                <WhatsAppInquiry
                  className="role-inquiry"
                  variant="text"
                  label="Ask about this discipline"
                  context={artist.role}
                  message={whatsappMessages.lookbook}
                  hideWhenUnconfigured
                  fallbackHref="/contact"
                  fallbackLabel="Contact the salon"
                />
              </div>
            </article>
          );
        })}
      </div>

      <p className={styles.disclosure}>
        Artist identities and credentials are pending confirmation. No role illustration is intended to
        represent an individual Velvet Salon and Spa team member.
      </p>
    </section>
  );
}
