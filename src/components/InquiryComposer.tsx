"use client";

import { useEffect, useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import { buildAppointmentEnquiry, buildWhatsAppLink, WHATSAPP_READY_NOTE } from "@/lib/whatsapp";
import { useInquiry } from "@/components/InquiryProvider";
import { business } from "@/config/business";

type InquiryComposerProps = {
  /** Verified, published service names offered as quick selections. */
  serviceNames: readonly string[];
  /** Artist names or roles. Empty selection means "no preference". */
  artistNames?: readonly string[];
  /** Optional preselected service (overridden by a `?service=` query). */
  defaultService?: string;
  idPrefix?: string;
};

const TIME_OPTIONS = ["Morning", "Afternoon", "Evening"] as const;
const LOCATION = "Seawoods West, Navi Mumbai";

function todayIso(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

/**
 * Visit planner: Location → Service → Artist (optional) → Preferred date/time →
 * WhatsApp. Everything is prepared in the browser and opened in the customer's
 * own WhatsApp. Nothing is stored or submitted to this website, and the copy
 * never claims an appointment is booked: the salon confirms in its reply.
 */
export default function InquiryComposer({
  serviceNames,
  artistNames = [],
  defaultService = "",
  idPrefix = "inquiry",
}: InquiryComposerProps) {
  const { whatsappNumber, businessName } = useInquiry();
  const [service, setService] = useState(defaultService);
  const [artist, setArtist] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");
  const [minDate, setMinDate] = useState<string | undefined>(undefined);

  useEffect(() => {
    // Client-only values: today's date and any preselection carried in the URL
    // from a service or artist card (e.g. /contact?service=Colour#plan).
    const params = new URLSearchParams(window.location.search);
    const requestedService = params.get("service");
    const requestedArtist = params.get("artist");
    /* eslint-disable react-hooks/set-state-in-effect -- one-time sync from browser-only state after hydration */
    setMinDate(todayIso());
    if (requestedService && serviceNames.includes(requestedService)) setService(requestedService);
    if (requestedArtist && artistNames.includes(requestedArtist)) setArtist(requestedArtist);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [serviceNames, artistNames]);

  const message = useMemo(
    () => buildAppointmentEnquiry({ location: LOCATION, service, artist, date, time, note }, businessName),
    [service, artist, date, time, note, businessName],
  );
  const href = buildWhatsAppLink(whatsappNumber, message);

  const id = (name: string) => `${idPrefix}-${name}`;

  return (
    <form
      className={href ? "inquiry-composer" : "inquiry-composer is-unconfigured"}
      aria-labelledby={id("title")}
      onSubmit={(event) => {
        // No server action: submitting only opens the prepared WhatsApp chat.
        event.preventDefault();
        if (href) window.open(href, "_blank", "noopener,noreferrer");
      }}
    >
      <p className="eyebrow">Plan your visit</p>
      <h3 id={id("title")}>Request an appointment</h3>
      <p className="inquiry-composer-copy">
        Five quick choices, then your request opens in WhatsApp. {WHATSAPP_READY_NOTE}
      </p>
      <ol className="planner-steps">
        <li className="planner-step">
          <span className="planner-step-label" id={id("location-label")}>Location</span>
          <p className="planner-location" aria-labelledby={id("location-label")}>
            <MapPin size={16} aria-hidden="true" />
            <span>{business.name}, {LOCATION}</span>
          </p>
        </li>
        <li className="planner-step">
          <label htmlFor={id("service")} className="planner-step-label">Service</label>
          <select id={id("service")} value={service} onChange={(event) => setService(event.target.value)}>
            <option value="">Not sure yet, I would like advice</option>
            {serviceNames.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </li>
        {artistNames.length > 0 && (
          <li className="planner-step">
            <label htmlFor={id("artist")} className="planner-step-label">Artist <em>optional</em></label>
            <select id={id("artist")} value={artist} onChange={(event) => setArtist(event.target.value)}>
              <option value="">No preference</option>
              {artistNames.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </li>
        )}
        <li className="planner-step planner-step-when">
          <span className="planner-step-label" id={id("when-label")}>Preferred date &amp; time <em>optional</em></span>
          <div className="planner-when" role="group" aria-labelledby={id("when-label")}>
            <label htmlFor={id("date")} className="sr-only">Preferred date</label>
            <input
              id={id("date")}
              type="date"
              min={minDate}
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
            <label htmlFor={id("time")} className="sr-only">Preferred time of day</label>
            <select id={id("time")} value={time} onChange={(event) => setTime(event.target.value)}>
              <option value="">Any time</option>
              {TIME_OPTIONS.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
        </li>
        <li className="planner-step">
          <label htmlFor={id("note")} className="planner-step-label">Note <em>optional</em></label>
          <textarea
            id={id("note")}
            rows={2}
            maxLength={500}
            value={note}
            aria-describedby={id("note-help")}
            placeholder="Hair length, a look you like, anything we should know"
            onChange={(event) => setNote(event.target.value)}
          />
          <small id={id("note-help")} className="inquiry-hint">
            Nothing is sent to this website. Please do not include medical or payment details.
          </small>
        </li>
      </ol>
      {href ? (
        <a
          className="primary-button inquiry-submit"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Send request on WhatsApp. Opens WhatsApp in a new tab with your request ready to review"
        >
          Send request on WhatsApp
        </a>
      ) : (
        <p className="inquiry-unconfigured" role="note">
          WhatsApp requests open here once {businessName} publishes its verified WhatsApp number.
          Until then, please visit the salon at the address on this page.
        </p>
      )}
      <details className="inquiry-preview">
        <summary>Preview your message</summary>
        <p aria-live="polite">{message}</p>
      </details>
    </form>
  );
}
