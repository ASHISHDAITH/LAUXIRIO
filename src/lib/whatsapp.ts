/**
 * WhatsApp click-to-chat helpers (Phase 25).
 *
 * The salon's primary inquiry channel is a direct, customer-initiated
 * `https://wa.me/<number>?text=<encoded-message>` link. There is deliberately
 * no WhatsApp Business Cloud API, webhook or messaging provider here: the
 * customer reviews a prefilled message and sends it from their own WhatsApp.
 *
 * The number is never invented or guessed. It is normalised strictly (digits
 * only, valid international length) and an invalid or missing number yields
 * `null` so callers can render an honest "unconfigured" state instead of a
 * broken link.
 */

/** E.164 allows at most 15 digits; a real chat link needs at least a country code + subscriber. */
const MIN_DIGITS = 8;
const MAX_DIGITS = 15;

/**
 * Reduces any configured representation (`+91 98765 43210`, `0091-98765-43210`,
 * `(91) 98765 43210`) to the digits-only international form `wa.me` requires.
 * Returns `null` when the value cannot be a valid international number.
 */
export function normalizeWhatsAppNumber(input: string | null | undefined): string | null {
  if (!input) return null;
  const digits = input.replace(/\D/g, "").replace(/^00+/, "");
  if (digits.length < MIN_DIGITS || digits.length > MAX_DIGITS) return null;
  if (digits.startsWith("0")) return null;
  return digits;
}

export function isValidWhatsAppNumber(input: string | null | undefined): boolean {
  return normalizeWhatsAppNumber(input) !== null;
}

/**
 * Builds the official click-to-chat link. Returns `null` for an invalid number
 * so no dummy destination is ever emitted.
 */
export function buildWhatsAppLink(
  number: string | null | undefined,
  message?: string | null,
): string | null {
  const normalized = normalizeWhatsAppNumber(number);
  if (!normalized) return null;
  const text = message?.trim();
  return text
    ? `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${normalized}`;
}

/**
 * Prefilled messages. Kept short and natural, contain no private information
 * and no tracking identifiers.
 */
export const whatsappMessages = {
  home: "Hello, I would like to enquire about your salon services.",
  service: (serviceName: string) => `Hello, I would like to know more about ${serviceName}.`,
  lookbook: "Hello, I would like to discuss a look I have in mind.",
  studio: "Hello, I would like to ask about visiting the studio.",
  contact: "Hello, I would like to contact the studio.",
} as const;

/**
 * Composes the message produced by the inquiry composer from an optional
 * verified service name and an optional short customer note.
 */
export function buildInquiryMessage(serviceName?: string | null, note?: string | null): string {
  const trimmedNote = note?.trim();
  const trimmedService = serviceName?.trim();
  if (trimmedService && trimmedNote) {
    return `Hello, I would like to enquire about ${trimmedService}. ${trimmedNote}`;
  }
  if (trimmedService) return whatsappMessages.service(trimmedService);
  if (trimmedNote) return `Hello, I would like to enquire about your salon services. ${trimmedNote}`;
  return whatsappMessages.home;
}

/** Customer-facing note shown next to every inquiry action. */
export type AppointmentEnquiry = {
  location?: string | null;
  service?: string | null;
  artist?: string | null;
  /** ISO calendar date (YYYY-MM-DD) from a date input. */
  date?: string | null;
  time?: string | null;
  note?: string | null;
};

export function formatPreferredDate(isoDate: string | null | undefined): string | null {
  const value = isoDate?.trim();
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Builds the WhatsApp text for the Location → Service → Artist → Date/time
 * journey. It is phrased as a request: the salon confirms availability in its
 * own reply, so nothing here implies an appointment is booked.
 */
export function buildAppointmentEnquiry(
  enquiry: AppointmentEnquiry,
  businessName = "Velvet Salon and Spa",
): string {
  const lines = [`Hello ${businessName}, I would like to request an appointment.`];
  const add = (label: string, value: string | null | undefined) => {
    const text = value?.trim();
    if (text) lines.push(`${label}: ${text}`);
  };
  add("Location", enquiry.location);
  add("Service", enquiry.service || "Not sure yet, I would like advice");
  add("Artist", enquiry.artist || "No preference");
  add("Preferred date", formatPreferredDate(enquiry.date) ?? "Flexible");
  add("Preferred time", enquiry.time || "Flexible");
  add("Note", enquiry.note);
  lines.push("Please let me know what is available.");
  return lines.join("\n");
}

export const WHATSAPP_READY_NOTE =
  "WhatsApp will open with your enquiry ready to send. Review the message, then send it from your own WhatsApp.";
