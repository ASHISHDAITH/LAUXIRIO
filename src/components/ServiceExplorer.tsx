import { getImageProps } from "next/image";
import type { ImgHTMLAttributes } from "react";
import ServiceExplorerClient from "@/components/ServiceExplorerClient";
import { serviceFilters, services } from "@/config/content";

type ServiceCard = (Omit<(typeof services)[number], "image"> & {
  imageProps: ImgHTMLAttributes<HTMLImageElement>;
});

export default function ServiceExplorer({
  variant = "home",
}: {
  variant?: "home" | "page";
}) {
  const serviceCards: ServiceCard[] = services.map(({ image, ...service }) => ({
    ...service,
    imageProps: getImageProps({
      src: image.src,
      alt: image.alt,
      width: image.width ?? 1200,
      height: image.height ?? 900,
      sizes: "(max-width: 700px) 85vw, (max-width: 1100px) 28vw, 210px",
      quality: 75,
    }).props,
  }));

  return (
    <ServiceExplorerClient
      variant={variant}
      services={serviceCards}
      filters={serviceFilters}
    />
  );
}
