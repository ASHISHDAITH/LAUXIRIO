"use client";

import type { ImgHTMLAttributes } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import type { Service, ServiceFilter } from "@/config/content";

type ServiceCard = Omit<Service, "image"> & {
  imageProps: ImgHTMLAttributes<HTMLImageElement>;
};

type ServiceExplorerClientProps = {
  variant: "home" | "page";
  services: ServiceCard[];
  filters: readonly ServiceFilter[];
};

export default function ServiceExplorerClient({
  variant,
  services,
  filters,
}: ServiceExplorerClientProps) {
  const [filter, setFilter] = useState<ServiceFilter>("All");
  const visibleServices =
    filter === "All"
      ? services
      : services.filter((service) =>
          service.filters.some((category) => category === filter),
        );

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
        {filters.map((category) => {
          const count =
            category === "All"
              ? services.length
              : services.filter((service) =>
                  service.filters.some((item) => item === category),
                ).length;
          return (
            <button
              key={category}
              type="button"
              className={filter === category ? "active" : ""}
              aria-pressed={filter === category}
              aria-label={`${category} (${count} ${count === 1 ? "service" : "services"})`}
              onClick={() => setFilter(category)}
            >
              {category}
              <span>{String(count).padStart(2, "0")}</span>
            </button>
          );
        })}
      </div>
      <div className="service-menu-status" aria-live="polite">
        <span>
          {filter === "All"
            ? `Showing all ${services.length} services`
            : `Showing ${visibleServices.length} of ${services.length} services in ${filter}`}
        </span>
        {filter !== "All" && (
          <button
            type="button"
            className="service-filter-reset"
            onClick={() => setFilter("All")}
          >
            Show all services
          </button>
        )}
      </div>
      <div className="service-list" aria-live="polite">
        {visibleServices.map((service) => (
          <article className="service-row" key={service.id}>
            <span className="service-number">{service.number}</span>
            <div className="service-image">
              <img
                {...service.imageProps}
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
              href="/contact"
              aria-label={`Enquire about ${service.title}`}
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
