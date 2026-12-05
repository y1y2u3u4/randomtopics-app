// G-07 (2026-12-02/randomtopics/fake-word-generator): /fake-word-generator regression.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { load } from './lib/load-typescript.mjs';
const { generateFakeWords, LENGTH_CHOICES } = load('src/lib/generators/fakeWords.ts');
const { WORDS } = load('src/lib/generators/words.ts');
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let checks = 0;
const test = (name, fn) => { fn(); checks++; console.log('PASS ' + name); };

test('deterministic per seed, unique, pronounceable', () => {
  const a = generateFakeWords({ syllables: 0, length: 'any' }, 50, 42);
  const b = generateFakeWords({ syllables: 0, length: 'any' }, 50, 42);
  assert.deepEqual(a, b);
  assert.equal(a.length, 50);
  assert.equal(new Set(a.map((w) => w.word)).size, 50);
  for (const w of a) assert.match(w.word, /^[A-Z][a-z]+$/);
});
test('syllable counts honoured', () => {
  for (const n of [1, 2, 3, 4]) {
    const r = generateFakeWords({ syllables: n, length: 'any' }, 30, n);
    assert.ok(r.length >= 20, `syllables ${n}`);
    for (const w of r) { assert.equal(w.syllables, n); assert.equal(w.hyphenated.split('·').length, n); }
  }
});
test('length ranges honoured', () => {
  for (const l of LENGTH_CHOICES) {
    const r = generateFakeWords({ syllables: 0, length: l.value }, 20, 7);
    assert.ok(r.length >= 10, l.value);
    for (const w of r) assert.ok(w.word.length >= l.min && w.word.length <= l.max, `${l.value} ${w.word}`);
  }
});
test('never returns a real word', () => {
  const real = new Set(WORDS.en.map((w) => w.w.toLowerCase()));
  for (let s = 0; s < 40; s++) for (const w of generateFakeWords({ syllables: 1, length: 'any' }, 50, s)) assert.ok(!real.has(w.word.toLowerCase()), w.word);
});
test('used words are excluded', () => {
  const first = generateFakeWords({ syllables: 2, length: 'any' }, 10, 5);
  const next = generateFakeWords({ syllables: 2, length: 'any' }, 10, 5, first.map((w) => w.word));
  for (const w of next) assert.ok(!first.some((f) => f.word === w.word));
});
test('wired into sitemap, registry, related tools, hreflang, llms', () => {
  assert.match(read('src/app/sitemap.ts'), /"fake-word-generator"/);
  assert.match(read('src/data/generators/registry.ts'), /href: "\/fake-word-generator"/);
  assert.match(read('src/data/relatedTools.ts'), /href: "\/fake-word-generator"/);
  assert.match(read('src/i18n/config.ts'), /"\/fake-word-generator"/);
  assert.match(read('public/llms.txt'), /randomtopics\.app\/fake-word-generator/);
  assert.match(read('src/data/adPublicPaths.json'), /"\/fake-word-generator"/);
});
test('page metadata and canonical', () => {
  const p = read('src/app/fake-word-generator/page.tsx');
  assert.match(p, /const PATH = "\/fake-word-generator"/);
  assert.match(p, /canonical: PATH/);
  assert.match(p, /openGraph:/);
});
test('PR #284 guardrail: random-word-generator keeps Wave-6 CTR title and fake-word inlink', () => {
  const p = read('src/app/random-word-generator/page.tsx');
  assert.match(p, /const TITLE = `Random Word Generator — Free 1–50 Words \(\$\{WORDS\.en\.length\}\+ & Filters\)`;/);
  assert.match(p, /href: "\/fake-word-generator"/);
});
console.log(`${checks} checks passed`);
