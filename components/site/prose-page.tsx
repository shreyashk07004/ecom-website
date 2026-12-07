import { Breadcrumbs } from "./breadcrumbs";

export function ProsePage({ title, eyebrow, updated, children }: { title: string; eyebrow?: string; updated?: string; children: React.ReactNode }) {
  return (
    <div className="container-page max-w-3xl py-8">
      <Breadcrumbs items={[{ label: title }]} />
      {eyebrow && <p className="label-caps mt-6 text-muted-ink">{eyebrow}</p>}
      <h1 className="display-lg mt-2">{title}</h1>
      {updated && <p className="mt-1 text-sm text-muted-ink">Last updated {updated}</p>}
      <div className="mt-8 space-y-5 rounded-lg bg-white p-6 text-[15px] leading-relaxed ring-1 ring-border sm:p-10 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:tracking-[-0.2px] [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5 [&_a]:text-action">
        {children}
      </div>
    </div>
  );
}
