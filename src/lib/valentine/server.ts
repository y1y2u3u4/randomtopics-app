import "server-only";
import { createHmac } from "node:crypto";
import type Stripe from "stripe";
import { database } from "@/lib/speech/server";
import { z } from "zod";
import { answers, themes, type Owner } from "./model";

export const price = 299;
export const priceLabel = `$${(price / 100).toFixed(2)}`;
export const product = "randomtopics_valentine";
export const idSchema = z.string().regex(/^[a-f0-9]{32}$/);
export const credentials = z.object({
  id: idSchema,
  k: z.string().regex(/^[a-f0-9]{48}$/),
});
const line = (limit: number) =>
  z
    .string()
    .trim()
    .max(limit)
    .regex(/^[^\r\n\u2028\u2029]*$/);
const questions = z.array(line(120).min(1)).max(3);
const schemas = {
  create: z.strictObject({
    from: line(40).min(1),
    to: line(40).min(1),
    mode: z.enum(["valentine", "galentine", "friend"]),
    theme: z.enum([themes[0], themes[1]]),
    message: line(120),
  }),
  open: z.strictObject({ id: idSchema }),
  answer: z
    .strictObject({
      id: idSchema,
      answer: z.enum(answers),
      dodges: z.number().int().min(0).max(3),
      reply: z.string().trim().max(200),
      questions,
      choices: z.array(z.enum(["Yes", "No"])).max(3),
    })
    .refine(
      (x) =>
        x.answer === "yes" ||
        (!x.reply && !x.choices.length && !x.questions.length),
    ),
  owner: credentials.strict(),
  checkout: credentials.strict(),
  save: credentials
    .extend({
      theme: z.enum(themes),
      letter: z.string().trim().max(600),
      questions,
    })
    .strict(),
};
export const operation = z.discriminatedUnion("name", [
  z.object({ name: z.literal("create"), input: schemas.create }),
  z.object({ name: z.literal("open"), input: schemas.open }),
  z.object({ name: z.literal("answer"), input: schemas.answer }),
  z.object({ name: z.literal("owner"), input: schemas.owner }),
  z.object({ name: z.literal("checkout"), input: schemas.checkout }),
  z.object({ name: z.literal("save"), input: schemas.save }),
]);
export function hash(k: string) {
  return createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY!)
    .update("valentine-v1:" + k)
    .digest("hex");
}
export async function action(
  name: keyof typeof schemas | "grant",
  id: string,
  data: object,
) {
  const result = await database().rpc("valentine_action", {
    p_action: name,
    p_id: id,
    p_data: data,
  });
  if (result.error) throw result.error;
  return result.data;
}
/** Unlocks the ask a paid Checkout session belongs to. Shared by the webhook and the return page; replays are no-ops. */
export async function settle(session: Stripe.Checkout.Session, livemode: boolean) {
  const id = session.metadata?.ask_id;
  if (
    session.metadata?.product !== product ||
    !id ||
    !idSchema.safeParse(id).success ||
    session.client_reference_id !== id ||
    session.livemode !== livemode ||
    session.mode !== "payment" ||
    session.payment_status !== "paid" ||
    session.currency !== "usd" ||
    session.amount_total !== price ||
    !session.id
  )
    return;
  await action("grant", id, { session: session.id });
}
export async function owner(id: string, k: string): Promise<Owner | null> {
  if (!credentials.safeParse({ id, k }).success) return null;
  return action("owner", id, { hash: hash(k) });
}
