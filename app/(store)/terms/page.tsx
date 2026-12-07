import type { Metadata } from "next";
import { ProsePage } from "@/components/site/prose-page";

export const metadata: Metadata = { title: "Terms of service", alternates: { canonical: "/terms" } };

export default function Page() {
  return (
    <ProsePage title="Terms of service" eyebrow="Policies" updated="1 November 2026">
      <p>By using kesarandco.example and placing an order, you agree to these terms.</p>
      <h2>Products &amp; pricing</h2>
      <p>All prices are in Indian Rupees and include GST. Product images are illustrative; natural ingredients vary slightly in colour and size between batches. We may update prices at any time, but the price shown at checkout is the price you pay.</p>
      <h2>Orders</h2>
      <p>An order is confirmed once payment is received (or, for COD, once we confirm it). We may cancel an order if an item is unavailable, in which case you&apos;ll receive a full refund.</p>
      <h2>Coupons</h2>
      <p>Only one coupon can be used per order. Coupons have no cash value and may carry minimum order values, expiry dates and usage limits.</p>
      <h2>Allergens</h2>
      <p>Our kitchen handles nuts, sesame, gluten and dairy. Please read ingredient lists carefully.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of India, with jurisdiction in the courts of Suvarnapur.</p>
    </ProsePage>
  );
}
