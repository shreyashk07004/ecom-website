import fs from "node:fs/promises";
import path from "node:path";
import { get } from "@vercel/blob";
import { blobPathFor, isBlobStorageEnabled } from "@/lib/uploads";

const TYPES: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml" };

/** Serves admin uploads: from the private Vercel Blob store on Vercel, from /public/uploads elsewhere. */
export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params;
  const name = path.basename(file);
  const ext = path.extname(name).toLowerCase();
  if (!TYPES[ext]) return new Response("Not found", { status: 404 });
  if (isBlobStorageEnabled()) {
    try {
      const res = await get(blobPathFor(name), { access: "private" });
      if (!res || res.statusCode !== 200) return new Response("Not found", { status: 404 });
      return new Response(res.stream, {
        headers: { "Content-Type": TYPES[ext], "Cache-Control": "public, max-age=31536000, immutable", ...(ext === ".svg" ? { "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox" } : {}) },
      });
    } catch (e) {
      console.error(e);
      return new Response("Not found", { status: 404 });
    }
  }
  try {
    const buf = await fs.readFile(path.join(process.cwd(), "public", "uploads", name));
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": TYPES[ext],
        "Cache-Control": "public, max-age=31536000, immutable",
        ...(ext === ".svg" ? { "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox" } : {}),
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
