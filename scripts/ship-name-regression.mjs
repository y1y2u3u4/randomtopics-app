import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

import { runInNewContext } from "node:vm";
import { createElement, act } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { assertSitemap } from "./lib/assert-sitemap.mjs";

const read = file => readFileSync(file, "utf8");
const { fold, offensive } = load("src/data/shipNames/filter.ts");
const { generate, contribution, limit, runs, readable } = load("src/data/shipNames/engine.ts");
const cases = "Mara+Aron, Ivy+Callum, Juno+Elias, Rowan+Tess, Felix+Odette, Nora+Silas, Theo+Maribel, Priya+Marcus, Kenji+Lucia, Beatrix+Hugo, Sable+Finch, Wren+August, Dmitri+Colette, Imani+Jasper, Soren+Fiona, Gideon+Violet, Talia+Bram, Oscar+Linnea, Cassian+Mirabel, Ezra+Penelope, Harlow+Quinn, Valentina+Roderick, Alexander+Josephine, Niamh+Declan, Yuki+Santiago, Phoebe+Tristan, Zadie+Conrad, Mikhail+Esme, Bo+Ada, Jo+Max, Kai+Eve, Ty+Liv, Al+Bea, Zoë+André, Renée+Tomás, Chloé+Björn, Mara+Aron+Ivy, Felix+Nora+Hugo, Juno+Theo+Wren, Talia+Silas+Beatrix".split(", ");
for (const bad of ["Ylen","Zrina","Ívty","Tyív","Yliv","Penezr","Ádr","Ábr","Awr","Auguwre","Axjo","Zadonrad"]) {
  assert.equal(readable(bad), false, bad);
}
for (const good of ["Bralia","Maron","Odelix","Tiv","Jax"]) assert.ok(readable(good), good);
const rejected = new Set("Ivty Tyiv Yliv Penezr Auguwre Axjo Zadonrad Ara Ala Oma Jani Sira Abe Wrejuneo Juwreo Fenogo Ivymaron".split(" "));
const snapshot = {};
for (const key of cases) {
  const names = key.split("+");
  const rows = generate(names).results;
  assert.ok(rows.length >= 3, key);
  if (names.length === 2) {
    const prefixes = rows.slice(0,5).filter(row => {
      const spans = runs(row.parts);
      const [a,b] = spans;
      return spans.length === 2 && names[a.source].toLowerCase().startsWith(a.text.toLowerCase()) &&
        names[b.source].toLowerCase().startsWith(b.text) && !names[b.source].toLowerCase().endsWith(b.text);
    });
    assert.ok(prefixes.length <= 1, key);
  }
  assert.deepEqual(rows, generate(names).results);
  assert.equal(new Set(rows.map(r => fold(r.name))).size, rows.length);
  if (names.length === 2) assert.equal(new Set(rows.slice(0,5).map(r => r.parts[0].sources[0])).size, 2, key);
  for (const [i,row] of rows.entries()) {
    assert.ok(!rejected.has(row.name) && readable(row.name), key + " " + row.name);
    assert.doesNotMatch(fold(row.name), /^(?:yl|zr)|(?:zr|dr|br|wr)$|vt|yiv|xj|nr/);
    if (names.length === 2 && names.every(n => n.length >= 4)) {
      const overlap = row.parts.some(p => p.sources.length > 1);
      assert.ok(row.name.length >= (overlap ? 4 : 5),key);
      for (const j of [0,1]) {
        const own = row.parts.filter(p => p.sources.length === 1 && p.sources[0] === j).map(p => p.text).join("");
        assert.ok(own && (/[aeiouy]/.test(fold(own)) || (overlap && /^[^aeiouy]+[aeiouy]/.test(fold(contribution(row.parts,j))))));
      }
    }
    if (names.length === 3) {
      const syllables = fold(row.name.replace(/([^aeiouyl])e$/, "$1")).match(/[aeiouy]+/g)?.length ?? 0;
      assert.ok(row.name.length <= 9 && syllables >= 2 && syllables <= 4, row.name);
    }
    assert.equal(row.parts.map(p => p.text).join(""), row.name);
    assert.ok(!names.map(fold).includes(fold(row.name)) && !offensive(row.name));
    assert.ok(!i || row.score <= rows[i-1].score);
    names.forEach((n,j) => {
      const piece = contribution(row.parts,j).toLowerCase();
      assert.ok(piece && n.toLowerCase().includes(piece), key);
    });
  }
  snapshot[key] = rows.slice(0,5).map(r => r.name);
  for (const [i, name] of snapshot[key].map(fold).entries()) {
    for (const other of snapshot[key].slice(i+1).map(fold)) {
      const [short,long] = name.length <= other.length ? [name,other] : [other,name];
      if (short.length === long.length) assert.ok([...short].filter((c,j) => c !== long[j]).length > 1,key);
      else for (let j = 0; j < long.length; j++) assert.notEqual(long.slice(0,j)+long.slice(j+1),short,key);
    }
  }
}
const path = "docs/ship-names-top5.json";
if (process.argv.includes("--write")) writeFileSync(path, JSON.stringify(snapshot,null,2)+"\n");
assert.deepEqual(snapshot, JSON.parse(readFileSync(path,"utf8")));
assert.equal(cases.length,40);
assert.equal(snapshot["Felix+Odette"][0],"Odelix");
assert.equal(snapshot["Talia+Bram"][0],"Bralia");
assert.equal(snapshot["Jo+Max"][0],"Jax");
assert.equal(snapshot["Ty+Liv"][0],"Tiv");
const shortNames = ["Bo","Ada"];
const nested = generate(shortNames).results.find(r => runs(r.parts).length === 3);
for (const lock of runs(nested.parts)) {
  const kept = generate(shortNames,"Blend",[],lock).results;
  assert.ok(kept.length && kept.every(r => r.name.toLowerCase().includes(lock.text.toLowerCase())));
}
const pair = ["Mara","Aron"];
const first = generate(pair).results[0];
assert.equal(first.name, "Maron");
assert.equal(first.parts.filter(p => p.sources.length === 2).map(p => p.text).join(""), "ar");
for (const source of [0,1]) {
  const text = contribution(first.parts, source);
  const locked = generate(pair, "Blend", [], {source,text}).results;
  assert.ok(locked.length > 1);
  assert.ok(locked.every(r => contribution(r.parts,source).toLowerCase() === text.toLowerCase()));
}
for (const input of [[],[""],["A"],["A"," "],Array(5).fill("A")]) assert.equal(generate(input).status,"missing");
for (const n of ["中","あ","한","Иван","نور","🌙","<img src=x>"]) {
  assert.equal(generate([n,"Ada"]).status,"latin");
  assert.ok(generate([n,"Ada"],"Tags").results.some(r => r.name === n + "/Ada"));
}
for (const n of ["Mara Smith","Mara-Lee","Mara’Lee","Mara'Lee"]) assert.equal(generate([n,"Aron"]).results[0].name,"Maron");
assert.equal(limit("é".repeat(41)).length,40);
assert.deepEqual(generate(["ab".repeat(40),"Ada"]), generate(["ab".repeat(20),"Ada"]));
assert.ok(generate(["Zoe\u0308","André"]).results.some(r => r.name.includes("ë")));
for (const start of ["Sh","Ch","Th","Ph","Qu","Ck","Ng"]) {
  for (const r of generate([start+"ana","Lily"]).results) {
    if (r.parts[0].sources[0] === 0) assert.ok(contribution(r.parts,0).toLowerCase().startsWith(start.toLowerCase()));
  }
}
const four = generate(["Mara","Aron","Ivy","Kenji"]).results;
assert.ok(four.length >= 5 && four.every(r => [0,1,2,3].every(i => contribution(r.parts,i))));
assert.ok(offensive("ShÍT") && !offensive("Cassian"));
assert.ok(!generate(["Shira","Kit"]).results.some(r => fold(r.name) === "shit"));
assert.equal(generate(pair,"Imagery").status,"words");
assert.ok(!generate(pair,"Imagery",["sh","ít"]).results.some(r => fold(r.name) === "shit"));
for (const [style,words,expected] of [
  ["Tags",["",""],["Mara/Aron","Mara x Aron","M/A","MA","#MaraxAron"]],
  ["Imagery",["moon","fox"],["Moonfox","Foxmoon","Fox & Moon","The Moon Fox"]],
]) {
  const rows = generate(pair,style,words).results;
  for (const name of expected) assert.ok(rows.some(r => r.name === name),name);
}
const {encodeShare, decodeShare, example} = load("src/data/shipNames/share.ts");
for (const [names,style,words] of [[pair,"Blend",["",""]],[["Zoë","André"],"Imagery",["moon","fox"]],[["月","星"],"Tags",["",""]]]) {
  const selection = {names,style,words,selected:generate(names,style,words).results.at(-1).name};
  assert.deepEqual(decodeShare(encodeShare(selection)),selection);
}
for (const bad of ["","#ship=%","#ship=null","#ship=[]",encodeShare({...example,selected:"invented"}),encodeShare({...example,names:["<a>","Aron"],selected:"Maron"})]) {
  assert.deepEqual(decodeShare(bad),example);
}
console.log("PASS 40 top fives, ranking, overlap, locks, filters, Unicode, four sources, styles and share validation");

const route = "/ship-name-generator";
const page = load("src/app/ship-name-generator/page.tsx");
assert.deepEqual(page.metadata.title,{absolute:"Ship Name Generator: Free, No Sign-Up"});
assert.equal(page.metadata.description,"Combine two to four names into ship names for couples, OTPs and OT3s. Ranked by how well they read. Copy or save a card. Free, no sign-up, no watermark.");
const image = { url: "/images/ship-name-generator/og.webp", width: 1200, height: 630,
  alt: "Maron, a ship name blended from Mara and Aron", type: "image/webp" };
assert.deepEqual(page.metadata.openGraph.images,[image]);
assert.equal(page.metadata.twitter.card,"summary_large_image");
assert.deepEqual(page.metadata.twitter.images,[image]);
assert.ok(existsSync("public" + image.url), image.url + " missing");
const html = renderToStaticMarkup(createElement(page.default));
assert.equal(html.match(/<h1[^>]*>(.*?)<\/h1>/s)[1].replace(/<[^>]+>/g,""),"Ship Name Generator");
assert.ok(html.includes('aria-label="Maron"') && html.includes("Mar from Mara") && html.includes("aron from Aron"));
assert.ok(html.includes("FAQPage") && html.includes('href="/pirate-name-generator"'));
const related = markup => markup.match(/<strong[^>]*>Related tools:<\/strong>(.*?)<\/p>/s)[1];
for (const slug of ["headcanon-generator","otp-prompt-generator","ship-tier-list","ship-dynamic-template"]) {
  assert.ok(related(html).includes('href="/'+slug+'"'));
  const oldPage = load("src/app/"+slug+"/page.tsx").default;
  const oldLinks = oldPage().props.related.map(r => r.href);
  const rendered = related(renderToStaticMarkup(createElement(oldPage)));
  assert.deepEqual([...rendered.matchAll(/href="([^"]+)"/g)].map(m => m[1]), [...oldLinks,route]);
}
const sitemap = load("src/app/sitemap.ts").default();
assertSitemap(sitemap);
assert.ok(sitemap.some(e => e.url === "https://randomtopics.app"+route));
assert.ok(read("public/llms.txt").includes("https://randomtopics.app"+route));
for (const file of ["src/data/adPublicPaths.json","src/i18n/config.ts","src/data/generators/registry.ts","src/data/nextGenerator.ts","src/data/relatedTools.ts"]) assert.ok(read(file).includes('"'+route+'"'));
console.log("PASS SSR, exact metadata and H1, OG file, FAQ, sitemap, registries and four reciprocal links");

const shared = {names:["Zoë","André"],words:["moon","fox"],style:"Imagery",selected:"Foxmoon"};
const fragment = encodeShare(shared);
const layout = read("src/app/layout.tsx");
for (const marker of ["gtag-init","scripts.mediavine.com"]) assert.ok(layout.indexOf("initial-history-guard") < layout.indexOf(marker));
const url = new URL("https://randomtopics.app"+route+fragment);
const events = new EventTarget();
const history = {state:{id:1},replaceState(state,_,path) {
  assert.equal(state,this.state);
  url.href = new URL(path,url).href;
}};
runInNewContext(load("src/lib/initialHistoryGuard.ts").initialHistoryGuardScript,{window:events,location:url,history,URL});
assert.equal(events.__rtShipFragment,fragment);
assert.equal(url.hash,"");
url.hash = "#examples";
events.dispatchEvent(new Event("hashchange"));
assert.equal(url.hash,"#examples");
url.hash = fragment;
events.dispatchEvent(new Event("popstate"));
assert.equal(url.hash,"");
const beforeSend = runInNewContext("("+layout.match(/window\.__rtUmamiBeforeSend = (function [\s\S]*?\n            });/)[1]+")",{window:events,location:url});
for (const name of ["ship_copy", undefined]) {
  const payload = beforeSend("event",{name,url:route+fragment,referrer:url.href+fragment});
  assert.equal(payload.url,route);
  assert.equal(payload.referrer,"");
}
const { Window } = await import("happy-dom");
const window = new Window({url:url.href});
Object.assign(globalThis,{window,document:window.document,location:window.location,localStorage:window.localStorage,sessionStorage:window.sessionStorage,Event:window.Event,IS_REACT_ACT_ENVIRONMENT:true});
const ga = [], usage = [];
window.gtag = (...args) => ga.push(args);
window.umami = {track:(...args) => usage.push(args)};
const {track, trackPageView} = load("src/lib/track.ts");
trackPageView();
const toolPath = "src/components/generators/ShipNames.tsx";
const actions = [...read(toolPath).matchAll(/\btrack\((.*?)\)/g)];
assert.equal(actions.length,6);
for (const [,call] of actions) {
  assert.match(call,/^(?:share \? "ship_share" : )?"ship_(copy|download|save|more|style|lock)"$/);
  for (const [name] of call.matchAll(/ship_\w+/g)) track(name);
}
assert.ok(ga.length >= 8 && usage.length >= 7);
assert.doesNotMatch(JSON.stringify([ga,usage]),/#|Mara|Aron|Arora|Maron/);
console.log("PASS pre-analytics fragment removal, Umami URL sanitization and action-only GA/Umami payloads");

const {createRoot} = await import("react-dom/client");
const Tool = load(toolPath).default;
let copied;
Object.defineProperty(globalThis,"navigator",{configurable:true,value:{userAgent:"test",clipboard:{writeText:async text => {copied=text;}}}});
const host = document.createElement("div");
document.body.append(host);
const root = createRoot(host);
const click = text => act(async () => {
  const button = [...host.querySelectorAll("button")].find(b => b.textContent.trim() === text);
  assert.ok(button,text);
  button.click();
});
try {
  await act(async () => root.render(createElement(Tool)));
  assert.equal(host.querySelectorAll("input").length,2);
  await click("Copy");
  assert.equal(copied,"Maron");
  const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,"value").set;
  const type = value => act(async () => {
    const input = host.querySelector("input");
    setValue.call(input,value);
    input.dispatchEvent(new window.Event("input",{bubbles:true}));
  });
  await type("Ivy");
  assert.notEqual(host.querySelector("li div[aria-label]").getAttribute("aria-label"),"Maron");
  await type("<img src=x>");
  await click("Tags");
  assert.ok(!host.querySelector("img") && host.textContent.includes("<img src=x>"));
  await click("Mara + Aron");
  const rows = () => [...host.querySelectorAll("li")];
  const select = (i) => act(async () => rows()[i].querySelector('button[aria-label^="Select "]').click());
  const actionLabels = () => [...host.querySelectorAll("button")].map(b => b.textContent);
  for (const label of ["Download PNG","Copy link"]) assert.equal(actionLabels().filter(t => t === label).length,1);
  assert.deepEqual([...rows()[1].querySelectorAll("button")].slice(1).map(b => b.textContent),["Copy","Save"]);
  await select(1);
  await click("Copy");
  assert.equal(copied,"Arora");
  await click("Copy link");
  assert.equal(decodeShare(new URL(copied).hash).selected,"Arora");
  await select(1);
  await click("Save");
  await click("Copy link");
  assert.equal(decodeShare(new URL(copied).hash).selected,"Maron");
  await click("on");
  assert.match(host.textContent,/Locked aron/);
  await click("Locked aron · Unlock ×");
  await click("Mar from Mara");
  assert.ok([...host.querySelectorAll("li")].every(li => /mar from mara/i.test(li.textContent)));
  await click("Locked Mar · Unlock ×");
  await click("More names");
  assert.equal(rows()[1].value,6);
  await select(1);
  await click("Copy");
  assert.equal(copied,generate(pair).results[5].name);
  await type("Ty");
  await act(async () => {
    const second = host.querySelectorAll("input")[1];
    setValue.call(second,"Liv");
    second.dispatchEvent(new window.Event("input",{bubbles:true}));
  });
  assert.equal(rows().length,3);
  assert.ok(!actionLabels().includes("More names"));
  await click("Juno + Theo + Wren");
  await click("+ Add a name");
  assert.equal(host.querySelectorAll("input").length,4);
  await click("Remove");
  await click("Remove");
  await click("Kenji + Lucia");
  await click("Imagery");
  assert.match(host.textContent,/Enter one word/);
  await click("Tags");
  assert.equal(location.hash,"");
  window.__rtShipFragment = fragment;
  await act(async () => root.render(createElement(Tool,{key:2})));
  await click("Copy");
  assert.equal(copied,shared.selected);
  assert.equal(location.hash,"");
  assert.equal(window.__rtShipFragment,undefined);
  Object.defineProperty(performance,"getEntriesByType",{configurable:true,value:() => [{type:"reload"}]});
  await act(async () => root.render(createElement(Tool,{key:3})));
  assert.deepEqual([...host.querySelectorAll("input")].map(input => input.value),["Zoë","moon","André","fox"]);
  await click("Copy");
  assert.equal(copied,shared.selected);
  delete performance.getEntriesByType;
  await act(async () => root.render(createElement(Tool,{key:4})));
  await click("Copy");
  assert.equal(copied,"Maron");
  assert.match(host.textContent,/Favorites on this device/);
  const tabStorage = globalThis.sessionStorage;
  try {
    Object.defineProperty(globalThis,"sessionStorage",{configurable:true,get() { throw new Error("Storage blocked"); }});
    window.__rtShipFragment = fragment;
    await act(async () => root.render(createElement(Tool,{key:5})));
    assert.equal(rows()[0].querySelector("div[aria-label]").getAttribute("aria-label"),shared.selected);
    Object.defineProperty(performance,"getEntriesByType",{configurable:true,value:() => [{type:"reload"}]});
    await act(async () => root.render(createElement(Tool,{key:6})));
    assert.equal(rows()[0].querySelector("div[aria-label]").getAttribute("aria-label"),"Maron");
  } finally {
    delete performance.getEntriesByType;
    Object.defineProperty(globalThis,"sessionStorage",{configurable:true,writable:true,value:tabStorage});
  }
  assert.doesNotMatch(JSON.stringify([ga,usage]),/#|Mara|Aron|Arora|Maron|Juno|Theo|Wren|Foxmoon|Zoë|André/);
  console.log("PASS DOM interactions, clipboard, saved favorites, lock, more, name count, style selection, short batches, reload recovery and blocked storage");
} finally {
  await act(async () => root.unmount());
  await window.happyDOM.close();
}

const { downloadCard, inks, paper } = load("src/data/shipNames/card.ts");
function luminance(hex) {
  return hex.slice(1).match(/../g).reduce((sum,pair,i) => {
    const c = parseInt(pair,16)/255;
    return sum + [0.2126,0.7152,0.0722][i] * (c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4);
  },0);
}
const contrast = Math.min(...inks.map(c => (luminance(paper)+.05)/(luminance(c)+.05)));
assert.ok(contrast >= 4.5);
const fills = [];
let fontsReady = false;
const stops = [];
const lines = [];
const ctx = {
  fillRect(x,y,w,h) {
    assert.ok(fontsReady);
    fills.push({x,y,w,h,color:this.fillStyle});
  },
  createLinearGradient: () => ({addColorStop: (_,color) => stops.push(color)}),
  measureText(text) { return {width:parseFloat(this.font.split(" ")[1]) * text.length * .65}; },
  fillText(text,x,y) {
    assert.ok(x >= 71.99 && x+this.measureText(text).width <= 1008.01);
    lines.push({text,x,y,color:this.fillStyle});
  },
};
const canvas = {getContext: () => ctx,toDataURL: type => type};
const link = {click() { assert.equal(this.download,"ship-name-card.png"); assert.equal(this.href,"image/png"); }};
globalThis.document = {fonts:{
  load: async () => { fontsReady = false; },
  get ready() { return Promise.resolve().then(() => { fontsReady = true; }); },
},createElement:tag => tag === "canvas" ? canvas : link};
globalThis.getComputedStyle = () => ({getPropertyValue: () => "sans-serif"});
for (const names of [pair,["Juno","Theo","Wren"],["W".repeat(40),"M".repeat(40),"Q".repeat(40),"X".repeat(40)]]) {
  const row = names === pair ? first : generate(names,"Tags").results[0];
  lines.length = 0;
  fills.length = 0;
  await downloadCard(row,names);
  assert.deepEqual([canvas.width,canvas.height],[1080,1350]);
  assert.deepEqual(fills.map(f => f.color),[...inks.slice(0,names.length),paper]);
  assert.equal(fills.reduce((total,f) => total+f.h,0),1350);
  assert.deepEqual(lines.slice(0,names.length).map(l => l.text),names);
  for (const [i,l] of lines.slice(0,names.length).entries()) {
    assert.equal(l.color,paper);
    assert.equal(l.x,72);
    assert.equal(l.y,fills[i].y+fills[i].h/2);
  }
  const band = lines.filter(l => l.y === 675);
  assert.equal(band.map(l => l.text).join(""),row.name);
  assert.equal(lines.length,band.length+names.length);
  assert.ok(band[0].x < 80);
}
assert.ok(stops.includes(inks[0]) && stops.includes(inks[1]));
console.log("PASS mock canvas 1080x1350, overlap, long names, no watermark, minimum ink contrast "+contrast.toFixed(2)+":1");
