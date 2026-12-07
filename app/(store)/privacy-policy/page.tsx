import type { Metadata } from "next";
import { ProsePage } from "@/components/site/prose-page";

export const metadata: Metadata = { title: "Privacy policy", alternates: { canonical: "/privacy-policy" } };

export default function Page() {
  return (
    <ProsePage title="Privacy policy" eyebrow="Policies" updated="1 November 2026">
      <p>Kesar &amp; Co. respects your privacy. This policy explains what we collect and why.</p>
      <h2>What we collect</h2>
      <ul>
        <li>Your name, mobile number and email, to create your account and send order updates</li>
        <li>Delivery addresses, to ship your orders</li>
        <li>Order history, to support reorders, returns and invoices</li>
      </ul>
      <h2>What we don&apos;t do</h2>
      <ul>
        <li>We never store your card or bank details. Payments are handled by our payment partner.</li>
        <li>We never sell or rent your data to anyone.</li>
        <li>We don&apos;t use tracking cookies. Your cart, wishlist and recently viewed items are stored in your own browser.</li>
      </ul>
      <h2>Your choices</h2>
      <p>You can update your details from My Account, unsubscribe from emails at any time, or ask us to delete your account by writing to hello@kesarandco.example.</p>
    </ProsePage>
  );
}
