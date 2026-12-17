export const business = {
  name: "Velvet Salon and Spa",
  audience: "Women",
  category: "Beauty salon",
  description:
    "A ladies’ hair and beauty salon in Seawoods, Navi Mumbai, offering haircuts, colour, hair and scalp care, and bridal or occasion styling.",
  openingHoursDisplay: "Daily, 11:30 AM–8:00 PM",
  openingHoursSpecification: {
    dayOfWeek: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ],
    opens: "11:30",
    closes: "20:00",
  },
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
  googleMapsUrl: "https://share.google/KMmaQpsQDrFtdXTSc",
} as const;
