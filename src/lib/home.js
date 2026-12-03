// Built-in home page content. Used until the backend returns its own (and for any field it leaves out).
export const HOME = {
  heroTitle: "Beauty you can trust, made in Nigeria.",
  heroText: "Skincare, haircare and personal care from the brands Nigerians have relied on since 1987.",
  heroImage: "",
  trust: [
    { icon: "map-pin", title: "Made in Nigeria", text: "Manufactured in Lagos" },
    { icon: "award", title: "Since 1987", text: "Decades of experience" },
    { icon: "sparkles", title: "Trusted brands", text: "Adaure, Karen Paris, Medi Care" },
    { icon: "phone", title: "Talk to us", text: "Mon-Sat, by call or message" },
  ],
  heritage: {
    year: "1987",
    heading: "Nigeria's cosmetics company, from lab to shelf.",
    text: "Anochemical formulates, tests and manufactures its own products, with quality control at every step.",
    stats: null, // null = show brand and product-type counts automatically; or [{ value, label }] up to 4
  },
};

// Icons staff can pick for trust items: [key, label]. Keys must match TRUST_ICONS in HomeSections.jsx.
export const TRUST_ICON_KEYS = [
  ["map-pin", "Map pin"], ["award", "Award"], ["sparkles", "Sparkles"], ["phone", "Phone"],
  ["shield-check", "Shield"], ["truck", "Delivery truck"], ["heart", "Heart"], ["star", "Star"],
];
