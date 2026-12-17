"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import WhatsAppInquiry from "@/components/WhatsAppInquiry";
import { galleryFilters, media, type MediaImage } from "@/config/media";
import { serviceFilters, type ServiceFilter, type SiteGalleryItem, type SiteService } from "@/config/content";
import { whatsappMessages } from "@/lib/whatsapp";

type ExplorerVariant = "home" | "page";

function serviceImageFor(service: SiteService): MediaImage {
  // Published salon-managed images take priority over editorial placeholder imagery.
  if (service.image.id.startsWith("supabase-service-") && !/\\.svg(?:$|[?#])/i.test(service.image.src)) return service.image;

  const key = [service.id, service.title, service.category].join(" ").toLowerCase();
  if (/signature.?cut|hair.?cut|cutting/.test(key)) return media.homepageServices[0];
  if (/colour|color|balayage|highlight/.test(key)) return media.homepageServices[1];
  if (/scalp|treatment|texture|hair.?care/.test(key)) return media.homepageServices[2];
  if (/groom|barber|beard/.test(key)) return media.homepageServices[3];

  // Never render uploaded SVG artwork in the photographic catalogue.
  if (/\\.svg(?:$|[?#])/i.test(service.image.src)) return media.homepageServices[0];
  return service.image;
}

export function ServiceExplorer({
  variant = "home",
  services,
}: {
  variant?: ExplorerVariant;
  services: readonly SiteService[];
}) {
  const [filter, setFilter] = useState<ServiceFilter>("All");
  const visibleServices =
    filter === "All"
      ? services
      : services.filter((service) => service.filters.some((category) => category === filter));
  const serviceVisuals = visibleServices.map((service) => ({
    service,
    image: serviceImageFor(service),
  }));
  const hasIllustrativeStock = services.some(
    (service) => serviceImageFor(service).status === "licensed-review-pending",
  );
  const hasOriginalArtwork = services.some(
    (service) => serviceImageFor(service).src.startsWith("/media/original/"),
  );

  return (
    <section
      className={"services section is-dark " + (variant === "page" ? "service-explorer-page" : "")}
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
              <>Choose by <em>result.</em></>
            )}
          </h2>
        </div>
        {variant === "home" ? (
          <div className="service-heading-aside">
            <p>Created for individuality, delivered with care.</p>
            <Link href="/services" className="text-link dark-link">
              Explore the menu <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <p>Choose the work you have in mind. The salon confirms suitability and practical details with you.</p>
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
              aria-label={`${category} (${count} ${count === 1 ? "service" : "services"})`}
              aria-controls={variant === "page" ? "service-results" : undefined}
              onClick={() => setFilter(category)}
            >
              {category}
              <span>{String(count).padStart(2, "0")}</span>
            </button>
          );
        })}
      </div>

      <div className="service-filter-summary">
        <p className="service-result-count" role="status" aria-atomic="true">
          {visibleServices.length === services.length
            ? `Showing all ${services.length} services`
            : `Showing ${visibleServices.length} of ${services.length} services`}
        </p>
        {filter !== "All" && (
          <button
            className="service-filter-reset"
            type="button"
            onClick={() => setFilter("All")}
          >
            Show all services <ArrowRight size={13} aria-hidden="true" />
          </button>
        )}
        <p className="service-consultation-note">
          Service scope, timing and price are confirmed before your visit.
        </p>
      </div>

      <div
        className={"service-list " + (variant === "page" ? "service-card-grid" : "")}
        id={variant === "page" ? "service-results" : undefined}
      >
        {serviceVisuals.length > 0 ? serviceVisuals.map(({ service, image }, index) => (
          <article
            className={
              "service-row " +
              (variant === "page" ? "service-menu-card " : "") +
              (variant === "page" && index === 0 ? "is-featured" : "")
            }
            key={service.id}
          >
            <div className="service-image">
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes={variant === "page"
                  ? "(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 33vw"
                  : "(max-width: 700px) 85vw, (max-width: 1100px) 28vw, 210px"}
              />
              {image.status === "licensed-review-pending" && (
                <span className="service-image-label">Illustrative stock</span>
              )}
              {image.src.startsWith("/media/original/") && (
                <span className="service-image-label">Illustrative photography</span>
              )}
            </div>

            <div className="service-card-content">
              <div className="service-card-top">
                <p className="service-category">{service.category}</p>
                <span className="service-number">{service.number}</span>
              </div>

              <div className="service-detail">
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>

              <div className="service-card-footer">
                <div className="service-meta">
                  <span>Consultation first</span>
                  <small>Scope, timing and pricing confirmed with the salon</small>
                </div>
                <WhatsAppInquiry
                  className="service-inquiry"
                  variant="text"
                  label="Ask about this service"
                  context={service.title}
                  message={whatsappMessages.service(service.title)}
                  hideWhenUnconfigured
                  fallbackHref="/contact"
                  fallbackLabel="Contact the salon"
                />
              </div>
            </div>
          </article>
        )) : (
          <div className="service-empty-state">
            <p className="eyebrow">No matching services</p>
            <h3>Try another category.</h3>
            <p>Choose “All” to return to the complete service menu.</p>
            <button type="button" onClick={() => setFilter("All")}>
              Show all services <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {(hasIllustrativeStock || hasOriginalArtwork) && (
        <p className="media-disclosure service-media-disclosure">
          {hasIllustrativeStock && "Some photographs are illustrative Pexels stock and do not show Velvet staff, clients or completed work. "}
          {hasOriginalArtwork && "Illustrative photography is used where a suitable service photograph is not available. "}
          Service descriptions are informational; the salon confirms the appropriate service, scope, timing and price before your visit.
        </p>
      )}
    </section>
  );
}
export function GalleryExplorer({
  variant = "home",
  items: galleryItems,
}: {
  variant?: ExplorerVariant;
  items: readonly SiteGalleryItem[];
}) {
  const [filter, setFilter] = useState<(typeof galleryFilters)[number]>("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const allItems = galleryItems.map((item, index) => ({
    ...item,
    image: /\\.svg(?:$|[?#])/i.test(item.image.src)
      ? media.gallery[index % media.gallery.length].image
      : item.image,
  }));
  const filteredItems =
    filter === "All"
      ? allItems
      : allItems.filter((item) => item.categories.some((category) => category === filter));
  const visibleItems =
    variant === "home" ? filteredItems.slice(0, 6) : filteredItems;
  const selectedIndex = visibleItems.findIndex((item) => item.id === selectedId);
  const selectedItem = selectedIndex >= 0 ? visibleItems[selectedIndex] : null;

  useEffect(() => {
    if (!selectedItem) {
      triggerButtonRef.current?.focus();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedId, selectedItem]);

  function closeLightbox() {
    setSelectedId(null);
  }

  function moveLightbox(direction: -1 | 1) {
    if (selectedIndex < 0 || visibleItems.length < 2) return;
    const nextIndex =
      (selectedIndex + direction + visibleItems.length) % visibleItems.length;
    setSelectedId(visibleItems[nextIndex].id);
  }

  function handleLightboxKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      moveLightbox(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveLightbox(-1);
    } else if (event.key === "Tab") {
      const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)");
      const firstButton = buttons.item(0);
      const lastButton = buttons.item(buttons.length - 1);
      if (event.shiftKey && document.activeElement === firstButton) {
        event.preventDefault();
        lastButton?.focus();
      } else if (!event.shiftKey && document.activeElement === lastButton) {
        event.preventDefault();
        firstButton?.focus();
      }
    }
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 48) moveLightbox(delta < 0 ? 1 : -1);
    touchStartX.current = null;
  }

  return (
    <>
      <section
        className={`gallery section is-dark ${variant === "page" ? "gallery-explorer-page" : ""}`}
        id={variant === "home" ? "gallery" : "lookbook"}
        aria-labelledby="gallery-heading"
      >
        <div className="section-heading gallery-heading">
          <div>
            <p className="eyebrow">{variant === "home" ? "Editorial inspiration" : "Explore by category"}</p>
            <h2 id="gallery-heading">
              {variant === "home" ? <>The <em>lookbook</em></> : <>Shape. Colour. <em>Character.</em></>}
            </h2>
          </div>
          <div className="filters" role="group" aria-label="Filter lookbook by category">
            {galleryFilters.map((category) => (
              <button
                key={category}
                type="button"
                className={filter === category ? "active" : ""}
                aria-pressed={filter === category}
                onClick={() => setFilter(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
        <p className="media-disclosure">
          Gallery imagery is illustrative stock photography and editorial references. It is not verified Velvet Salon and Spa client work, staff photography or endorsement.
        </p>
        <WhatsAppInquiry
          className="gallery-inquiry"
          variant="text"
          label="Discuss your look"
          message={whatsappMessages.lookbook}
          hideWhenUnconfigured
          fallbackHref="/contact"
          fallbackLabel="Contact the salon"
        />
        <div className="gallery-grid" aria-live="polite">
          {visibleItems.map((item) => (
            <button
              className={`gallery-item ${item.orientation}`}
              key={item.id}
              type="button"
              onClick={(event) => {
                triggerButtonRef.current = event.currentTarget;
                setSelectedId(item.id);
              }}
              aria-label={`Open ${item.label} · Editorial reference — ${item.title}, illustrative image`}
            >
              <Image
                src={item.image.src}
                alt={item.image.alt}
                fill
                sizes={
                  variant === "page"
                    ? "(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw"
                    : "(max-width: 700px) 50vw, 33vw"
                }
              />
              <span>{item.label} · Editorial reference</span>
            </button>
          ))}
        </div>
        {variant === "home" && (
          <Link className="gallery-see-all text-link dark-link" href="/gallery">
            Explore the full lookbook <ArrowRight size={14} />
          </Link>
        )}
      </section>
      {selectedItem && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedItem.title}, image ${selectedIndex + 1} of ${visibleItems.length}`}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeLightbox();
          }}
          onKeyDown={handleLightboxKeyDown}
        >
          <button
            ref={closeButtonRef}
            className="lightbox-close"
            type="button"
            onClick={closeLightbox}
            aria-label="Close lookbook image"
          >
            <X aria-hidden="true" />
          </button>
          <button
            className="lightbox-nav lightbox-previous"
            type="button"
            onClick={() => moveLightbox(-1)}
            aria-label="Previous image"
            disabled={visibleItems.length < 2}
          >
            <ArrowLeft aria-hidden="true" />
          </button>
          <div
            className="lightbox-image"
            onTouchStart={(event) => {
              touchStartX.current = event.changedTouches[0].clientX;
            }}
            onTouchEnd={handleTouchEnd}
          >
            <Image
              src={selectedItem.image.src}
              alt={selectedItem.image.alt}
              fill
              sizes="90vw"
            />
            <p className="lightbox-caption">
              {selectedItem.title} · {selectedIndex + 1} / {visibleItems.length} · Illustrative photography
            </p>
          </div>
          <button
            className="lightbox-nav lightbox-next"
            type="button"
            onClick={() => moveLightbox(1)}
            aria-label="Next image"
            disabled={visibleItems.length < 2}
          >
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
