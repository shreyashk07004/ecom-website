import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PaymentScreen } from "@/components/checkout/payment-screen";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getPaymentProvider } from "@/lib/payments";

export const metadata: Metadata = { title: "Payment", robots: { index: false } };

export default async function PayPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const user = await requireUser(`/pay/${orderId}`);
  const order = await db.order.findFirst({ where: { id: orderId, userId: user.id } });
  if (!order) notFound();
  if (order.paymentStatus === "PAID" || order.paymentMethod === "COD") redirect(`/order/${order.id}/success`);
  if (order.status === "CANCELLED") redirect(`/account/orders/${order.id}`);
  return (
    <div className="container-page py-10">
      <h1 className="sr-only">Complete your payment</h1>
      <PaymentScreen
        orderId={order.id}
        orderNumber={order.orderNumber}
        amount={order.total}
        initialMethod={order.paymentMethod as "UPI" | "CARD" | "NETBANKING"}
        provider={getPaymentProvider().name}
        previousFailed={order.paymentStatus === "FAILED"}
        customer={{ name: user.name, phone: user.phone }}
      />
    </div>
  );
}
