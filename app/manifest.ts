import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kesar & Co. | Dry Fruits, Masalas & Snacks",
    short_name: "Kesar & Co.",
    description: "Pure dry fruits, hand-ground masalas and homemade snacks, delivered across India.",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#533AFD",
    orientation: "portrait",
    categories: ["food", "shopping"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Shop all", url: "/shop" },
      { name: "Gift hampers", url: "/hampers" },
      { name: "My orders", url: "/account/orders" },
    ],
  };
}
