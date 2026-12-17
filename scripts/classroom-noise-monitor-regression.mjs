import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = file => readFileSync(file, "utf8");
const sourceOnly = process.argv.includes("--source-only");
const load = sourceOnly ? null : (await import("./lib/load-typescript.mjs")).load;
const { classifyNoise, relativeDb, ambient, margins, addSession, emptyDay, score } =
  load ? load("src/lib/noise-monitor.ts") : await import("../src/lib/noise-monitor.ts");
const { pages, pathFor } = load ? load("src/data/noisePages.ts") : await import("../src/data/noisePages.ts");

const series = Array.from({ length: 51 }, (_, i) => ({ at: i * 100, db: -30 }));
const loud = (samples, delay = 3000) => classifyNoise(samples, -45, delay);
assert.equal(loud([]), false);
assert.equal(loud(series.slice(0, 2)), false, "dropped book");
assert.equal(loud(series.slice(0, 30), 100), false, "3s minimum");
assert.equal(loud(series.slice(0, 31)), true);
assert.equal(loud(series.slice(0, 50), 5000), false);
assert.equal(loud(series, 5000), true);
assert.equal(loud([series[0], series[50]]), false, "missing samples");
const reset = [...series.slice(0, 32), { at: 3200, db: -45 }];
assert.equal(loud(reset), false);
assert.equal(loud([...reset, ...series.slice(33)]), false);
assert.equal(relativeDb(new Float32Array([1, -1])), 0);
assert.equal(relativeDb(new Float32Array(64)), -90);
assert.equal(ambient([-55, -56, -10]), -55);
assert.ok(margins.silent < margins.whisper && margins.whisper < margins.group);
assert.deepEqual(score(48000, 60000, 60000), { percent: 80, count: 10, met: true });
assert.equal(score(47999, 60000, 60000).met, false);
assert.equal(score(30000, 30000, 60000).met, false);
const date = day => new Date(2026, 11, day, 12);
const first = addSession(emptyDay, date(17), 48000, true);
const repeat = addSession(first, date(17), 50000, true);
assert.equal(repeat.quiet, 98000);
assert.equal(repeat.streak, 1);
const next = addSession(repeat, date(18), 2000, false);
assert.equal(next.quiet, 2000);
assert.equal(addSession(next, date(18), 50000, true).streak, 2);
assert.equal(addSession(next, date(19), 50000, true).streak, 1);
assert.equal(addSession(first, date(19), 0, false).streak, 0);

const base = "/classroom-noise-monitor";
const spanish = "/es/medidor-de-ruido-en-el-aula";
const paths = [base, ...["animals", "monster", "fish", "christmas", "alarm"].map(key => base + "/" + key), spanish];
const tools = ["/classroom-timer", "/classroom-name-picker-wheel", "/teacher-warm-ups", "/classroom-packs"];
const shell = read("src/components/generators/GeneratorPageShell.tsx");
const template = read("src/components/noise/NoisePage.tsx");
const config = read("src/i18n/config.ts");
assert.ok(config.includes(`"${base}": "${spanish}"`));
assert.match(shell, /<h1[\s\S]*?heading\[0\][\s\S]*?heading\[1\]/);
assert.ok(shell.includes("<FaqSchema items={faq}"));
assert.ok(read("src/components/FaqSchema.tsx").includes('"@type": "FAQPage"'));
for (const token of ["canonical: pathFor(id)", "absolute: title", "page.h1.slice", "page.faq.map", "href: pathFor(key)", "alarm={id === \"alarm\"}"]) {
  assert.ok(template.includes(token), token);
}
for (const tool of tools) assert.ok(template.includes(`href: "${tool}"`));
for (const file of ["src/components/ClassroomToolLinks.tsx", "src/app/categories/[category]/page.tsx", "src/app/teacher-warm-ups/page.tsx"]) {
  assert.ok(read(file).includes(base), file);
}
for (const slug of ["classroom-timer", "classroom-packs"]) assert.ok(read(`src/app/${slug}/page.tsx`).includes("<ClassroomToolLinks"));
assert.ok(read("src/data/wheelTemplates.ts").split('slug: "classroom-name-picker-wheel"')[1].split("ogLine:")[0].includes(base));
const projector = ["NoiseMonitor", "Scene", "Report"].map(name => read(`src/components/noise/${name}.tsx`)).join("\n");
assert.match(projector, /ref=\{panel\} data-projector/);
assert.match(projector, /panel\.current\?\.requestFullscreen/);
assert.doesNotMatch(projector, /<[A-Z]\w*Ad\w*|<Ad[A-Z]|Mediavine|ToolSidebar|MediaRecorder|fetch\(|XMLHttpRequest|WebSocket|sendBeacon/);
assert.equal((projector.match(/getUserMedia\(/g) || []).length, 1);
assert.match(projector, /async function start\(\)[\s\S]+getUserMedia\(/);
assert.match(projector, /track => track.stop\(\)/);
assert.match(projector, /toDataURL\("image\/png"\)/);
assert.match(projector, /navigator\.clipboard\.writeText/);

assert.deepEqual(Object.keys(pages).map(pathFor).sort(), [...paths].sort());
for (const key of ["h1", "intro", "how", "tip"]) {
  assert.equal(new Set(Object.values(pages).map(page => page[key])).size, paths.length, key);
}
for (const [id, page] of Object.entries(pages)) {
  const path = pathFor(id);
  const entry = read(`src/app${path}/page.tsx`);
  assert.ok(entry.includes(`noiseMetadata("${id}")`) && entry.includes(`<NoisePage id="${id}"`));
  assert.ok((page.title || page.h1).length <= 60);
  assert.ok(page.faq.length >= (id === "es" || id === "main" ? 5 : 3));
  if (path !== spanish) assert.ok(read("src/app/sitemap.ts").includes(`"${path}"`));
  if (path !== spanish && path !== base) assert.ok(config.includes(`"${path}"`));
}
console.log("Noise monitor: signal, scoring, daily totals, 7 route sources and projector checks passed");

if (load) {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const sitemap = load("src/app/sitemap.ts").default();
  const origin = "https://randomtopics.app";
  const overrides = {
    "@/data/generators/registry": { generatorsFor: () => [] },
    "@/data/nextGenerator": { NEXT_GENERATORS: {} },
    "@/lib/semanticClasses": { getMainSemanticClassName: () => "" },
  };
  for (const name of ["Navbar", "Footer", "Breadcrumb", "ToolSidebar", "KeepPlaying", "TryNext", "NextGenerator", "subs/SubEntryFor"]) {
    overrides["@/components/" + name] = () => null;
  }
  const cache = new Map();
  for (const [id, page] of Object.entries(pages)) {
    const path = pathFor(id);
    const route = load(`src/app${path}/page.tsx`, overrides, cache);
    const html = renderToStaticMarkup(route.default());
    assert.equal(route.metadata.title.absolute, page.title || page.h1);
    assert.equal(route.metadata.alternates.canonical, path);
    const entries = sitemap.filter(e => e.url === origin + path);
    assert.equal(entries.length, 1, path);
    assert.deepEqual(entries[0].alternates.languages, route.metadata.alternates.languages);
    assert.equal(route.metadata.alternates.languages.es, [base, spanish].includes(path) ? origin + spanish : undefined);
    assert.equal(html.match(/<h1[^>]*>(.*?)<\/h1>/s)[1].replace(/<[^>]*>/g, ""), page.h1);
    const faq = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
      .map(m => JSON.parse(m[1])).find(item => item["@type"] === "FAQPage");
    assert.deepEqual(faq.mainEntity.map(q => [q.name, q.acceptedAnswer.text]), page.faq);
    for (const href of [...paths, ...tools]) if (href !== path) assert.ok(html.includes(`href="${href}"`), path + " -> " + href);
  }
  console.log("Noise monitor: 7 rendered pages, FAQ JSON-LD, alternates, links and sitemap passed");
}

// Drive the real event handlers with a deterministic audio clock, without a device.
if (load) {
  let index = 0;
  const slots = [];
  const react = {
    useEffect() {},
    useState(initial) {
      const slot = index++;
      if (!(slot in slots)) slots[slot] = initial;
      return [slots[slot], value => { slots[slot] = value; }];
    },
    useRef(initial) { return react.useState({ current: initial })[0]; },
  };
  const Monitor = load("src/components/noise/NoiseMonitor.tsx", { react }).default;
  const render = () => {
    index = 0;
    const nodes = [];
    function visit(node) {
      if (Array.isArray(node)) return node.forEach(visit);
      if (!node?.props) return;
      nodes.push(node);
      visit(node.props.children);
    }
    visit(Monitor({ es: false, alarm: true, initialTheme: "alarm" }));
    return nodes;
  };
  const press = label => render().find(node => node.type === "button" && [node.props.children].flat().includes(label)).props.onClick();
  let now = 0, stops = 0, cues = 0, requests = 0, volume = 0.0005, saved = "";
  let tick, grant;
  const track = { stop() { stops++; } };
  const mic = { getAudioTracks: () => [track], getTracks: () => [track] };
  class AudioContext {
    state = "running";
    currentTime = 0;
    resume() { return Promise.resolve(); }
    close() {}
    createAnalyser() { return { getFloatTimeDomainData: samples => samples.fill(volume) }; }
    createMediaStreamSource() { return { connect() {} }; }
    createOscillator() { return { frequency: {}, connect: node => node, start() { cues++; }, stop() {} }; }
    createGain() { return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; }
  }
  const mocks = {
    AudioContext,
    window: { AudioContext, setInterval(fn) { tick = fn; return 0; } },
    performance: { now: () => now },
    localStorage: { getItem: () => saved, setItem: (_, value) => { saved = value; } },
    navigator: { mediaDevices: { getUserMedia() {
      requests++;
      if (requests === 1) throw new DOMException("blocked", "NotAllowedError");
      if (requests === 2) return new Promise(resolve => { grant = resolve; });
      return mic;
    } } },
  };
  const originals = Object.getOwnPropertyDescriptors(globalThis);
  try {
    for (const [key, value] of Object.entries(mocks)) Object.defineProperty(globalThis, key, { value, configurable: true });
    const advance = n => { for (let i = 0; i < n; i++) { now += 100; tick(); } };
    render();
    assert.equal(requests, 0);
    await press("Start");
    assert.ok(render().some(node => node.props.role === "alert" && node.props.children.includes("denied")));
    const waiting = press("Start");
    press("Cancel");
    grant(mic);
    await waiting;
    assert.equal(stops, 1);
    render().filter(node => node.type === "select")[1].props.onChange({ target: { value: "60000" } });
    await press("Start");
    press("Calibrate");
    advance(30);
    volume = 0.1;
    advance(30);
    assert.equal(cues, 0);
    advance(15);
    assert.equal(cues, 1);
    volume = 0.0001;
    advance(1);
    volume = 0.1;
    advance(31);
    assert.equal(cues, 2);
    volume = 0.0001;
    advance(522);
    assert.equal(stops, 1, "calibration must pause countdown");
    advance(1);
    assert.equal(stops, 2);
    assert.equal(JSON.parse(saved).streak, 1);
    assert.equal(render().find(node => node.props.result).props.result.count, 10);
    console.log("Noise monitor: simulated permission, cancellation, calibration, chime, timer, report and release passed");
  } finally {
    for (const key of Object.keys(mocks)) {
      if (originals[key]) Object.defineProperty(globalThis, key, originals[key]);
      else delete globalThis[key];
    }
  }
}
