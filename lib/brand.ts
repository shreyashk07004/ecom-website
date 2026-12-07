export const BRAND = {
  name: "Kesar & Co.",
  tagline: "Pure dry fruits, hand-ground masalas & homemade snacks, delivered across India",
  since: 1998,
  town: "Suvarnapur",
  phone: "+91 90000 00000",
  phoneRaw: "919000000000",
  email: "hello@kesarandco.example",
  address: "12 Market Road, Suvarnapur 400001",
  instagram: "https://instagram.com/",
  facebook: "https://facebook.com/",
  youtube: "https://youtube.com/",
  agency: "LocalLeap Digital",
};

// Public address used in the sitemap, Open Graph tags and share links. On Vercel production this is
// the project's production domain (Vercel keeps it up to date, including custom domains); elsewhere
// it comes from NEXT_PUBLIC_SITE_URL. A trailing slash is ignored.
const VERCEL_PROD = process.env.NEXT_PUBLIC_VERCEL_ENV === "production" ? process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL : undefined;
export const SITE_URL = (VERCEL_PROD ? `https://${VERCEL_PROD}` : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export function whatsappLink(text: string, phone: string = BRAND.phoneRaw): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
