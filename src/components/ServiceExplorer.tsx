"use client";

/* eslint-disable @next/next/no-img-element -- getImageProps preserves Next.js responsive optimization without hydrating the Image component. */
import { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { serviceFilters, services } from "@/config/content";
import type { ServiceFilter } from "@/config/content";

type ExplorerVariant = "home" | "page";

export default function ServiceExplorer({ variant = "home" }: { variant?: ExplorerVariant }) {
  const [filter, setFilter] = useState<ServiceFilter>("All");
  const visibleServices =
    filter === "All"
      ? services
      : services.filter((service) => service.filters.some((category) => category === filter));

  return (
    <section
      className={`services section ${variant === "page" ? "service-explorer-page" : ""}`}
      id={variant === "home" ? "services" : "service-menu"}
      aria-labelledby="service-heading"
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">{variant === "home" ? "The menu" : "Service menu"}</p>
          <h2 id="service-heading">
            {variant === "home" ? (
              <>Signature <em>services</em></>
            ) : (
              <>Precision, <em>made personal.</em></>
            )}
          </h2>
        </div>
        {variant === "home" ? (
          <div className="service-heading-aside">
            <p>Created for individuality, delivered with care.</p>
            <Link href="/services" className="text-link dark-link">
              Explore the menu <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <p>Service scope, timing and pricing are confirmed with the salon before booking.</p>
        )}
      </div>
      <div className="service-tabs" role="group" aria-label="Filter services">
        {serviceFilters.map((category) => {
          const count =
            category === "All"
              ? services.length
              : services.filter((service) => service.filters.some((item) => item === category)).length;
          return (
            <button
              key={category}
              type="button"
              className={filter === category ? "active" : ""}
              aria-pressed={filter === category}
              onClick={() => setFilter(category)}
            >
              {category}
              <span>{String(count).padStart(2, "0")}</span>
            </button>
          );
        })}
      </div>
      <div className="service-list" aria-live="polite">
        {visibleServices.map((service) => (
          <article className="service-row" key={service.id}>
            <span className="service-number">{service.number}</span>
            <div className="service-image">
              <img
                {...getImageProps({
                  src: service.image.src,
                  alt: service.image.alt,
                  width: service.image.width ?? 1200,
                  height: service.image.height ?? 900,
                  sizes: "(max-width: 700px) 85vw, (max-width: 1100px) 28vw, 210px",
                  quality: 75,
                }).props}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="service-detail">
              <p className="service-category">{service.category}</p>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </div>
            <div className="service-meta">
              <span>By consultation</span>
              <small>Timing and price confirmed before booking</small>
            </div>
            <Link
              className="round-link"
              href="/booking"
              aria-label={`Request an appointment for ${service.title}`}
            >
              <ArrowRight aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
      <p className="media-disclosure">
        Service imagery is illustrative stock or placeholder photography. People shown are not Velvet Salon and Spa staff or clients and do not endorse the salon; no image is verified Velvet Salon and Spa work.
      </p>
    </section>
  );
}
