/**
 * Centralised configuration. Read from environment, fall back to safe
 * defaults so the app boots even when a value is missing (failures will
 * surface at the call site instead of at import time).
 */
export const config = {
  appName: process.env.NEXT_PUBLIC_APP_NAME || "Old Skull Association",
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  supportEmail:
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "hello@oldskull.org",
  monthlyContribution: 50, // GHS, overrideable via settings table
  associationMotto: "United from Busua, building together",
  yearGroup: 2008,
  schoolName: "Busua D/A JSS",
  brand: {
    primary: "#1E3A5F",
    accent: "#2E7D32",
    coral: "#E27D60",
    gold: "#E4B459",
  },
  leadershipRoles: [
    { key: "chairperson", label: "Chairperson" },
    { key: "secretary", label: "Secretary" },
    { key: "treasurer", label: "Treasurer" },
    { key: "organizer", label: "Organizer" },
  ] as const,
  socialLinks: {
    whatsapp: "",
    facebook: "",
    instagram: "",
  },
} as const;
