import type { Metadata } from "next";
import { ProsePage } from "@/components/site/prose-page";
import credits from "@/lib/data/photo-credits.json";

export const metadata: Metadata = { title: "Photo credits", alternates: { canonical: "/photo-credits" } };

type Credit = { file: string; page: string; author: string; license: string; used: string[] };

export default function Page() {
  return (
    <ProsePage title="Photo credits" eyebrow="Demo">
      <p>
        This demo store uses placeholder photos from Wikimedia Commons. Each photo is used under the license shown below. Photos were cropped to a square. They stand in for the real product photography this store would use.
      </p>
      <ul>
        {(credits as Credit[]).map((c) => (
          <li key={c.file}>
            <a href={c.page} target="_blank" rel="noopener noreferrer">
              {c.file.replace(/\.[a-z]+$/i, "").replace(/[_-]+/g, " ")}
            </a>{" "}
            by {c.author}, {c.license}
          </li>
        ))}
      </ul>
    </ProsePage>
  );
}
