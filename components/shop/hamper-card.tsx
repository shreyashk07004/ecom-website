import Image from "next/image";
import Link from "next/link";
import { Price } from "@/components/site/price";

export type HamperCardData = { slug: string; name: string; description: string; price: number; mrp: number; image: string; itemCount: number };

export function HamperCard({ hamper }: { hamper: HamperCardData }) {
  return (
    <Link href={`/hampers/${hamper.slug}`} data-reveal className="hover-lift group flex flex-col rounded-lg bg-surface p-3 ring-1 ring-line sm:p-4">
      <div className="overflow-hidden rounded-md bg-canvas">
        <Image src={hamper.image} alt={`${hamper.name} gift hamper`} width={480} height={480} className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" />
      </div>
      <div className="flex flex-1 flex-col px-1 pt-4 pb-1">
        <p className="label-caps text-muted-ink">{hamper.itemCount} items inside</p>
        <h3 className="heading-lg mt-2 text-ink">{hamper.name}</h3>
        <p className="mt-1 body-small line-clamp-2 flex-1 text-muted-ink">{hamper.description}</p>
        <div className="mt-3 flex items-center justify-between">
          <Price price={hamper.price} mrp={hamper.mrp} />
          <span className="utility-button text-action transition-transform group-hover:translate-x-0.5">View hamper →</span>
        </div>
      </div>
    </Link>
  );
}
