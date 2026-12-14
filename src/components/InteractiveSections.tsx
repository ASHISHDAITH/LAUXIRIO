"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import WhatsAppInquiry from "@/components/WhatsAppInquiry";
import { galleryFilters } from "@/config/media";
import { serviceFilters, type ServiceFilter, type SiteGalleryItem, type SiteService } from "@/config/content";
import { whatsappMessages } from "@/lib/whatsapp";

type ExplorerVariant = "home" | "page";

function MenuFact({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export function ServiceExplorer({
  services,
}: {
  services: readonly SiteService[];
}) {
  const [filter, setFilter] = useState<ServiceFilter>("All");
  const visibleServices =
    filter === "All"
      ? services
      : services.filter((service) => service.filters.some((category) => category === filter));

  return (
    <section className="services section service-explorer-page" id="service-menu" aria-labelledby="service-heading">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Service menu</p>
          <h2 id="service-heading">Find the right <em>service.</em></h2>
        </div>
        <p>
          Starting prices and durations appear here once the salon confirms them. Until then, they are
          confirmed when you enquire.
        </p>
      </div>
      <div className="service-tabs" role="group" aria-label="Filter services">
        {serviceFilters.map((category) => {
          const count =
            category === "All"
              ? services.length
              : services.filter((service) => service.filters.some((item) => item === category)).length;
          if (count === 0) return null;
          return (
            <button
              key={category}
              type="button"
              className={filter === category ? "active" : ""}
              aria-pressed={filter === category}
              onClick={() => setFilter(category)}
            >
              {category}
              <span>{count}</span>
            </button>
          );
        })}
      </div>
      <div className="menu-list" aria-live="polite">
        {visibleServices.map((service) => (
          <article className="menu-item" id={service.id} key={service.id} aria-labelledby={`${service.id}-title`}>
            <div className="menu-item-image">
              <Image src={service.image.src} alt={service.image.alt} fill sizes="(max-width: 700px) 92vw, (max-width: 1100px) 40vw, 320px" />
              <span className="image-disclosure">Illustration</span>
            </div>
            <div className="menu-item-body">
              <p className="service-category">{service.number} · {service.category}</p>
              <h3 id={`${service.id}-title`}>{service.title}</h3>
              <p className="menu-item-description">{service.description}</p>
              {service.askAbout && service.askAbout.length > 0 && (
                <ul className="menu-ask-about" aria-label={`Ask about, for ${service.title}`}>
                  {service.askAbout.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              <dl className="menu-facts">
                <MenuFact label="Suited to" value={service.suitedFor} />
                <MenuFact label="Before you start" value={service.consultation} />
                <MenuFact label="Starting price" value={service.price ?? "Confirmed on enquiry"} />
                <MenuFact label="Duration" value={service.duration ?? "Confirmed on enquiry"} />
              </dl>
              <div className="menu-actions">
                <Link
                  className="primary-button"
                  href={`/contact?service=${encodeURIComponent(service.title)}#plan`}
                  aria-label={`Plan this service: ${service.title}`}
                >
                  Plan this service <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <WhatsAppInquiry
                  className="text-link dark-link"
                  variant="text"
                  label="Ask on WhatsApp"
                  context={service.title}
                  message={whatsappMessages.service(service.title)}
                  hideWhenUnconfigured
                />
                {service.lookbookFilter && (
                  <Link
                    className="text-link dark-link"
                    href={`/gallery?filter=${encodeURIComponent(service.lookbookFilter)}#lookbook`}
                  >
                    Related looks <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className="media-disclosure">
        Service images are illustrations created for Velvet Salon and Spa. They are not photographs of the salon, its team or its clients.
      </p>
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
  const availableFilters = galleryFilters.filter(
    (category) => category === "All" || galleryItems.some((item) => item.categories.includes(category)),
  );

  useEffect(() => {
    if (variant !== "page") return;
    const requested = new URLSearchParams(window.location.search).get("filter");
    const match = galleryFilters.find((category) => category === requested);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL after hydration
    if (match) setFilter(match);
  }, [variant]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const allItems = galleryItems;
  const filteredItems =
    filter === "All"
      ? allItems
      : allItems.filter((item) => item.categories.some((category) => category === filter));
  const visibleItems =
    variant === "home" ? filteredItems.slice(0, 8) : filteredItems;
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
        className={`gallery section ${variant === "page" ? "gallery-explorer-page" : "is-dark"}`}
        id={variant === "home" ? "gallery" : "lookbook"}
        aria-labelledby="gallery-heading"
      >
        <div className="section-heading gallery-heading">
          <div>
            <p className="eyebrow">{variant === "home" ? "Lookbook" : "Browse by service"}</p>
            <h2 id="gallery-heading">
              {variant === "home" ? <>Looks to <em>bring along.</em></> : <>Find a look, <em>then ask.</em></>}
            </h2>
          </div>
          <div className="filters" role="group" aria-label="Filter lookbook by category">
            {availableFilters.map((category) => (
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
          These are illustrated style references, not photographs of client work. Real Velvet results will be added with client consent.
        </p>
        <WhatsAppInquiry
          className="gallery-inquiry"
          variant="text"
          label="Discuss your look"
          message={whatsappMessages.lookbook}
          hideWhenUnconfigured
        />
        <Link className="gallery-plan text-link dark-link" href="/contact#plan">
          Bring a look to your consultation <ArrowRight size={14} aria-hidden="true" />
        </Link>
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
            >
              <Image
                src={item.image.src}
                alt=""
                fill
                sizes={
                  variant === "page"
                    ? "(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw"
                    : "(max-width: 700px) 50vw, 33vw"
                }
              />
              <span className="gallery-item-caption">
                <strong>{item.title}</strong>
                <small>{item.label} · Illustration</small>
                <span className="sr-only">, open larger view</span>
              </span>
            </button>
          ))}
        </div>
        {variant === "home" && (
          <Link className="gallery-see-all text-link dark-link" href="/gallery">
            Explore the full lookbook <ArrowRight size={14} aria-hidden="true" />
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
              {selectedItem.title} · {selectedIndex + 1} / {visibleItems.length} · Illustration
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
