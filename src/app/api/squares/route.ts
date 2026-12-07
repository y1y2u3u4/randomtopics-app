import type { NextRequest } from "next/server";
import { createHmac, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { rateLimit } from "@/lib/rateLimit";
import { cleanSettings, DEFAULT_SETTINGS, newBoard } from "@/lib/squares";

const BASE62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const RETENTION_MS = 150 * 24 * 60 * 60 * 1000;

function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key
    ? { client: createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }), key }
    : null;
}

const hash = (key: string, value: string) =>
  createHmac("sha256", key).update(`squares-v1:${value}`).digest("hex");

const json = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" },
  });

function randomBase62(length: number): string {
  let out = "";
  while (out.length < length) {
    const buf = randomBytes(length * 2);
    for (let i = 0; i < buf.length && out.length < length; i++) {
      if (buf[i] < 248) out += BASE62[buf[i] % 62];
    }
  }
  return out;
}

export async function POST(request: NextRequest) {
  const limited = rateLimit(request, "squares-create", { limit: 10, windowSeconds: 3600 });
  if (limited) return limited;

  const body = (await request.json().catch(() => null)) as { settings?: unknown } | null;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "Invalid request body.", code: "BAD_INPUT" }, 400);
  }

  const settings = cleanSettings(body.settings === undefined ? {} : body.settings, DEFAULT_SETTINGS);
  if (!settings) {
    return json({ error: "Invalid board settings.", code: "BAD_INPUT" }, 400);
  }

  const store = db();
  if (!store) return json({ error: "Boards are not available right now." }, 503);

  const id = randomBase62(10);
  const admin = randomBase62(24);
  const board = newBoard(settings);
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  const { error } = await store.client.from("squares_boards").insert({
    id,
    admin_hash: hash(store.key, admin),
    data: board,
    version: 1,
    ip_hash: hash(store.key, `ip:${ip}`),
  });
  if (error) return json({ error: "Boards are not available right now." }, 503);

  if (Math.random() < 0.02) {
    const cutoff = new Date(Date.now() - RETENTION_MS).toISOString();
    try {
      await store.client.from("squares_boards").delete().lt("updated_at", cutoff);
    } catch {
      // Best-effort opportunistic cleanup; never fail board creation.
    }
  }

  return json({ id, admin, board }, 201);
}
