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
    question: "Who is Velvet Salon and Spa for?",
    answer:
      "Velvet Salon and Spa is a women's hair and beauty salon in Seawoods, Navi Mumbai. The team discusses each guest's preferred style, hair needs and suitable products during consultation.",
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
