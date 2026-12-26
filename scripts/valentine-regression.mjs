import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { Window } from "happy-dom";
import { act, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextRequest } from "next/server.js";
import { load } from "./lib/load-typescript.mjs";

const path = "/will-you-be-my-valentine";
const window = new Window({
  url: "https://example.test" + path,
  settings: {
    disableJavaScriptEvaluation: true,
    disableJavaScriptFileLoading: true,
    disableCSSFileLoading: true,
  },
});
const { document } = window;
Object.assign(globalThis, {
  window,
  document,
  sessionStorage: window.sessionStorage,
  IS_REACT_ACT_ENVIRONMENT: true,
});
const { createRoot } = await import("react-dom/client");
const overrides = Object.fromEntries(
  [
    "Navbar",
    "Footer",
    "Breadcrumb",
    "subs/SubEntryFor",
    "KeepPlaying",
    "NextGenerator",
    "TryNext",
    "TryOneMoreBar",
    "ToolSidebar",
  ].map((name) => ["@/components/" + name, () => null]),
);
const page = load("src/app" + path + "/page.tsx", overrides);
const container = document.createElement("div");
container.innerHTML = renderToStaticMarkup(page.default());
assert.equal(
  page.metadata.title.absolute,
  "Will You Be My Valentine? Website & Link Maker (Yes or No)",
);
assert.equal(
  page.metadata.description,
  'Make a free "Will you be my Valentine?" link in 30 seconds: type two names, send it, and watch them pick yes or no. Playful No button, cute result card, friend and Galentine versions.',
);
assert.equal(
  container.querySelector("h1").textContent,
  "Will You Be My Valentine? Make a Link",
);
assert.equal(
  container.querySelector("header p").textContent,
  'Type two names, get a "will you be my Valentine" link in 30 seconds, and send it — they open an envelope, answer yes or no, and you see their answer.',
);
const faq = [...container.querySelectorAll("article h3 + p")].map((p) => [
  p.previousElementSibling.textContent,
  p.textContent,
]);
const schema = [...container.querySelectorAll("script")]
  .map((s) => JSON.parse(s.textContent))
  .find((s) => s["@type"] === "FAQPage");
assert.deepEqual(
  schema.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]),
  faq,
);
assert.equal(faq.length, 6);
assert.equal(
  createHash("sha256").update(JSON.stringify(faq)).digest("hex"),
  "fba9a211a0fdba1f2bcb04179145824a0ce7dc8c19d01bd6f9be606a4c23255c",
);
assert.deepEqual(
  load("src/app/sitemap.ts")
    .default()
    .map((x) => new URL(x.url).pathname)
    .filter((x) => x.includes(path)),
  [path],
);
console.log(
  "PASS metadata, heading, opening line, exact visible FAQ = FAQPage, English sitemap",
);
const { GET } = load("src/app" + path + "/card/route.tsx");
for (const suffix of ["", "?sealed=1"]) {
  const image = GET(new Request("https://example.test/card" + suffix));
  const bytes = Buffer.from(await image.arrayBuffer());
  assert.equal(bytes.subarray(1, 4).toString(), "PNG");
  assert.equal(bytes.readUInt32BE(16), 1200);
  assert.equal(bytes.readUInt32BE(20), 630);
}
const { proxy } = load("src/proxy.ts");
for (const kind of ["r", "v"]) {
  const share = load("src/app" + path + "/" + kind + "/[id]/page.tsx");
  assert.equal(share.metadata.robots.index, false);
  if (kind === "v") {
    const preview = "Someone has a question for you 💌";
    assert.deepEqual(share.metadata.openGraph, {
      title: preview,
      description: preview,
      images: ["https://randomtopics.app" + path + "/card?sealed=1"],
    });
  } else
    await assert.rejects(
      share.default({
        params: { id: "a".repeat(32) },
        searchParams: { k: "invalid" },
      }),
      /404/,
    );
  const res = proxy(
    new NextRequest(
      "https://example.test" + path + "/" + kind + "/id?k=private",
    ),
  );
  assert.equal(res.headers.get("Vercel-CDN-Cache-Control"), null);
  assert.equal(res.headers.get("Cache-Control"), "private, no-store");
}
console.log(
  "PASS generic OG, noindex, invalid key 404 and private cache headers",
);
process.env.SUPABASE_SERVICE_ROLE_KEY = "test";
const sessions = [];
const server = load("src/lib/speech/server.ts");
const route = load("src/app/api/valentine/[action]/route.ts", {
  "@/lib/speech/server": {
    ...server,
    database: () => ({
      rpc: async (_, args) => ({
        data: args.p_action === "owner" ? { paid: false } : true,
      }),
    }),
  },
  "@/lib/speech/billing": {
    siteUrl: () => window.location.origin,
    stripe: () => ({
      checkout: {
        sessions: {
          create: async (input) => {
            sessions.push(input);
            return { url: "#checkout-" + sessions.length };
          },
        },
      },
    }),
  },
});
const answers = [];
const saves = [];
globalThis.fetch = async (url, init) => {
  const action = url.split("/").pop();
  if (action === "save") saves.push(JSON.parse(init.body));
  if (action === "open")
    return Response.json({
      from: "Alex",
      to: "River",
      mode: "valentine",
      message: "<b>plain</b>",
      letter: "",
      questions: [],
      theme: "Classic Red",
    });
  if (action === "answer") {
    answers.push(JSON.parse(init.body));
    return Response.json({ date: "2026-01-01" });
  }
  return route.POST(new Request(new URL(url, window.location.href), init), {
    params: { action },
  });
};
const root = createRoot(
  document.body.appendChild(document.createElement("div")),
);
const query = (s) => document.querySelector(s);
const button = (text) =>
  [...document.querySelectorAll("button")].find((b) =>
    b.textContent.includes(text),
  );
async function change(input, value) {
  await act(async () => {
    Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(input),
      "value",
    ).set.call(input, value);
    input.dispatchEvent(
      new window.Event(input.tagName === "SELECT" ? "change" : "input", {
        bubbles: true,
      }),
    );
  });
}
const Maker = load("src/components/valentine/Maker.tsx").default;
for (const selector of ["select", "textarea", "details div input"]) {
  await act(async () =>
    root.render(createElement(Maker, { key: selector, price: "$2.99" })),
  );
  await change(query("input"), "Alex");
  await change(query("label:nth-child(2) input"), "River");
  assert.ok(
    document.body.textContent.includes("River, will you be my Valentine?"),
  );
  assert.ok(button("Create my link") && !button("$2.99"));
  await act(async () => query("summary").click());
  await change(query(selector), selector === "select" ? "Midnight" : "Coffee?");
  const pay = button("$2.99 once");
  assert.ok(pay && !pay.disabled);
  const before = sessions.length;
  await act(async () => pay.click());
  assert.equal(sessions.length, before + 1, document.body.textContent);
  const session = sessions.at(-1);
  assert.equal(session.mode, "payment");
  assert.equal(session.line_items[0].price_data.unit_amount, 299);
  assert.equal(session.metadata.ask_id, session.client_reference_id);
  assert.ok(
    session.success_url.includes(
      path + "/r/" + session.client_reference_id + "?k=",
    ),
  );
  assert.equal(window.location.hash, "#checkout-" + sessions.length);
  console.log(
    "PASS paid " + selector + " → enabled $2.99 → Stripe session → navigation",
  );
}
await act(async () =>
  root.render(createElement(Maker, { key: "free", price: "$2.99" })),
);
await change(query("input"), "Alex");
await change(query("label:nth-child(2) input"), "River");
await act(async () => button("Create my link").click());
assert.equal(sessions.length, 3);
assert.match(query("input").value, /\/v\/[a-f0-9]{32}$/);
assert.match(query("a").href, /\/r\/[a-f0-9]{32}\?k=[a-f0-9]{48}$/);
assert.ok(button("Copy link") && button("$2.99 once"));
console.log("PASS free button creates two distinct links without checkout");
const events = [];
const Status = load("src/components/valentine/Status.tsx", {
  "@/lib/track": { track: (...args) => events.push(args) },
}).default;
const success = new URL(sessions[0].success_url);
assert.ok(sessions[0].success_url.endsWith("&session_id={CHECKOUT_SESSION_ID}"));
const ttl = sessions[0].expires_at - Date.now() / 1000;
assert.ok(ttl > 1800 && ttl <= 3660, "Stripe needs at least 30 minutes");
const keys = {
  id: sessions[0].metadata.ask_id,
  k: success.searchParams.get("k"),
};
const initial = {
  theme: "Classic Red",
  letter: "",
  extra_questions: [],
  open_count: 0,
};
const renderStatus = (paid) =>
  act(async () =>
    root.render(
      createElement(Status, {
        initial: { ...initial, paid },
        price: "$2.99",
        keys,
        returning: true,
        key: String(paid),
      }),
    ),
  );
await renderStatus(false);
assert.ok(document.body.textContent.includes("Waiting for payment"));
assert.equal(saves.length, 0);
assert.equal(events.length, 0);
await renderStatus(true);
assert.deepEqual(saves, [
  { ...keys, theme: "Midnight", letter: "", questions: [] },
]);
assert.deepEqual(events, [["val_paid"]]);
assert.equal(sessionStorage.getItem("val-draft-" + keys.id), null);
assert.ok(button("Save changes"));
console.log(
  "PASS return URL alone cannot grant, confirmed owner saves selected style once",
);
const renderAnswered = (key) =>
  act(async () =>
    root.render(
      createElement(Status, {
        initial: { ...initial, paid: true, answer: "yes", answered_at: "2026-01-01" },
        price: "$2.99",
        keys,
        returning: true,
        key,
      }),
    ),
  );
sessionStorage.setItem(
  "val-draft-" + keys.id,
  JSON.stringify({ theme: "Midnight", letter: "", questions: [] }),
);
window.history.replaceState(null, "", "?k=x&return=1&session_id=cs_test");
await renderAnswered("answered");
assert.ok(document.body.textContent.includes("refund it"));
assert.ok(!document.body.textContent.includes("Unlocked"));
assert.equal(saves.length, 1);
assert.equal(window.location.search, "?k=x");
// A buyer whose upgrade was used and answered later must not be told to ask for a refund.
await renderAnswered("answered-later");
assert.ok(!document.body.textContent.includes("refund it"));
console.log("PASS answered while paying: no false unlock, refund path shown once");
const storage = globalThis.sessionStorage;
globalThis.sessionStorage = {
  setItem() {
    throw new Error("unavailable");
  },
  getItem() {
    throw new Error("unavailable");
  },
};
await act(async () =>
  root.render(
    createElement(Status, {
      initial: { ...initial, paid: false },
      price: "$2.99",
      keys,
      returning: false,
      key: "storage",
    }),
  ),
);
await act(async () => button("$2.99 once").click());
assert.equal(window.location.hash, "#checkout-4");
globalThis.sessionStorage = storage;
console.log("PASS blocked browser storage still reaches checkout");
const Recipient = load("src/components/valentine/Recipient.tsx").default;
for (const type of ["touch", "mouse", "keyboard"]) {
  await act(async () =>
    root.render(createElement(Recipient, { id: "fixture", key: type })),
  );
  await act(async () => button("Open envelope").click());
  assert.ok(document.body.textContent.includes("<b>plain</b>"));
  const no = button("No");
  if (type !== "keyboard") {
    const positions = new Set();
    for (let i = 0; i < 3; i++) {
      await act(async () =>
        no.dispatchEvent(
          new window.PointerEvent(
            type === "mouse" ? "pointerover" : "pointerdown",
            { pointerType: type, bubbles: true },
          ),
        ),
      );
      if (type === "touch")
        await act(async () =>
          no.dispatchEvent(
            new window.MouseEvent("click", { bubbles: true, detail: 1 }),
          ),
        );
      positions.add(no.style.transform);
    }
    assert.equal(positions.size, 3);
    const last = no.style.transform;
    await act(async () =>
      no.dispatchEvent(
        new window.PointerEvent(
          type === "mouse" ? "pointerover" : "pointerdown",
          { pointerType: type, bubbles: true },
        ),
      ),
    );
    assert.equal(no.style.transform, last);
  }
  no.focus();
  await act(async () =>
    no.dispatchEvent(
      new window.MouseEvent("click", {
        bubbles: true,
        detail: type === "keyboard" ? 0 : 1,
      }),
    ),
  );
  assert.equal(answers.at(-1).answer, "no");
  assert.equal(answers.at(-1).dodges, type === "keyboard" ? 0 : 3);
  assert.ok(document.body.textContent.includes("Make your own"));
  console.log("PASS No " + type);
}
assert.equal(answers.length, 3);
await act(async () =>
  root.render(createElement(Recipient, { id: "fixture", key: "yes" })),
);
await act(async () => button("Open envelope").click());
await act(async () => button("Yes").click());
await act(async () => {
  for (const select of document.querySelectorAll("select")) {
    select.value = "Yes";
    select.dispatchEvent(new window.Event("change", { bubbles: true }));
  }
});
await act(async () => button("Send my Yes").click());
assert.equal(answers.at(-1).answer, "yes");
assert.ok(!document.body.textContent.includes("dodged"));
const next = [...document.querySelectorAll("a")].find((a) =>
  a.textContent.includes("best friend"),
);
assert.equal(next.getAttribute("href"), path + "#friend");
window.location.hash = "#friend";
await act(async () =>
  root.render(createElement(Maker, { price: "$2.99", key: "friend" })),
);
assert.equal(
  document.querySelector('[aria-pressed="true"]').textContent,
  "Just friends",
);
console.log("PASS Yes ends with a link to make one for a friend");
await act(async () => root.unmount());
await window.happyDOM.close();
console.log("PASS 11 groups");
