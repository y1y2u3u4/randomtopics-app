import { createHash, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { rateLimit } from "@/lib/rateLimit";

const hex = z.string().regex(/^[0-9a-f]{32}$/);
const named = { token: hex, name: z.string().max(24).transform(s => s.replace(/\p{Cc}/gu, " ").trim()).optional() };
const schema = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("create"), ...named }),
  z.strictObject({ action: z.literal("join"), id: hex, ...named }),
  z.strictObject({ action: z.literal("out"), id: hex, token: hex, reason: z.enum(["motion", "hidden"]) }),
  z.strictObject({ action: z.enum(["heartbeat", "state", "start"]), id: hex, token: hex }),
]);

function json(body: unknown, status: number) {
  return Response.json(body, { status, headers: {
    "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow",
  } });
}

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid table request." }, 400);
  const body = parsed.data;
  const limited = rateLimit(request, "phone-down-" + body.action, body.action === "create"
    ? { limit: 20, windowSeconds: 3600 } : { limit: 1200, windowSeconds: 60 });
  if (limited) return limited;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const unavailable = () => json({ error: "Table service unavailable. Please retry." }, 503);
  if (!url || !key) return unavailable();
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.rpc("phone_down_play", {
    rid: body.action === "create" ? randomBytes(16).toString("hex") : body.id,
    secret: createHash("sha256").update(body.token).digest("hex"),
    action: body.action,
    player_name: "name" in body ? body.name : null,
    reason: body.action === "out" ? body.reason : null,
  });
  if (error || !data) return unavailable();
  return json(data, data.error ? 409 : body.action === "create" ? 201 : 200);
}
