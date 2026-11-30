import { getImageProps } from "next/image";
import type { ImgHTMLAttributes } from "react";
import GalleryExplorerClient from "@/components/GalleryExplorerClient";
import { galleryFilters, media } from "@/config/media";

type GalleryCard = {
  id: (typeof media.gallery)[number]["id"];
  title: (typeof media.gallery)[number]["title"];
  label: (typeof media.gallery)[number]["label"];
  categories: readonly string[];
  orientation: (typeof media.gallery)[number]["orientation"];
  gridImageProps: ImgHTMLAttributes<HTMLImageElement>;
  lightboxImageProps: ImgHTMLAttributes<HTMLImageElement>;
};

export default function GalleryExplorer({
  variant = "home",
}: {
  variant?: "home" | "page";
}) {
  const galleryCards: GalleryCard[] = media.gallery.map((item) => {
    const width = item.image.width ?? (item.orientation === "landscape" ? 1200 : 1000);
    const height = item.image.height ?? 1250;

    return {
      id: item.id,
      title: item.title,
      label: item.label,
      categories: item.categories,
      orientation: item.orientation,
      gridImageProps: getImageProps({
        src: item.image.src,
        alt: item.image.alt,
        width,
        height,
        sizes:
          variant === "page"
            ? "(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw"
            : "(max-width: 700px) 50vw, 33vw",
        quality: 75,
      }).props,
      lightboxImageProps: getImageProps({
        src: item.image.src,
        alt: item.image.alt,
        width,
        height,
        sizes: "90vw",
        quality: 75,
      }).props,
    };
  });

  return (
    <GalleryExplorerClient
      variant={variant}
      items={galleryCards}
      filters={galleryFilters}
    />
  );
}
