/* eslint-disable @next/next/no-img-element -- getImageProps supplies Next.js optimized srcSet and sizing without the Image client runtime. */
import { getImageProps } from "next/image";
import type { ReactNode } from "react";
import type { MediaImage } from "@/config/media";

type InnerHeroProps = {
  eyebrow: string;
  image: MediaImage;
  children: ReactNode;
  className?: string;
  /** Short supporting line under the heading. */
  lede?: string;
  disclosure?: string;
};

export default function InnerHero({
  eyebrow,
  image,
  children,
  className = "",
  lede,
  disclosure = "Illustration · Not a photograph of the Velvet premises",
}: InnerHeroProps) {
  const { props: imageProps } = getImageProps({
    src: image.src,
    alt: "",
    width: image.width ?? 1600,
    height: image.height ?? 1100,
    sizes: "100vw",
    quality: 65,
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
        alt=""
        className="inner-hero-image"
        loading="eager"
        decoding="async"
        fetchPriority="high"
      />
      <div className="inner-hero-copy">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{children}</h1>
        {lede && <p className="inner-hero-lede">{lede}</p>}
      </div>
      <p className="inner-hero-disclosure">{disclosure}</p>
    </section>
  );
}
