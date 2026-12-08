import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const { privacyPolicy } = load("src/data/privacyPolicy.ts");

function flattenText(paragraphs) {
  return paragraphs
    .map((p) =>
      typeof p === "string"
        ? p
        : p.map((part) => (typeof part === "string" ? part : part.label)).join(""),
    )
    .join(" ");
}

function collectLinks(paragraphs) {
  const links = [];
  for (const p of paragraphs) {
    if (typeof p === "string") continue;
    for (const part of p) {
      if (typeof part !== "string") links.push(part.href);
    }
  }
  return links;
}

const REQUIRED_LINKS = [
  "https://www.mediavine.com/ad-partners/",
  "https://optout.networkadvertising.org/",
  "https://optout.aboutads.info/",
  "https://www.youronlinechoices.eu/",
];

assert.equal(privacyPolicy.en.updated, "Last updated: December 9, 2026");
assert.equal(privacyPolicy.es.updated, "Última actualización: 9 de diciembre de 2026");

for (const [locale, expectedTitle] of [
  ["en", "Mediavine Programmatic Advertising"],
  ["es", "Publicidad programática de Mediavine"],
]) {
  const copy = privacyPolicy[locale];
  const adsSection = copy.sections.find((s) => s.id === "ads");
  assert.ok(adsSection, `${locale}: existing ads section must remain intact`);

  const mvSection = copy.sections.find((s) => s.id === "mediavine");
  assert.ok(mvSection, `${locale}: mediavine section must exist`);
  assert.equal(mvSection.title, expectedTitle);

  const text = flattenText(mvSection.paragraphs);
  const links = collectLinks(mvSection.paragraphs);

  for (const requiredUrl of REQUIRED_LINKS) {
    assert.ok(
      links.includes(requiredUrl),
      `${locale}: mediavine section must link to ${requiredUrl}`,
    );
  }

  for (const term of ["Mediavine", "GDPR", "CCPA", "CPRA", "IP"]) {
    assert.ok(text.includes(term), `${locale}: mediavine section must mention ${term}`);
  }
}

const enText = flattenText(privacyPolicy.en.sections.find((s) => s.id === "mediavine").paragraphs);
assert.match(enText, /interest-based/i);
assert.match(enText, /programmatic/i);
assert.match(enText, /cookies/i);
assert.match(enText, /pixels/i);

const esText = flattenText(privacyPolicy.es.sections.find((s) => s.id === "mediavine").paragraphs);
assert.match(esText, /basada en intereses/i);
assert.match(esText, /programática/i);
assert.match(esText, /cookies/i);
assert.match(esText, /píxeles/i);

const componentSource = readFileSync("src/components/PrivacyPolicy.tsx", "utf8");
assert.ok(componentSource.includes('target="_blank"'), "PrivacyPolicy links must open in new tab");
assert.ok(
  componentSource.includes('rel="noopener noreferrer"'),
  "PrivacyPolicy external links must set rel=noopener noreferrer",
);
assert.ok(
  componentSource.includes("mv-content mv-content-privacy"),
  "PrivacyPolicy must preserve Mediavine semantic main classes",
);

const adsTxtLines = readFileSync("public/ads.txt", "utf8").trimEnd().split("\n").length;
assert.equal(adsTxtLines, 154, "public/ads.txt must keep all 154 lines intact");

const layoutSource = readFileSync("src/app/layout.tsx", "utf8");
assert.ok(
  layoutSource.includes("51520d4c-"),
  "Mediavine Script Wrapper must remain intact in src/app/layout.tsx",
);

console.log(
  "PASS: Mediavine privacy policy disclosure (EN + ES), required partner/opt-out links, GDPR/CCPA/CPRA rights, updated date, semantic classes, wrapper and 154-line ads.txt verified.",
);
