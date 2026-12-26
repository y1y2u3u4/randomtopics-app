import { createHash, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { rateLimit } from "@/lib/rateLimit";
import { categories, deal, idPattern, nickname } from "@/lib/superBowlBingo";

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: {
    "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow",
  } });
}

export async function POST(request: NextRequest) {
  const bad = () => json({ error: "Invalid game request." }, 400);
  const unavailable = () => json({ error: "Game service unavailable. Please retry." }, 503);
  const body = await request.json().catch(() => null);
  const action = body?.action;
  if (!["create", "join", "mark", "poll"].includes(action)) return bad();
  const limited = rateLimit(request, "party-bingo-" + action, action === "create"
    ? { limit: 10, windowSeconds: 3600 }
    : { limit: action === "join" ? 240 : 1800, windowSeconds: 60 });
  if (limited) return limited;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return unavailable();
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  if (action === "create") {
    if (!categories.includes(body.category)) return bad();
    const id = randomBytes(16).toString("hex");
    const { error } = await db.from("bingo_games").insert({ id, category: body.category });
    return error ? unavailable() : json({ id }, 201);
  }

  const { id, token, cell, selected } = body;
  if (typeof id !== "string" || !idPattern.test(id) || typeof token !== "string" || !idPattern.test(token)) return bad();
  const args = { gid: id, secret: createHash("sha256").update(token).digest("hex") };
  if (action === "join") {
    if (typeof body.name !== "string") return bad();
    const { data, error } = await db.from("bingo_games").select("category").eq("id", id).maybeSingle();
    if (error) return unavailable();
    if (!data) return json({ error: "Game missing or expired." }, 404);
    Object.assign(args, { player_name: nickname(body.name), candidate: deal(data.category, 1)[0].cells.map(c => c.text) });
  }
  if (action === "mark") {
    if (!Number.isInteger(cell) || cell < 0 || cell > 24 || cell === 12 || typeof selected !== "boolean") return bad();
    Object.assign(args, { cell, selected });
  }
  const { data, error } = await db.rpc("bingo_play", args);
  if (error) return unavailable();
  return json(data, data.error ? 409 : 200);
}
