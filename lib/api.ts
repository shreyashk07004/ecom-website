import "server-only";
import { NextResponse } from "next/server";
import type { z, ZodTypeAny } from "zod";
import { firstError } from "./validation";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/** Parse + validate a JSON body with zod. Returns [data, null] or [null, errorResponse]. */
export async function parseBody<S extends ZodTypeAny>(req: Request, schema: S): Promise<[z.infer<S>, null] | [null, NextResponse]> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return [null, jsonError("Invalid request body")];
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return [null, jsonError(firstError(parsed.error))];
  return [parsed.data as z.infer<S>, null];
}
