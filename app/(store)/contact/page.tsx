import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { WhatsAppIcon } from "@/components/site/whatsapp-fab";
import { BRAND, whatsappLink } from "@/lib/brand";

export const metadata: Metadata = { title: "Contact us", description: "Call, WhatsApp or email Kesar & Co. We usually reply within the hour.", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "Contact" }]} />
      <h1 className="display-lg mt-4">We&apos;d love to hear from you</h1>
      <p className="mt-2 max-w-xl text-muted-ink">Questions about an order, a bulk requirement or just a recipe tip? Reach us any way you like.</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          <a href={whatsappLink("Hi Kesar & Co.! I have a question.")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-lg bg-[#25D366] p-5 text-white transition hover:bg-[#1ebe5a]">
            <WhatsAppIcon className="size-8" />
            <span>
              <span className="block font-semibold">Chat on WhatsApp</span>
              <span className="text-sm text-white/85">Fastest way to reach us</span>
            </span>
          </a>
          <ul className="space-y-3 rounded-lg bg-white p-6 text-sm ring-1 ring-border">
            <li className="flex gap-3"><Phone className="size-5 text-ink" aria-hidden /><a href={`tel:+${BRAND.phoneRaw}`}>{BRAND.phone}</a></li>
            <li className="flex gap-3"><Mail className="size-5 text-ink" aria-hidden /><a href={`mailto:${BRAND.email}`}>{BRAND.email}</a></li>
            <li className="flex gap-3"><MapPin className="size-5 text-ink" aria-hidden /><span>{BRAND.address}</span></li>
            <li className="flex gap-3"><Clock className="size-5 text-ink" aria-hidden /><span>Mon–Sat, 9:00 am – 7:00 pm</span></li>
          </ul>
          <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-surface-muted ring-1 ring-border" role="img" aria-label="Map placeholder showing our kitchen on Market Road, Suvarnapur">
            <svg viewBox="0 0 400 300" className="absolute inset-0 size-full opacity-60" aria-hidden>
              <path d="M0 200 Q100 170 200 190 T400 160" stroke="#fff" strokeWidth="18" fill="none" />
              <path d="M150 0 L170 300" stroke="#fff" strokeWidth="12" />
              <path d="M0 80 L400 110" stroke="#fff" strokeWidth="8" />
            </svg>
            <div className="relative flex flex-col items-center">
              <MapPin className="size-10 fill-ink text-white" aria-hidden />
              <span className="mt-1 rounded-full bg-white px-3 py-1 text-xs font-medium shadow">Kesar &amp; Co. kitchen</span>
            </div>
            <span className="absolute right-3 bottom-3 rounded-full bg-white/90 px-2 py-0.5 text-[10px] text-muted-ink">Map placeholder</span>
          </div>
        </div>
        <EnquiryForm type="CONTACT" />
      </div>
    </div>
  );
}
