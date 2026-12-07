import type { Metadata } from "next";
import { Barcode } from "@/components/print/barcode";
import { PrintBar } from "@/components/print/print-bar";
import { requireAdmin } from "@/lib/auth";
import { BRAND } from "@/lib/brand";
import { parseJson, rupees } from "@/lib/format";
import { ordersForPrint, parseIds } from "@/lib/print-data";
import type { AddressSnapshot } from "@/lib/types";

export const metadata: Metadata = { title: "Shipping labels", robots: { index: false } };

export default async function Labels({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const orders = await ordersForPrint(parseIds(await searchParams));
  return (
    <>
      <PrintBar title={`Shipping labels (${orders.length}), 4×6 in`} back="/admin/packing" />
      <div className="flex flex-wrap justify-center gap-6 p-6 print:block print:p-0">
        {orders.map((o) => {
          const a = parseJson<AddressSnapshot | null>(o.addressSnapshot, null);
          const weight = o.items.reduce((s, i) => s + (i.variant?.weightGrams ?? 1200) * i.qty, 0);
          return (
            <div key={o.id} className="print-break flex h-[6in] w-[4in] flex-col border-2 border-ink p-4 text-sm">
              <div className="flex items-center justify-between border-b-2 border-ink pb-2">
                <span className=" text-lg font-bold">{o.courierName ?? "Courier"}</span>
                <span className="rounded border border-ink px-2 font-bold">{o.shippingMethod === "EXPRESS" ? "EXPRESS" : "STD"}</span>
              </div>
              <div className="mt-3 flex-1">
                <p className="text-xs uppercase">Deliver to</p>
                {a && (
                  <>
                    <p className="text-lg font-bold">{a.name}</p>
                    <p>{a.line1}</p>
                    {a.line2 && <p>{a.line2}</p>}
                    {a.landmark && <p>Near {a.landmark}</p>}
                    <p>{a.city}, {a.state}</p>
                    <p className="text-2xl font-bold tracking-widest">{a.pincode}</p>
                    <p>Ph: {a.phone}</p>
                  </>
                )}
              </div>
              <div className="border-t-2 border-ink pt-2 text-center">
                <Barcode value={o.trackingNumber ?? o.orderNumber} className="h-16 w-full" />
                <p className="font-mono text-xs">{o.trackingNumber ?? o.orderNumber}</p>
              </div>
              <div className="mt-2 flex justify-between border-t border-ink pt-2 text-xs">
                <span>
                  Order {o.orderNumber}
                  <br />
                  Wt: {(weight / 1000).toFixed(2)} kg
                </span>
                <span className="text-right font-bold">{o.paymentMethod === "COD" ? `COD ${rupees(o.total)}` : "PREPAID"}</span>
              </div>
              <p className="mt-2 border-t border-ink pt-1 text-[10px]">From: {BRAND.name}, {BRAND.address} · {BRAND.phone}</p>
            </div>
          );
        })}
      </div>
    </>
  );
}
