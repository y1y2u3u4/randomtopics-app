import { createHmac } from "node:crypto";
import { database, networkHash, readJson, response } from "@/lib/speech/server";
import { checkDraft, languages, reserveUsd, translateSentence } from "@/lib/oldTranslator/model";

function fallback(reason: string) {
  return response({ fallback: true, reason });
}

export async function POST(request: Request) {
  const body = await readJson(request).catch(() => null);
  const language = languages.safeParse(body?.language);
  if (!language.success || typeof body.text !== "string" || !body.text.trim() || body.text.length > 200)
    return response({ error: "Choose Old English or Old Norse and enter 1 to 200 characters of English." }, 400);

  if (!process.env.OPENROUTER_API_KEY) return fallback("missing_key");
  const limit = Number(process.env.OLD_TRANSLATOR_DAILY_USD ?? 1);
  if (!Number.isFinite(limit) || limit < 0) return fallback("daily_limit");
  const text = body.text.trim().normalize("NFC").replace(/\s+/g, " ");
  try {
    const db = database();
    const key = createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY!)
      .update(language.data + ":" + text.toLowerCase()).digest("hex");
    const { data, error } = await db.rpc("old_translator_reserve", {
      p_key: key, p_ip: networkHash(request), p_limit: limit, p_hold: reserveUsd,
    });
    if (error || !data) return fallback("database");
    if (data.cached) return response({ ...checkDraft(language.data, text, data.cached), cached: true });
    if (!data.id) return fallback(data.reason ?? "database");

    const { translation, cost, error: failure } = await translateSentence(language.data, text);
    if (failure) console.error("old-translator", { status: failure.status, reason: failure.reason });
    const settle = async () => {
      const { data: finished, error } = await db.rpc("old_translator_finish", {
        p_id: data.id, p_cost: cost ?? reserveUsd, p_result: translation,
      });
      return !error && finished === true;
    };
    if (!await settle().catch(() => false) && !await settle()) return fallback("database");
    return translation ? response({ ...translation, cached: false }) : fallback("model");
  } catch {
    return fallback("database");
  }
}
