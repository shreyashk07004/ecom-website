import { Suspense } from "react";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { MobileCartBar } from "@/components/cart/mobile-cart-bar";
import { AnnouncementBar } from "@/components/site/announcement-bar";
import { DemoBanner } from "@/components/site/demo-banner";
import { DeniedToast } from "@/components/site/denied-toast";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { ScrollReveal } from "@/components/site/scroll-reveal";
import { WhatsAppFab } from "@/components/site/whatsapp-fab";
import { getSettings } from "@/lib/catalog";
import { db } from "@/lib/db";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories] = await Promise.all([
    getSettings(),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { slug: true, name: true } }),
  ]);
  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-full bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <DemoBanner />
      <Suspense fallback={null}>
        <DeniedToast />
      </Suspense>
      <AnnouncementBar text={settings.announcement} storeOpen={settings.storeOpen} />
      <Header categories={categories} />
      <main id="main" className="min-h-[60vh]">
        {children}
      </main>
      <Footer />
      <ScrollReveal />
      <WhatsAppFab />
      <MobileCartBar />
      <CartDrawer />
    </>
  );
}
