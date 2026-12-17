/* eslint-disable @next/next/no-img-element -- getImageProps supplies Next.js optimized srcSet and sizing without the Image client runtime. */
import { getImageProps } from "next/image";
import type { ReactNode } from "react";
import type { MediaImage } from "@/config/media";
import FinalParticles from "@/components/FinalParticles";

type InnerHeroProps = {
  eyebrow: string;
  image: MediaImage;
  children: ReactNode;
  className?: string;
  description?: string;
  disclosure?: string;
  actions?: ReactNode;
};

export default function InnerHero({
  eyebrow,
  image,
  children,
  className = "",
  description,
  disclosure = "Illustrative editorial photography · not verified client work or actual premises photography",
  actions,
}: InnerHeroProps) {
  const { props: imageProps } = getImageProps({
    src: image.src,
    alt: "",
    width: image.width ?? 1600,
    height: image.height ?? 1100,
    sizes: "100vw",
    quality: 75,
  });

  return (
    <section className={`inner-hero ${className}`}>
      <link
        rel="preload"
        as="image"
        href={imageProps.src}
        imageSrcSet={imageProps.srcSet}
        imageSizes={imageProps.sizes}
        fetchPriority="high"
      />
      <img
        {...imageProps}
        className="inner-hero-image"
        loading="eager"
        decoding="async"
        fetchPriority="high"
      />
      <FinalParticles />
      <div className="inner-hero-copy">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{children}</h1>
        {description && <p className="inner-hero-description">{description}</p>}
        {actions && <div className="inner-hero-actions">{actions}</div>}
      </div>
      <p className="inner-hero-disclosure">{disclosure}</p>
    </section>
  );
}
