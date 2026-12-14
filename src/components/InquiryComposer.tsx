"use client";

import { useMemo, useState } from "react";
import { buildInquiryMessage, buildWhatsAppLink, WHATSAPP_READY_NOTE } from "@/lib/whatsapp";
import { useInquiry } from "@/components/InquiryProvider";

type InquiryComposerProps = {
  /** Verified, published service names offered as quick selections. */
  serviceNames: readonly string[];
  /** Optional preselected service (e.g. on a service detail page). */
  defaultService?: string;
  idPrefix?: string;
};

/**
 * A minimal WhatsApp inquiry composer.
 *
 * The customer optionally picks a service and adds a short note; the resulting
 * click-to-chat link carries both. There is no phone number field (the customer
 * is already opening WhatsApp), nothing is submitted to this website, and the
 * composer never claims the message was delivered — the customer reviews and
 * sends it themselves.
 */
export default function InquiryComposer({
  serviceNames,
  defaultService = "",
  idPrefix = "inquiry",
}: InquiryComposerProps) {
  const { whatsappNumber, businessName } = useInquiry();
  const [service, setService] = useState(defaultService);
  const [note, setNote] = useState("");

  const href = useMemo(
    () => buildWhatsAppLink(whatsappNumber, buildInquiryMessage(service, note)),
    [whatsappNumber, service, note],
  );

  if (!href) {
    return (
      <div className="inquiry-composer is-unconfigured" role="note">
        <p className="eyebrow">Enquire</p>
        <h3>WhatsApp is not configured yet.</h3>
        <p>
          A verified WhatsApp number has not been published for {businessName}. Once the studio
          confirms its number, this composer will open WhatsApp with the enquiry ready to send.
        </p>
      </div>
    );
  }

  const serviceId = `${idPrefix}-service`;
  const noteId = `${idPrefix}-note`;
  const noteHelpId = `${idPrefix}-note-help`;

  return (
    <form
      className="inquiry-composer"
      onSubmit={(event) => {
        // Progressive enhancement only: the form itself has no server action and
        // sends nothing. Submitting opens the same WhatsApp link.
        event.preventDefault();
        window.open(href, "_blank", "noopener,noreferrer");
      }}
    >
      <p className="eyebrow">Enquire</p>
      <h3>Compose your enquiry.</h3>
      <p className="inquiry-composer-copy">
        Choose a service and add a short note if you like. {WHATSAPP_READY_NOTE}
      </p>
      <div className="inquiry-fields">
        <label htmlFor={serviceId}>
          <span>Service <em>optional</em></span>
          <select id={serviceId} value={service} onChange={(event) => setService(event.target.value)}>
            <option value="">General enquiry</option>
            {serviceNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor={noteId}>
          <span>Message <em>optional</em></span>
          <textarea
            id={noteId}
            rows={3}
            maxLength={500}
            value={note}
            aria-describedby={noteHelpId}
            placeholder="Anything the studio should know before replying…"
            onChange={(event) => setNote(event.target.value)}
          />
        </label>
        <small id={noteHelpId} className="inquiry-hint">
          Nothing is sent to this website. Your message is prepared locally and opened in WhatsApp.
        </small>
      </div>
      <a
        className="primary-button inquiry-submit"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Continue on WhatsApp — opens WhatsApp in a new tab with your enquiry"
      >
        Continue on WhatsApp
      </a>
      <p className="inquiry-preview" aria-live="polite">
        Preview: “{buildInquiryMessage(service, note)}”
      </p>
    </form>
  );
}
