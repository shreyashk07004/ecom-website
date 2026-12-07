import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const FAQS: { q: string; a: string }[] = [
  { q: "How fresh are your snacks and masalas?", a: "Snacks are fried fresh in our home kitchen after you order and dispatched within 48 hours. Masalas are roasted and stone-ground in small batches every week, so they reach you full of aroma." },
  { q: "Do you use preservatives or artificial colours?", a: "Never. Our products have no preservatives, no added colours and no MSG. The deep red of our Kashmiri chilli and the gold of our turmeric are completely natural." },
  { q: "How much is shipping and how long does delivery take?", a: "Standard shipping is free on orders above ₹999. Below that, it's ₹30 in Suvarnapur, ₹60 within Maharashtra and ₹90 for the rest of India. Delivery takes 1–2 days locally, 2–4 days in Maharashtra and 4–7 days elsewhere. Express delivery is available in most areas." },
  { q: "Is Cash on Delivery available?", a: "Yes, on orders up to ₹3,000, with a ₹40 COD handling fee. For larger orders please pay online by UPI, card or netbanking." },
  { q: "Can I return a product?", a: "Because our products are food, we accept returns within 7 days of delivery only if the pack arrived damaged, leaking or incorrect. Request a return from My Account → Orders and we'll arrange a pickup or refund." },
  { q: "Do you take bulk or corporate gifting orders?", a: "Absolutely. We pack 50 to 5,000 hampers with custom branding, GST invoices and pan-India delivery. Visit our Corporate Gifting page to send an enquiry." },
  { q: "Which products are Jain-friendly?", a: "Look for the Jain tag on product pages, or use the Jain filter on the shop page. These products contain no onion, garlic or root vegetables." },
];

export function FaqList({ items = FAQS }: { items?: { q: string; a: string }[] }) {
  return (
    <Accordion className="divide-y divide-border rounded-lg bg-white px-5 ring-1 ring-border sm:px-7">
      {items.map((f, i) => (
        <AccordionItem key={i} value={`faq-${i}`} className="border-0">
          <AccordionTrigger className="py-5 text-left text-base font-medium hover:no-underline">{f.q}</AccordionTrigger>
          <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-ink">{f.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
