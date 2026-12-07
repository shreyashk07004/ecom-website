import type { Metadata } from "next";
import { FaqList, FAQS } from "@/components/site/faq-list";
import { Breadcrumbs } from "@/components/site/breadcrumbs";

export const metadata: Metadata = { title: "FAQs", description: "Shipping, COD, returns, freshness and bulk orders: answers to common questions.", alternates: { canonical: "/faq" } };

const MORE = [
  { q: "How do I track my order?", a: "Go to My Account → Orders and open your order. Once shipped, you'll see the courier name, tracking number and a Track shipment link." },
  { q: "Can I change or cancel my order?", a: "You can cancel from My Account any time before the order is packed. For changes, WhatsApp us with your order number." },
  { q: "Do you ship outside India?", a: "Not yet, but we're working on it! Meanwhile, many customers ship to family in India and carry our masalas abroad." },
  { q: "Are your products FSSAI certified?", a: "Yes, our kitchen is FSSAI licensed and every pack carries the licence number, manufacturing date and best-before date." },
];

export default function FaqPage() {
  const all = [...FAQS, ...MORE];
  const jsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: all.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  return (
    <div className="container-page max-w-3xl py-8">
      <Breadcrumbs items={[{ label: "FAQs" }]} />
      <h1 className="mt-4 mb-8 display-lg">Frequently asked questions</h1>
      <FaqList items={all} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
