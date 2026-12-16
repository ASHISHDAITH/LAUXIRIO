export const business = {
  name: "Velvet Salon and Spa",
  // Keep aligned with GitHub Repository Settings → General → Website.
  // NEXT_PUBLIC_SITE_URL overrides this default when a verified custom domain is configured.
  websiteOrigin: "https://velvet-salon-spa.noa660219.workers.dev",
  address: {
    formatted:
      "Shop No. 4, Krishna Changa Naik Marg, Seawoods West, Sector 44A, Seawoods, Navi Mumbai, Maharashtra 400706, India",
    streetAddress:
      "Shop No. 4, Krishna Changa Naik Marg, Seawoods West, Sector 44A",
    addressLocality: "Seawoods, Navi Mumbai",
    addressRegion: "Maharashtra",
    postalCode: "400706",
    addressCountry: "IN",
  },
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Velvet%20Salon%20and%20Spa%2C%20Shop%20No.%204%2C%20Krishna%20Changa%20Naik%20Marg%2C%20Seawoods%20West%2C%20Sector%2044A%2C%20Seawoods%2C%20Navi%20Mumbai%2C%20Maharashtra%20400706%2C%20India",
} as const;
