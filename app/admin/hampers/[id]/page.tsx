import Link from "next/link";
import { notFound } from "next/navigation";
import { HamperEditor, type HamperForm } from "@/components/admin/hamper-editor";
import { AdminPageHeader } from "@/components/admin/page-header";
import { db } from "@/lib/db";

export const metadata = { title: "Hamper" };

export default async function EditHamper({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const vs = await db.productVariant.findMany({ where: { product: { isActive: true } }, include: { product: true }, orderBy: [{ product: { name: "asc" } }, { price: "asc" }] });
  const variants = vs.map((v) => ({ id: v.id, name: `${v.product.name} ${v.label}`, price: v.price }));
  let initial: HamperForm;
  if (id === "new") initial = { name: "", slug: "", description: "", price: "", mrp: "", image: "/products/placeholder.svg", isActive: true, items: [{ variantId: variants[0].id, quantity: 1 }] };
  else {
    const h = await db.hamper.findUnique({ where: { id }, include: { items: true } });
    if (!h) notFound();
    initial = { name: h.name, slug: h.slug, description: h.description, price: h.price, mrp: h.mrp, image: h.image, isActive: h.isActive, items: h.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })) };
  }
  return (
    <>
      <Link href="/admin/hampers" className="text-sm text-ink hover:underline">← Hampers</Link>
      <AdminPageHeader title={id === "new" ? "New hamper" : initial.name} />
      <HamperEditor id={id === "new" ? null : id} initial={initial} variants={variants} />
    </>
  );
}
