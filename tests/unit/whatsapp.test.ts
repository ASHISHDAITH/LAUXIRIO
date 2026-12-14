import { describe, expect, it } from "vitest";
import {
  buildAppointmentEnquiry,
  buildInquiryMessage,
  formatPreferredDate,
  buildWhatsAppLink,
  normalizeWhatsAppNumber,
  whatsappMessages,
} from "@/lib/whatsapp";

/**
 * The WhatsApp click-to-chat link is the salon's primary inquiry channel, so
 * these assert the two properties that matter: a number is never invented (an
 * invalid value yields `null` rather than a broken link) and the prefilled
 * message is always URL-safe.
 */

describe("normalizeWhatsAppNumber", () => {
  it("reduces common formats to the digits-only international form", () => {
    expect(normalizeWhatsAppNumber("+91 98765 43210")).toBe("919876543210");
    expect(normalizeWhatsAppNumber("0091-98765-43210")).toBe("919876543210");
    expect(normalizeWhatsAppNumber("(91) 98765 43210")).toBe("919876543210");
  });

  it("rejects values that cannot be a valid international number", () => {
    expect(normalizeWhatsAppNumber(null)).toBeNull();
    expect(normalizeWhatsAppNumber(undefined)).toBeNull();
    expect(normalizeWhatsAppNumber("")).toBeNull();
    expect(normalizeWhatsAppNumber("12345")).toBeNull();
    expect(normalizeWhatsAppNumber("0123456789")).toBeNull();
    expect(normalizeWhatsAppNumber("12345678901234567890")).toBeNull();
  });
});

describe("buildWhatsAppLink", () => {
  it("returns null for a missing or invalid number instead of a dummy link", () => {
    expect(buildWhatsAppLink(null, "hello")).toBeNull();
    expect(buildWhatsAppLink("123", "hello")).toBeNull();
  });

  it("builds a wa.me link and URL-encodes the prefilled message", () => {
    const link = buildWhatsAppLink("+91 98765 43210", whatsappMessages.lookbook);
    expect(link).toBe(
      `https://wa.me/919876543210?text=${encodeURIComponent(whatsappMessages.lookbook)}`,
    );
    expect(link).not.toContain(" ");
  });

  it("omits the text parameter when no message is supplied", () => {
    expect(buildWhatsAppLink("919876543210")).toBe("https://wa.me/919876543210");
  });
});

describe("buildInquiryMessage", () => {
  it("combines a service name and a customer note", () => {
    expect(buildInquiryMessage("Balayage", "On Saturday if possible")).toBe(
      "Hello, I would like to enquire about Balayage. On Saturday if possible",
    );
  });

  it("falls back to the generic greeting when nothing is supplied", () => {
    expect(buildInquiryMessage(null, null)).toBe(whatsappMessages.home);
  });
});

describe("buildAppointmentEnquiry", () => {
  it("lists the chosen details and asks for availability rather than confirming a booking", () => {
    const message = buildAppointmentEnquiry({
      location: "Seawoods West, Navi Mumbai",
      service: "Colour & highlights",
      artist: "Colour artist",
      date: "2027-01-09",
      time: "Afternoon",
      note: "First visit",
    });
    expect(message).toContain("Velvet Salon and Spa");
    expect(message).toContain("Service: Colour & highlights");
    expect(message).toContain("Artist: Colour artist");
    expect(message).toContain("Afternoon");
    expect(message).toContain("First visit");
    expect(message).toMatch(/available/i);
    expect(message).not.toMatch(/confirmed|booked/i);
  });

  it("omits empty optional fields", () => {
    const message = buildAppointmentEnquiry({ service: "Haircuts & styling" });
    expect(message).toContain("Service: Haircuts & styling");
    expect(message).toContain("Preferred date: Flexible");
    expect(message).toContain("Artist: No preference");
    expect(message).not.toMatch(/Note:|Location:/);
  });
});

describe("formatPreferredDate", () => {
  it("formats ISO dates and rejects anything else", () => {
    expect(formatPreferredDate("2027-01-09")).toMatch(/2027/);
    expect(formatPreferredDate("09/01/2027")).toBeNull();
    expect(formatPreferredDate("")).toBeNull();
    expect(formatPreferredDate(null)).toBeNull();
  });
});
