import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";

const ALLOWED: Record<string, string> = { "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp" };

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (user?.role !== "ADMIN") return jsonError("Forbidden", 403);
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return jsonError("No file uploaded");
  const ext = ALLOWED[file.type];
  if (!ext) return jsonError("Please upload a PNG, JPG or WebP image");
  if (file.size > 3 * 1024 * 1024) return jsonError("Images must be under 3 MB");
  const name = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;

  // Vercel: store in Vercel Blob (the serverless file system is read-only). On Vercel the SDK
  // authenticates with BLOB_STORE_ID + the project's OIDC token; elsewhere it can use
  // BLOB_READ_WRITE_TOKEN.
  if (process.env.VERCEL || process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const blob = await put(`uploads/${name}`, file, { access: "public", contentType: file.type });
      return NextResponse.json({ url: blob.url });
    } catch (e) {
      console.error(e);
      return jsonError("Upload failed. Please try again.", 502);
    }
  }

  // Local development without a Blob token: save to public/uploads.
  const dir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ url: `/api/uploads/${name}` });
}
