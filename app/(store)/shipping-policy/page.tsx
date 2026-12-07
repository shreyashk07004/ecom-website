import type { Metadata } from "next";
import { ProsePage } from "@/components/site/prose-page";

export const metadata: Metadata = { title: "Shipping policy", alternates: { canonical: "/shipping-policy" } };

export default function Page() {
  return (
    <ProsePage title="Shipping policy" eyebrow="Policies" updated="1 November 2026">
      <p>We ship across India through trusted courier partners (Delhivery, Blue Dart and India Post). Snacks and sweets are made after you order, so please allow up to 48 hours for dispatch.</p>
      <h2>Shipping charges</h2>
      <ul>
        <li><strong>Local (Suvarnapur, 400xxx):</strong> ₹30, delivered in 1–2 days</li>
        <li><strong>Maharashtra:</strong> ₹60 standard (2–4 days) or ₹120 express (1–2 days)</li>
        <li><strong>Rest of India:</strong> ₹90 standard (4–7 days) or ₹180 express (2–3 days)</li>
        <li><strong>Free standard shipping</strong> on all orders above ₹999</li>
      </ul>
      <h2>Cash on Delivery</h2>
      <p>COD is available on orders up to ₹3,000 with a ₹40 handling fee.</p>
      <h2>Tracking</h2>
      <p>You&apos;ll get a WhatsApp update with your tracking number as soon as your parcel ships. You can also track it from My Account → Orders.</p>
      <h2>Delays</h2>
      <p>Festivals, weather and remote pincodes can occasionally add 1–3 days. If your order is late, WhatsApp us and we&apos;ll chase the courier for you.</p>
    </ProsePage>
  );
}
