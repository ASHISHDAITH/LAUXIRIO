import { business } from "@/config/business";

/**
 * Homepage Q&A shown to visitors. The JSON-LD is generated from this same
 * visible content so structured data cannot drift away from the page.
 */
export const homepageFaqItems = [
  {
    question: "Where is Velvet Salon and Spa?",
    answer: `Velvet Salon and Spa is at ${business.address.formatted}.`,
  },
  {
    question: "Is Velvet Salon and Spa a unisex salon?",
    answer:
      "Yes. The service menu is unisex and organised by the result you have in mind rather than by gender.",
  },
  {
    question: "How do I ask about a service?",
    answer:
      "Use the WhatsApp enquiry action or the Contact page to describe the service you are considering. The salon confirms scope and practical details directly.",
  },
  {
    question: "Are service prices and timings listed online?",
    answer:
      "No. Service inclusions, timing, availability and any applicable price are confirmed directly with the salon before your visit.",
  },
  {
    question: "Can I book an appointment on this website?",
    answer:
      "The website does not display live appointment availability or confirm a booking. Contact the salon directly to ask about availability.",
  },
] as const;
