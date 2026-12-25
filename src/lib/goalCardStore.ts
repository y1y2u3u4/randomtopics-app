import { createHmac, randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { rateLimit } from "@/lib/rateLimit";
import { idPattern, keyPattern, parseCard } from "@/lib/goals2027";

function reply(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" },
  });
}
export async function goalRequest(
  req: NextRequest,
  action: "create" | "read" | "update",
  id = randomBytes(16).toString("hex"),
) {
  const limited = rateLimit(
    req,
    `goal-card-${action}`,
    action === "create" ? { limit: 10, windowSeconds: 3600 } : { limit: 400, windowSeconds: 600 },
  );
  if (limited) return limited;
  if (!idPattern.test(id)) return reply({}, 404);
  const token = action === "create" ? randomBytes(24).toString("hex") : req.headers.get("x-edit-key");
  if ((action === "update" || token !== null) && (!token || !keyPattern.test(token))) return reply({}, 403);
  const input = action === "read" ? null : await req.json().catch(() => null);
  const card = parseCard(input?.card);
  if (action !== "read" && !card) return reply({}, 400);
  if (
    action === "update" &&
    (!Number.isSafeInteger(input.version) || input.version < 1 || input.version > 2147483646)
  )
    return reply({}, 400);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !secret) return reply({}, 503);
  const client = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.rpc("goal_card", {
    p_action: action,
    p_id: id,
    p_hash: token
      ? createHmac("sha256", secret)
          .update("goal-card:" + token)
          .digest("hex")
      : null,
    p_data: card,
    p_version: action === "update" ? input.version : null,
  });
  if (error || !data) return reply({}, 503);
  if (data.status) return reply({}, data.status);
  return reply(
    {
      id,
      card: data.card,
      version: data.version,
      editor: data.editor,
      ...(action === "create" ? { key: token } : {}),
    },
    action === "create" ? 201 : 200,
  );
}
