export interface PresetService {
  name: string;
  defaultPrice: number;
  unit: string;
}

export interface SiteTheme {
  accent: string;
  ink: string;
  paper: string;
  canvas: string;
}

export interface SiteConfig {
  businessName: string;
  tagline: string;
  address: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  gstNumber: string;
  upiId: string;
  currencySymbol: string;
  defaultDocPrefix: string;
  defaultGstPercent: 0 | 5 | 12 | 18;
  theme: SiteTheme;
  presetServices: PresetService[];
  terms: string[];
  creditText: string;
}

export const SITE_CONFIG: SiteConfig = {
  businessName: "OrthoMax Dental Clinic",
  tagline: "Orthodontics, Implants & Cosmetic Dentistry",
  address:
    "2nd Floor, S-27 & 28, Plot No. 2, Manish Global Mall, Opp. Mount Carmel School, Sector 22, Dwarka, New Delhi – 110077",
  phone: "+91 70427 60039",
  whatsappNumber: "917042760039",
  email: "info@orthomaxdental.in",
  gstNumber: "07XXXXX0000X1Z5", // Optional: leave blank to hide
  upiId: "orthomax@upi",
  currencySymbol: "₹",
  defaultDocPrefix: "OM-",
  defaultGstPercent: 0, // Toggleable in UI (0%, 5%, 12%, 18%)
  theme: {
    accent: "#B8924A",
    ink: "#151618",
    paper: "#FFFDF9",
    canvas: "#F3F1EC",
  },
  presetServices: [
    { name: "Clear Aligners (Standard Case)", defaultPrice: 65000, unit: "Case" },
    { name: "Dental Implant (Nobel Biocare)", defaultPrice: 38000, unit: "Tooth" },
    { name: "Painless Wisdom Tooth Extraction", defaultPrice: 5500, unit: "Tooth" },
    { name: "Root Canal Treatment (Single Sitting)", defaultPrice: 6500, unit: "Tooth" },
    { name: "Zirconia Crown / Veneer", defaultPrice: 12000, unit: "Unit" },
    { name: "Consultation & Digital Scan", defaultPrice: 1000, unit: "Visit" },
  ],
  terms: [
    "Estimate valid for 15 days from the date of issue.",
    "Final amount may vary based on clinical findings or additional procedures.",
    "Payments accepted via UPI, Card, or Cash at the clinic desk.",
  ],
  creditText: "Built by Shrivvardhan",
};
