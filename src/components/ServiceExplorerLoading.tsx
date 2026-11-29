"use client";

import { serviceFilters, services } from "@/config/content";

export default function ServiceExplorerLoading() {
  return (
    <section
      className="services section service-explorer-page service-explorer-loading"
      id="service-menu"
      aria-labelledby="service-heading"
      aria-busy="true"
    >
      <p className="sr-only" role="status">Loading service menu</p>
      <div className="section-heading">
        <div>
          <p className="eyebrow">Service menu</p>
          <h2 id="service-heading">Precision, <em>made personal.</em></h2>
        </div>
        <p>Service scope, timing and pricing are confirmed with the salon before booking.</p>
      </div>
      <div className="service-tabs" role="group" aria-label="Service categories">
        {serviceFilters.map((category) => {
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
              className={category === "All" ? "active" : ""}
              aria-pressed={category === "All"}
              disabled
            >
              {category}
              <span>{String(count).padStart(2, "0")}</span>
            </button>
          );
        })}
      </div>
      <div className="service-list">
        {services.map((service) => (
          <article className="service-row" key={service.id}>
            <span className="service-number">{service.number}</span>
            <div className="service-image" aria-hidden="true">
              <div className="service-image-placeholder" />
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
            <span className="round-link" aria-hidden="true" />
          </article>
        ))}
      </div>
      <p className="media-disclosure">
        Service imagery is illustrative stock or placeholder photography. People shown are not Velvet Salon and Spa staff or clients and do not endorse the salon; no image is verified Velvet Salon and Spa work.
      </p>
    </section>
  );
}
