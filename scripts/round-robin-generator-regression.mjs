// Regression suite for /round-robin-generator (2026-12-31):
//  1. Circle-Method algorithm correctness across N=2..32 (even & odd, single & double):
//     - Zero self-matches, zero duplicate pairs in single, every team plays N-1 matches per leg
//     - Odd counts: N rounds per leg, 1 BYE/round, every team gets exactly 1 BYE/leg
//     - Double round robin: 2x rounds & matches, every ordered (home, away) pair exact once
//  2. Live standings sorting, custom scoring rules, CSV export (zero watermark), URL share codec
//  3. SEO/GEO + Mediavine guardrails, exact 55c title, default-muted audio, 3-card Play Next,
//     sitemap, adPublicPaths, EN_ONLY_PATHS, llms.txt & global tool registry wiring.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap } from "./lib/assert-sitemap.mjs";

const read = (p) => readFileSync(p, "utf8");
const rr = load("src/lib/roundRobin.ts");
const pageMod = load("src/app/round-robin-generator/page.tsx");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const { NEXT_STEPS } = load("src/data/nextCards.ts");
const { EN_ONLY_PATHS } = load("src/i18n/config.ts");
const sitemap = load("src/app/sitemap.ts").default();
const PATH = "/round-robin-generator";

// 1. Circle-Method mathematical verification for every N in [2..32] ---------
for (let n = 2; n <= 32; n++) {
  const teams = Array.from({ length: n }, (_, i) => `Team ${i + 1}`);
  const isOdd = n % 2 === 1;
  const expectedSingleRounds = isOdd ? n : n - 1;
  const expectedSingleMatches = (n * (n - 1)) / 2;

  const single = rr.generateRoundRobinSchedule(teams, {
    format: "single",
    courtEnabled: true,
    courtLabel: "Court",
    courtCount: 4,
  });

  assert.equal(single.teamCount, n, `single teamCount N=${n}`);
  assert.equal(single.isOdd, isOdd, `single isOdd N=${n}`);
  assert.equal(single.totalRounds, expectedSingleRounds, `single rounds N=${n}`);
  assert.equal(single.totalMatches, expectedSingleMatches, `single matches N=${n}`);
  assert.equal(single.matchesPerTeam, n - 1, `single matchesPerTeam N=${n}`);

  const unorderedPairs = new Set();
  const teamAppearances = new Array(n).fill(0);
  const byeCounts = new Array(n).fill(0);

  for (const rd of single.rounds) {
    assert.equal(rd.leg, 1);
    const seenInRound = new Set();
    if (isOdd) {
      assert.ok(rd.bye !== null && rd.bye >= 0 && rd.bye < n, `odd N=${n} R${rd.round} must have valid BYE`);
      byeCounts[rd.bye] += 1;
      seenInRound.add(rd.bye);
    } else {
      assert.equal(rd.bye, null, `even N=${n} R${rd.round} must have no BYE`);
    }

    for (const m of rd.matches) {
      assert.notEqual(m.home, m.away, `no self-match N=${n}`);
      assert.ok(!seenInRound.has(m.home), `team ${m.home} plays twice in R${rd.round} N=${n}`);
      assert.ok(!seenInRound.has(m.away), `team ${m.away} plays twice in R${rd.round} N=${n}`);
      seenInRound.add(m.home);
      seenInRound.add(m.away);
      teamAppearances[m.home] += 1;
      teamAppearances[m.away] += 1;

      const pairKey = m.home < m.away ? `${m.home}-${m.away}` : `${m.away}-${m.home}`;
      assert.ok(!unorderedPairs.has(pairKey), `duplicate pairing ${pairKey} in single N=${n}`);
      unorderedPairs.add(pairKey);
      assert.match(m.court, /^Court [1-4]$/);
    }
    assert.equal(seenInRound.size, n, `every team accounted for in R${rd.round} N=${n}`);
  }

  assert.equal(unorderedPairs.size, expectedSingleMatches, `all unordered pairs covered N=${n}`);
  for (let i = 0; i < n; i++) {
    assert.equal(teamAppearances[i], n - 1, `team ${i} plays exactly N-1 matches N=${n}`);
    assert.equal(byeCounts[i], isOdd ? 1 : 0, `team ${i} bye count N=${n}`);
  }

  // Double Round Robin: 2x rounds & matches, every ordered (home, away) exact once
  const dbl = rr.generateRoundRobinSchedule(teams, { format: "double" });
  assert.equal(dbl.totalRounds, expectedSingleRounds * 2, `double rounds N=${n}`);
  assert.equal(dbl.totalMatches, expectedSingleMatches * 2, `double matches N=${n}`);
  assert.equal(dbl.matchesPerTeam, (n - 1) * 2, `double matchesPerTeam N=${n}`);

  const orderedPairs = new Set();
  for (const rd of dbl.rounds) {
    for (const m of rd.matches) {
      const dirKey = `${m.home}->${m.away}`;
      assert.ok(!orderedPairs.has(dirKey), `duplicate ordered pair ${dirKey} in double N=${n}`);
      orderedPairs.add(dirKey);
    }
  }
  assert.equal(orderedPairs.size, n * (n - 1), `every ordered home/away pair covered N=${n}`);
}

// Edge cases: <2 teams returns empty schedule, >32 lines clamps cleanly with overLimitCount
assert.equal(rr.generateRoundRobinSchedule(["Solo"], { format: "single" }).totalMatches, 0);
const manyLines = Array.from({ length: 40 }, (_, i) => `${i + 1}. Squad ${i + 1}`).join("\n");
const parsedMany = rr.parseTeamLines(manyLines);
assert.equal(parsedMany.teams.length, 32);
assert.equal(parsedMany.overLimitCount, 8);
assert.equal(parsedMany.teams[0], "Squad 1");

// Reorder & deterministic shuffle
assert.deepEqual(rr.moveTeam(["A", "B", "C"], 2, 0), ["C", "A", "B"]);
const shuf1 = rr.shuffleTeams(["A", "B", "C", "D", "E"], 12345);
const shuf2 = rr.shuffleTeams(["A", "B", "C", "D", "E"], 12345);
assert.deepEqual(shuf1, shuf2);
assert.deepEqual([...shuf1].sort(), ["A", "B", "C", "D", "E"]);
console.log("PASS 1: Circle-Method verified exhaustively for N=2..32 (even/odd, single/double, BYE, Home/Away)");

// 2. Standings, Custom Scoring, CSV Export & Share Link Codec ---------------
const fourTeams = ["Alpha", "Beta", "Gamma", "Delta"];
const sched4 = rr.generateRoundRobinSchedule(fourTeams, { format: "single", courtEnabled: true, courtLabel: "Field", courtCount: 2 });
const scores = {};
// Alpha beats everyone (3-0, 2-1, 1-0 -> 9 pts, GF 6, GA 1, GD +5)
// Beta beats Gamma 4-0, loses to Alpha, draws Delta 1-1 -> 4 pts, GF 5, GA 4, GD +1
// Delta draws Beta 1-1, beats Gamma 1-0, loses to Alpha -> 4 pts, GF 2, GA 2, GD 0
// Gamma loses all -> 0 pts
for (const rd of sched4.rounds) {
  for (const m of rd.matches) {
    const pair = [m.home, m.away];
    const set = (a, b) => { scores[m.id] = { home: String(a), away: String(b) }; };
    if (pair[0] === 0 && pair[1] === 1) set(3, 0);
    else if (pair[0] === 1 && pair[1] === 0) set(0, 3);
    else if (pair[0] === 0 && pair[1] === 2) set(2, 1);
    else if (pair[0] === 2 && pair[1] === 0) set(1, 2);
    else if (pair[0] === 0 && pair[1] === 3) set(1, 0);
    else if (pair[0] === 3 && pair[1] === 0) set(0, 1);
    else if (pair[0] === 1 && pair[1] === 2) set(4, 0);
    else if (pair[0] === 2 && pair[1] === 1) set(0, 4);
    else if (pair[0] === 1 && pair[1] === 3) set(1, 1);
    else if (pair[0] === 3 && pair[1] === 1) set(1, 1);
    else if (pair[0] === 2 && pair[1] === 3) set(0, 1);
    else if (pair[0] === 3 && pair[1] === 2) set(1, 0);
  }
}

assert.equal(rr.countScoredMatches(sched4.rounds, scores), 6);
const standingsSoccer = rr.computeStandings(fourTeams, sched4.rounds, scores, rr.SCORING_PRESETS.soccer.rules);
assert.deepEqual(
  standingsSoccer.map((r) => [r.rank, r.team, r.pts, r.gd]),
  [
    [1, "Alpha", 9, 5],
    [2, "Beta", 4, 1],
    [3, "Delta", 4, 0],
    [4, "Gamma", 0, -6],
  ],
  "Soccer 3/1/0 standings & GD tiebreaker",
);

const standingsWin2 = rr.computeStandings(fourTeams, sched4.rounds, scores, rr.SCORING_PRESETS.win2.rules);
assert.equal(standingsWin2[0].pts, 6, "Win=2/Draw=0/Loss=0 gives 6 pts for 3 wins");
assert.equal(standingsWin2[1].pts, 2, "Win=2/Draw=0/Loss=0 ignores draw points");

const csv = rr.buildRoundRobinCsv({
  title: "Spring, Cup",
  teams: ["Alpha", "=Injected", "Gamma", "Delta"],
  schedule: sched4,
  scores,
  standings: standingsSoccer,
});
assert.ok(csv.includes('"Spring, Cup"'), "CSV escapes comma in title");
assert.ok(csv.includes("STANDINGS\r\nRank,Team,P,W,D,L,GF,GA,GD,Pts"), "CSV includes standings header");
assert.ok(csv.includes("SCHEDULE\r\nRound,Leg,Court,Home,Home Score,Away Score,Away,Bye"), "CSV includes schedule header");
assert.ok(csv.includes("'=Injected"), "CSV guards spreadsheet formula injection");
assert.ok(!/randomtopics\.app/i.test(csv), "CSV must be strictly watermark-free");

const encoded = rr.serializeRoundRobinShare({
  title: "Pickleball Night",
  teams: ["Maya", "Liam", "Chloe", "Noah", "Priya"],
  format: "double",
  courtEnabled: true,
  courtLabel: "Court",
  courtCount: 2,
  scoringPreset: "win2",
  rules: { win: 2, draw: 0, loss: 0 },
});
const decoded = rr.deserializeRoundRobinShare(encoded);
assert.deepEqual(decoded, {
  title: "Pickleball Night",
  teams: ["Maya", "Liam", "Chloe", "Noah", "Priya"],
  format: "double",
  courtEnabled: true,
  courtLabel: "Court",
  courtCount: 2,
  scoringPreset: "win2",
  rules: { win: 2, draw: 0, loss: 0 },
});
assert.equal(rr.deserializeRoundRobinShare("not-valid-base64!!!"), null);
console.log("PASS 2: Standings sorting, custom rules, zero-watermark CSV, and share URL codec");

// 3. SEO / GEO / Zero-Watermark / Mediavine / Site Wiring -------------------
const pageSrc = read("src/app/round-robin-generator/page.tsx");
const toolSrc = read("src/components/generators/RoundRobinGeneratorTool.tsx");
const canvasSrc = read("src/lib/roundRobinShareCanvas.ts");

const title = pageSrc.match(/const TITLE =\s*"([^"]+)"/)[1];
const desc = pageSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)[1];
assert.equal(title, "Free Round Robin Generator — No Sign-Up, Instant Export");
assert.equal(title.length, 55, `Title must be exactly 55 chars, got ${title.length}`);
assert.ok(desc.length >= 130 && desc.length <= 160, `Description length ${desc.length}`);
assert.match(desc, /round robin generator/i);
assert.match(desc, /schedule maker/i);

// Zero watermark & zero AI / network calls in canvas & tool
assert.ok(canvasSrc.includes("RR_POSTER_WIDTH = 1080") && canvasSrc.includes("RR_POSTER_HEIGHT = 1350"));
assert.doesNotMatch(canvasSrc, /randomtopics\.app/i, "1080x1350 PNG poster must have zero watermark");
assert.doesNotMatch(toolSrc, /randomtopics\.app/i, "Tool & print sheet must have zero watermark");
for (const [name, src] of [["lib", read("src/lib/roundRobin.ts")], ["canvas", canvasSrc], ["tool", toolSrc], ["page", pageSrc]]) {
  assert.doesNotMatch(src, /openrouter|openai|anthropic|fetch\(/i, `${name}: zero AI / zero network calls`);
  assert.doesNotMatch(src, /adsterra|popunder|highperformanceformat|profitableratecpm/i, `${name}: zero banned ad tokens`);
}

const html = renderToStaticMarkup(pageMod.default());
assert.match(html, /<h1\b[^>]*>[\s\S]*Free Round Robin[\s\S]*Generator &amp; Schedule Maker[\s\S]*<\/h1>/i);
assert.ok(html.includes('"@type":"WebApplication"') && html.includes('"@type":"FAQPage"'));
assert.ok(!/AggregateRating/i.test(html), "Zero AggregateRating");
assert.ok(!/noindex/i.test(html), "Zero noindex");
assert.ok(html.includes("mv-content"), "Mediavine semantic wrapper");
assert.ok(html.includes('data-round-robin-studio="true"'), "Studio renders in SSR");
assert.ok(html.includes('data-rr-standings="true"'), "Standings table renders in SSR");
assert.ok(html.includes('data-rr-rounds="true"'), "Rounds schedule renders in SSR");
assert.ok(html.includes('data-rr-preset="league-8"') && html.includes('data-rr-preset="odd-5"'), "Quick presets render in SSR");
assert.ok(html.includes('data-toy-sfx-toggle="round_robin_generator"'), "Sound toggle renders in SSR");
assert.ok(html.includes('aria-pressed="false"') && html.includes("Sound off"), "Audio defaults muted on SSR");
assert.ok(html.includes(`data-toy-play-next="${PATH}"`), "3-card Play Next bar renders in SSR");
assert.ok(html.includes('href="/bracket-maker"'), "Internal cross-link to /bracket-maker");

assert.ok(EN_ONLY_PATHS.has(PATH), "EN_ONLY_PATHS includes /round-robin-generator");
assert.ok(sitemap.some((e) => e.url === `https://randomtopics.app${PATH}`), "sitemap includes /round-robin-generator");
assert.ok(sitemap.every((e) => !/localhost|127\.0\.0\.1/i.test(e.url)), "sitemap has zero localhost");
assertSitemap(sitemap);
assert.ok(JSON.parse(read("src/data/adPublicPaths.json")).includes(PATH), "adPublicPaths.json includes /round-robin-generator");
assert.ok(read("public/llms.txt").includes(`https://randomtopics.app${PATH}`), "llms.txt includes /round-robin-generator");
assert.ok(read("public/llms.txt").includes("2026-12-31"), "llms.txt includes 2026-12-31 date");
assert.ok(RANDOM_GENERATORS.some((g) => g.href === PATH && !g.crossLinkOnly), "RANDOM_GENERATORS includes /round-robin-generator");
assert.ok(RELATED_TOOLS.some((t) => t.href === PATH), "RELATED_TOOLS includes /round-robin-generator");
assert.ok(NEXT_STEPS[PATH]?.next?.href === "/bracket-maker", "NEXT_STEPS configured");

const playNext = TOY_PLAY_NEXT[PATH];
assert.equal(playNext.length, 3, "TOY_PLAY_NEXT has 3 cards");
assert.ok(playNext.some((item) => item.href === "/bracket-maker"), "Play Next includes /bracket-maker");
for (const item of playNext) {
  assert.notEqual(item.href, PATH);
  assert.ok(existsSync(`src/app${item.href}/page.tsx`), `Play Next route exists: ${item.href}`);
}
console.log("PASS 3: SEO/GEO, exact 55c title, zero-watermark, Mediavine, Play Next & site wiring");
