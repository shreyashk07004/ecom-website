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

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export function whatsappLink(text: string, phone: string = BRAND.phoneRaw): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
