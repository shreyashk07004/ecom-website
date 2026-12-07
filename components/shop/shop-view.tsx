import Link from "next/link";
import { Suspense } from "react";
import { SearchX } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { db } from "@/lib/db";
import { queryProducts, type ShopParams } from "@/lib/shop-query";
import { ProductCard } from "./product-card";
import { LoadMore, ShopSidebar, ShopToolbar } from "./shop-filters";
import { SearchTracker } from "./search-tracker";

export async function ShopView({ params, lockedCategory }: { params: ShopParams; lockedCategory?: string }) {
  const [{ products, total, hasMore }, categories] = await Promise.all([
    queryProducts(params),
    db.category.findMany({ where: { slug: { not: "gift-hampers" } }, orderBy: { sortOrder: "asc" }, select: { slug: true, name: true } }),
  ]);
  const showCategory = !lockedCategory;
  return (
    <Suspense>
      {params.q && <SearchTracker q={params.q} />}
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <ShopSidebar categories={categories} showCategory={showCategory} />
        <div>
          <ShopToolbar categories={categories} showCategory={showCategory} total={total} />
          {products.length === 0 ? (
            <div className="flex flex-col items-center rounded-lg bg-surface px-6 py-16 text-center">
              <SearchX className="size-12 text-ink" aria-hidden />
              <h2 className="display-section mt-4">No products found</h2>
              <p className="mt-2 max-w-sm text-muted-ink">
                {params.q ? <>We couldn&apos;t find anything for “{params.q}”. </> : null}Try removing a filter or searching for “almond”, “masala” or “chakli”.
              </p>
              <Link href={lockedCategory ? `/category/${lockedCategory}` : "/shop"} className={buttonVariants({ className: "mt-6" })}>
                Clear filters
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
                {products.map((p, i) => (
                  <ProductCard key={p.id} product={p} priority={i < 3} />
                ))}
              </div>
              <p className="mt-8 text-center text-sm text-muted-ink">
                Showing {products.length} of {total}
              </p>
              {hasMore && <LoadMore nextPage={params.page + 1} />}
            </>
          )}
        </div>
      </div>
    </Suspense>
  );
}
