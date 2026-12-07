import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "View all",
  className,
  center = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  center?: boolean;
}) {
  return (
    <div data-reveal className={cn("mb-10 flex flex-wrap items-end justify-between gap-4", center && "flex-col items-center text-center", className)}>
      <div className={cn("max-w-2xl", center && "mx-auto")}>
        {eyebrow && <p className="label-caps mb-3 text-muted-ink">{eyebrow}</p>}
        <h2 className="display-section text-ink">{title}</h2>
        {description && <p className="body-lg mt-3 text-muted-ink">{description}</p>}
      </div>
      {href && (
        <Link href={href} className="group link-on-light inline-flex items-center gap-1.5 text-[15px]">
          {linkLabel}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}
    </div>
  );
}
