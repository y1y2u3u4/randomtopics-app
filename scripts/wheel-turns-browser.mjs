// Run against a local production build. No account, checkout or analytics requests.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || "playwright");
const origin = process.env.USAGE_BASE_URL || "http://127.0.0.1:4711";
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL });
try {
  for (const es of [false, true]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce" });
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin || url.pathname.startsWith("/api/")) return route.abort();
      return route.continue();
    });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "canShare", { value: () => false });
    });
    await page.goto(origin + (es ? "/es" : "") + "/spin-the-wheel?usage_qa=1", { waitUntil: "networkidle" });
    const spin = page.locator("button.btn-generate").first();
    const box = await spin.boundingBox();
    assert.ok(box && box.y + box.height <= 844);
    const players = page.getByLabel(es ? "Jugadores" : "Players", { exact: true });
    await players.selectOption("2");
    const quick = page.getByRole("button", { name: es ? "Sin animación" : "Quick pick" });
    for (let i = 0; i < 3; i++) {
      await (i ? quick : spin).tap();
      const round = Math.floor(i / 2) + 1, player = i % 2 + 1;
      const turn = es ? `Ronda ${round} · Jugador ${player}` : `Round ${round} · Player ${player}`;
      await page.getByText(turn, { exact: true }).waitFor({ timeout: 1500 });
      assert.equal(await page.locator('path[stroke="white"]').count(), 1);
    }
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: /PNG/ }).tap();
    assert.equal((await download).suggestedFilename(), "randomtopics.png");
    await players.selectOption("1");
    assert.equal(await page.getByText(/^(Next|Sigue): /).count(), 0);
    await page.close();
  }
  console.log("Wheel touch, reduced motion, quick pick, turns and PNG passed (en/es)");
} finally {
  await browser.close();
}
