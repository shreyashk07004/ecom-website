import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { BRAND, whatsappLink } from "@/lib/brand";
import { Logo } from "./logo";
import { NewsletterForm } from "./newsletter-form";
import { WhatsAppIcon } from "./whatsapp-fab";

function SocialIcon({ name }: { name: "instagram" | "facebook" | "youtube" }) {
  const paths = {
    instagram: "M12 2.2c3.2 0 3.6 0 4.8.07 3.25.15 4.77 1.7 4.92 4.92.06 1.27.07 1.65.07 4.85s0 3.58-.07 4.85c-.15 3.22-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.8.07s-3.6 0-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92C2.16 15.58 2.15 15.2 2.15 12s0-3.58.07-4.85C2.37 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33 0 7.05.07 2.7.27.27 2.7.07 7.05 0 8.33 0 8.74 0 12s0 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 24 8.74 24 12 24s3.67 0 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s0-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67 0 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z",
    facebook: "M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07",
    youtube: "M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z",
  };
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <path d={paths[name]} />
    </svg>
  );
}

const COLS = [
  {
    title: "Shop",
    links: [
      ["/category/dry-fruits-nuts", "Dry fruits & nuts"],
      ["/category/masalas-spice-blends", "Masalas & spice blends"],
      ["/category/traditional-snacks", "Traditional snacks"],
      ["/category/sweets-laddoos", "Sweets & laddoos"],
      ["/category/pickles-chutneys", "Pickles & chutneys"],
      ["/hampers", "Gift hampers"],
    ],
  },
  {
    title: "Help",
    links: [
      ["/account/orders", "Track your order"],
      ["/faq", "FAQs"],
      ["/shipping-policy", "Shipping policy"],
      ["/refund-policy", "Refunds & returns"],
      ["/contact", "Contact us"],
    ],
  },
  {
    title: "Company",
    links: [
      ["/about", "Our story"],
      ["/corporate", "Corporate gifting"],
      ["/privacy-policy", "Privacy policy"],
      ["/terms", "Terms of service"],
      ["/photo-credits", "Photo credits"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="no-print mt-16 border-t border-line bg-surface text-muted-ink">
      <div className="">
        <div className="container-page grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr]">
          <div className="space-y-5">
            <Logo />
            <p className="caption max-w-sm text-muted-ink">{BRAND.tagline}. A family kitchen in {BRAND.town} since {BRAND.since}.</p>
            <div>
              <p className="heading-md mb-3 text-ink">Festive offers, first.</p>
              <NewsletterForm />
            </div>
            <div className="flex gap-2">
              {(["instagram", "facebook", "youtube"] as const).map((s) => (
                <a key={s} href={BRAND[s]} target="_blank" rel="noopener noreferrer" aria-label={`Kesar & Co. on ${s}`} className="rounded-full border border-line p-2.5 text-ink hover:bg-canvas-soft">
                  <SocialIcon name={s} />
                </a>
              ))}
              <a href={whatsappLink("Hi Kesar & Co.!")} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp us" className="rounded-full border border-line p-2.5 text-ink hover:bg-canvas-soft">
                <WhatsAppIcon className="size-4" />
              </a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLS.map((c) => (
              <div key={c.title}>
                <p className="caption mb-4 text-ink">{c.title}</p>
                <ul className="caption space-y-2">
                  {c.links.map(([href, label]) => (
                    <li key={href}>
                      <Link href={href} className="text-muted-ink hover:text-action">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="col-span-2 sm:col-span-1">
              <p className="caption mb-4 text-ink">Reach us</p>
              <ul className="caption space-y-2.5 text-muted-ink">
                <li className="flex gap-2">
                  <Phone className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <a href={`tel:+${BRAND.phoneRaw}`} className="hover:text-action">{BRAND.phone}</a>
                </li>
                <li className="flex gap-2">
                  <Mail className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <a href={`mailto:${BRAND.email}`} className="break-all hover:text-action">{BRAND.email}</a>
                </li>
                <li className="flex gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>{BRAND.address}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-5 pb-24 micro text-muted-ink sm:flex-row sm:justify-between md:pb-5">
          <p>© {new Date().getFullYear()} Kesar &amp; Co. All rights reserved. Prices inclusive of GST.</p>
          <p>Demo store built by {BRAND.agency}. No real orders or payments.</p>
        </div>
      </div>
    </footer>
  );
}
