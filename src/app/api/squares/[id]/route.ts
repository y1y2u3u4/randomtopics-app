import type { NextRequest } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { rateLimit } from "@/lib/rateLimit";
import {
  applyAction,
  parseBoard,
  withRetry,
  type SquaresAction,
  type SquaresBoard,
  type SquaresError,
} from "@/lib/squares";

const BOARD_ID_RE = /^[A-Za-z0-9]{10}$/;
const ADMIN_TOKEN_RE = /^[A-Za-z0-9]{24}$/;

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

function isValidAdmin(key: string, token: unknown, storedHash: string): boolean {
  if (typeof token !== "string" || !ADMIN_TOKEN_RE.test(token)) return false;
  const expected = Buffer.from(storedHash, "hex");
  const actual = Buffer.from(hash(key, token), "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function errorStatus(code: SquaresError["code"]): number {
  if (code === "BAD_INPUT") return 400;
  if (code === "FORBIDDEN") return 403;
  return 409;
}

type StoredRow = { data: unknown; version: number; admin_hash: string };

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!BOARD_ID_RE.test(id)) return json({ error: "Board not found." }, 404);

  const store = db();
  if (!store) return json({ error: "Boards are not available right now." }, 503);

  const { data: row, error } = await store.client
    .from("squares_boards")
    .select("data, version, admin_hash")
    .eq("id", id)
    .maybeSingle<StoredRow>();

  if (error) return json({ error: "Boards are not available right now." }, 503);
  if (!row) return json({ error: "Board not found." }, 404);

  const board = parseBoard(row.data);
  if (!board) return json({ error: "Boards are not available right now." }, 503);

  const adminParam = request.nextUrl.searchParams.get("admin");
  if (adminParam !== null) {
    return json({
      board,
      version: row.version,
      isAdmin: isValidAdmin(store.key, adminParam, row.admin_hash),
    });
  }

  return json({ board, version: row.version });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const limited = rateLimit(request, "squares-action", { limit: 400, windowSeconds: 600 });
  if (limited) return limited;

  const { id } = await params;
  if (!BOARD_ID_RE.test(id)) return json({ error: "Board not found." }, 404);

  const body = (await request.json().catch(() => null)) as { action?: unknown; admin?: unknown } | null;
  if (!body || typeof body !== "object" || Array.isArray(body) || !body.action || typeof body.action !== "object") {
    return json({ error: "Invalid action.", code: "BAD_INPUT" }, 400);
  }

  const store = db();
  if (!store) return json({ error: "Boards are not available right now." }, 503);

  try {
    const result = await withRetry<{ board: SquaresBoard; adminHash: string }, SquaresError>(
      async () => {
        const { data: row, error } = await store.client
          .from("squares_boards")
          .select("data, version, admin_hash")
          .eq("id", id)
          .maybeSingle<StoredRow>();
        if (error) throw error;
        if (!row) return null;
        const board = parseBoard(row.data);
        if (!board) throw new Error("Corrupt board payload");
        return { data: { board, adminHash: row.admin_hash }, version: row.version };
      },
      async (next, expectedVersion) => {
        const { data: updated, error } = await store.client
          .from("squares_boards")
          .update({
            data: next.board,
            version: expectedVersion + 1,
            updated_at: new Date().toISOString(),
          })
          .eq("id", id)
          .eq("version", expectedVersion)
          .select("version");
        if (error) throw error;
        return Array.isArray(updated) && updated.length > 0;
      },
      (current) => {
        const isAdmin = isValidAdmin(store.key, body.admin, current.adminHash);
        const applied = applyAction(current.board, body.action as SquaresAction, isAdmin);
        if ("error" in applied) return { error: applied };
        return { data: { board: applied.board, adminHash: current.adminHash } };
      },
    );

    if (result.ok) {
      return json({ board: result.data.board, version: result.version });
    }
    if (result.status === "NOT_FOUND") {
      return json({ error: "Board not found." }, 404);
    }
    if (result.status === "ERROR") {
      return json(result.error, errorStatus(result.error.code));
    }
    return json({ error: "Board changed while saving. Please try again." }, 409);
  } catch {
    return json({ error: "Boards are not available right now." }, 503);
  }
}
