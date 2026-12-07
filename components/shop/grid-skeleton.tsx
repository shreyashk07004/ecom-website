import { Skeleton } from "@/components/ui/skeleton";

export function GridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="container-page py-8">
      <Skeleton className="mb-3 h-4 w-40" />
      <Skeleton className="mb-8 h-10 w-72" />
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <Skeleton className="hidden h-96 rounded-lg lg:block" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {Array.from({ length: count }).map((_, i) => (
            <div key={i} className="rounded-lg bg-white p-3 ring-1 ring-border">
              <Skeleton className="aspect-square w-full rounded-2xl" />
              <Skeleton className="mt-3 h-3 w-1/3" />
              <Skeleton className="mt-2 h-4 w-3/4" />
              <Skeleton className="mt-3 h-6 w-1/2" />
              <Skeleton className="mt-3 h-10 w-full rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
