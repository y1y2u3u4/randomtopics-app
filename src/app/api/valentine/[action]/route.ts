import { randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { rateLimit } from "@/lib/rateLimit";
import { response } from "@/lib/speech/server";
import { siteUrl, stripe } from "@/lib/speech/billing";
import {
  action,
  hash,
  owner,
  price,
  product,
  operation,
} from "@/lib/valentine/server";
import { path } from "@/lib/valentine/model";

const missing = () => response({ error: "Link unavailable or expired." }, 404);
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ action: string }> },
) {
  const { action: route } = await params;
  if (!operation.options.some((option) => option.shape.name.value === route))
    return missing();
  const limited = rateLimit(
    request,
    "valentine-" + route,
    route === "create"
      ? { limit: 10, windowSeconds: 3600 }
      : route === "checkout"
        ? { limit: 8, windowSeconds: 600 }
        : { limit: 90, windowSeconds: 60 },
  );
  if (limited) return limited;
  try {
    const parsed = operation.safeParse({
      name: route,
      input: await request.json().catch(() => null),
    });
    if (!parsed.success)
      return response({ error: "Check the fields and try again." }, 400);
    const { name, input } = parsed.data;
    if (name === "create") {
      const id = randomBytes(16).toString("hex"),
        k = randomBytes(24).toString("hex");
      await action("create", id, { ...input, hash: hash(k) });
      return response({ id, k }, 201);
    }
    const { id } = input;
    if (name === "checkout") {
      const ask = await owner(id, input.k);
      if (!ask) return missing();
      if (ask.paid || ask.answer)
        return response(
          { error: "This link is already unlocked or answered." },
          409,
        );
      const back = `${siteUrl()}${path}/r/${id}?k=${input.k}`;
      const metadata = { product, ask_id: id };
      const window30 = Math.floor(Date.now() / 1800000);
      const session = await stripe().checkout.sessions.create(
        {
          mode: "payment",
          client_reference_id: id,
          metadata,
          payment_intent_data: { metadata },
          adaptive_pricing: { enabled: false },
          allow_promotion_codes: false,
          line_items: [
            {
              quantity: 1,
              price_data: {
                currency: "usd",
                unit_amount: price,
                product_data: { name: "Valentine link upgrade" },
              },
            },
          ],
          // Short-lived, so an invitation is rarely answered between opening checkout and paying.
          expires_at: (window30 + 2) * 1800 + 60,
          success_url: back + "&return=1&session_id={CHECKOUT_SESSION_ID}",
          cancel_url: back,
        },
        {
          idempotencyKey: `valentine-v2-${id}-${window30}`,
        },
      );
      if (!session.url) throw new Error();
      return response({ url: session.url });
    }
    let result;
    switch (name) {
      case "save": {
        const { theme, letter, questions, k } = input;
        result = await action(name, id, {
          hash: hash(k),
          theme,
          letter,
          questions,
        });
        break;
      }
      case "owner":
        result = await owner(id, input.k);
        break;
      default:
        result = await action(name, id, input);
    }
    if (!result) return missing();
    if (result === "locked")
      return response({ error: "Unlock this link first." }, 403);
    if (result === "answered")
      return response({ error: "This invitation already has an answer." }, 409);
    if (result === "refresh")
      return response(
        { error: "The invitation changed. Please reopen it." },
        409,
      );
    return response(result);
  } catch (error) {
    console.error("valentine", route, error);
    return response({ error: "Please try again shortly." }, 503);
  }
}
