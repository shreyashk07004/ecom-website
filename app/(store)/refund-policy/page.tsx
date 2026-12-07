import type { Metadata } from "next";
import { ProsePage } from "@/components/site/prose-page";

export const metadata: Metadata = { title: "Refunds & returns", alternates: { canonical: "/refund-policy" } };

export default function Page() {
  return (
    <ProsePage title="Refund & returns policy" eyebrow="Policies" updated="1 November 2026">
      <p>Because our products are food, we can&apos;t accept returns for change of mind. But if something isn&apos;t right, we&apos;ll make it right.</p>
      <h2>Eligible returns</h2>
      <ul>
        <li>The pack arrived damaged, open or leaking</li>
        <li>You received the wrong product or size</li>
        <li>An item was missing from your order</li>
      </ul>
      <p>Request a return from My Account → Orders within <strong>7 days of delivery</strong>, with a photo if possible.</p>
      <h2>Cancellations</h2>
      <p>You can cancel an order any time before it is packed. Once packed, it can&apos;t be cancelled, but you may refuse a COD delivery.</p>
      <h2>Refunds</h2>
      <p>Approved refunds go back to the original payment method within 5–7 working days. COD orders are refunded by UPI or bank transfer.</p>
    </ProsePage>
  );
}
