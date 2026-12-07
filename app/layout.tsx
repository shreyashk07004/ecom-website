import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { CartProvider } from "@/components/providers/cart-provider";
import { SessionProvider } from "@/components/providers/session-provider";
import { WishlistProvider } from "@/components/providers/wishlist-provider";
import { PwaSetup } from "@/components/site/pwa";
import { revealBootScript } from "@/lib/reveal-boot";
import { Toaster } from "@/components/ui/sonner";
import { getSessionUser } from "@/lib/auth";
import { BRAND, SITE_URL } from "@/lib/brand";
import "./globals.css";

// DESIGN.md face is Sohne (licensed). DESIGN.md names Inter at 300/400 with
// ss01 as the open-source substitute, so Inter loads as the fallback.
const body = Inter({ variable: "--font-body", subsets: ["latin"], weight: ["300", "400"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND.name} | Dry Fruits, Masalas & Homemade Snacks`, template: `%s | ${BRAND.name}` },
  description: `${BRAND.tagline}. Sun-dried, stone-ground spices, fresh namkeen and premium dry fruits since 1998.`,
  applicationName: BRAND.name,
  icons: {
    icon: [{ url: "/icons/favicon-48.png", sizes: "48x48" }, { url: "/icons/icon.svg", type: "image/svg+xml" }],
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: { capable: true, title: BRAND.name, statusBarStyle: "default" },
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    locale: "en_IN",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: BRAND.name }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getSessionUser();
  return (
    <html lang="en-IN" className={body.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: revealBootScript }} />
      </head>
      <body className="min-h-dvh">
        <SessionProvider user={user}>
          <CartProvider>
            <WishlistProvider>
              {children}
              <Toaster position="top-center" richColors closeButton />
              <PwaSetup />
            </WishlistProvider>
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
