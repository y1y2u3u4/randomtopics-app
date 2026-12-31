import assert from "node:assert/strict";
import { mock } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const cache = new Map();
const overrides = {
  "@supabase/supabase-js": {},
  "framer-motion": {
    motion: new Proxy({}, { get: (_, tag) => tag }),
    AnimatePresence: ({ children }) => children,
  },
};
const { FRIEND_PREDICTIONS_PLACEMENTS, isFriendPredictionsLive } = load("src/data/friendPredictions2027.ts");
const events = [];
const Card = load("src/components/FriendPredictions2027Card.tsx", {
  "@/lib/track": { track: (...args) => events.push(args) },
}).default;

// Title and H1 baselines from 3039bffd.
const pages = [
  ["/new-years-resolution-generator", "New Year's Resolution Generator: Random Ideas for 2027 (+ Funny)", "New Year's Resolution Generator"],
  ["/most-likely-to", "Most Likely To Questions Generator — Clean & Funny (Free)", "Most Likely To Questions"],
  ["/wavelength-game", "Wavelength Game Online — Free Spectrum Party Dial", "Wavelength Spectrum Game"],
];
assert.deepEqual([...FRIEND_PREDICTIONS_PLACEMENTS].sort(), pages.map(([path]) => path).sort());
assert.equal(isFriendPredictionsLive("/other", new Date("2027-01-05")), false);
mock.timers.enable({ apis: ["Date"] });
for (const [path, title, h1] of pages) {
  assert.equal(isFriendPredictionsLive(path, new Date("2026-12-31T00:00:00Z")), true);
  assert.equal(isFriendPredictionsLive(path, new Date("2027-01-15T23:59:59Z")), true);
  assert.equal(isFriendPredictionsLive(path, new Date("2027-01-16T00:00:00Z")), false);
  const route = load(`src/app${path}/page.tsx`, overrides, cache);
  assert.equal(route.revalidate, 3600);
  assert.equal(route.metadata.title.absolute, title);
  const page = path.slice(1).replaceAll("/", "-");
  for (const [date, live] of [["2026-12-31", true], ["2027-01-15", true], ["2027-01-16", false]]) {
    mock.timers.setTime(Date.parse(date));
    const body = renderToStaticMarkup(createElement(route.default));
    const headings = [...body.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gs)].map(([, text]) =>
      text.replace(/<[^>]+>/g, "").replaceAll("&#x27;", "'"));
    assert.deepEqual(headings, [h1], path);
    assert.equal(body.split("friendshipwrapped.com/2027-predictions-from-friends/").length - 1, live ? 1 : 0, path + " " + date);
    if (live) {
      const position = body.indexOf("utm_content=" + page);
      assert.ok(position > body.indexOf("</h1>") && position < body.search(/>Frequently asked questions</i), path);
    }
  }

  const html = renderToStaticMarkup(createElement(Card, { path })).replaceAll("&amp;", "&");
  assert.match(html, /<h2[^>]*>Let your friends predict your 2027<\/h2>/);
  assert.doesNotMatch(html, /<h1/);
  assert.ok(html.includes(">Send one link to the group chat. Each friend finishes “In 2027, you will finally…” and you open the answers.<"));
  assert.ok(html.includes(">Free, no sign-up. Made by the same team.<"));
  assert.ok(html.includes(`href="https://friendshipwrapped.com/2027-predictions-from-friends/?utm_source=randomtopics&utm_medium=crosspromo&utm_campaign=p27_newyear&utm_content=${page}"`));
  assert.match(html, /<a [^>]*target="_blank"[^>]*rel="noopener"[^>]*>Get my link<\/a>/);
  const link = Card({ path }).props.children.find((child) => child.type === "a");
  link.props.onClick();
  assert.deepEqual(events.splice(0), [["friend_predictions_click", { page }]]);
}
mock.timers.reset();
console.log("Friend predictions 2027: 3 placements, UTC boundaries, title/H1, SSR copy, UTM and clicks passed");
