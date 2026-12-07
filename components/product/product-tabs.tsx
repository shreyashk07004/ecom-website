"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function ProductTabs({ description, ingredients, shelfLife, storage }: { description: string; ingredients: string; shelfLife: string; storage: string }) {
  const tabs = [
    ["description", "Description", description],
    ["ingredients", "Ingredients", ingredients],
    ["shelf", "Shelf life", shelfLife],
    ["storage", "Storage", storage],
  ] as const;
  return (
    <Tabs defaultValue="description" className="w-full">
      <TabsList className="no-scrollbar h-auto w-full justify-start gap-1 overflow-x-auto rounded-full bg-white p-1 ring-1 ring-border">
        {tabs.map(([v, l]) => (
          <TabsTrigger key={v} value={v} className="rounded-full px-4 py-2 text-sm data-active:bg-ink data-active:text-white">
            {l}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map(([v, , body]) => (
        <TabsContent key={v} value={v} className="rounded-lg bg-white p-6 text-[15px] leading-relaxed text-ink/90 ring-1 ring-border">
          {body}
        </TabsContent>
      ))}
    </Tabs>
  );
}
