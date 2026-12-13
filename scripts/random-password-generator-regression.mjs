// Regression test for /random-password-generator (Item #1363):
// Verifies strict Web Crypto unbiased rejection sampling (zero Math.random),
// Random Characters mode (8–64, charsets guaranteed >=1 each, exclude ambiguous 0O1lI),
// Memorable Passphrase mode (>=500 curated words, 3–8 words, separators, capitalize, trailing digit),
// 1/5/10 batch draws, live entropy/strength/crack-time calculations, in-memory history (no localStorage),
// meta lengths (Title <= 58, Description <= 148), GEO inShort + entropy table + WebApplication/FAQPage,
// NextGenerator, sitemap, llms.txt, adPublicPaths.json, Mediavine semantic container,
// bidirectional SSR links, and 0 Popunder/Adsterra.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Wordlist integrity: >= 500 unique, clean lowercase English words
const { PASSPHRASE_WORDS } = load("src/data/passphraseWords.ts");
assert.ok(
  PASSPHRASE_WORDS.length >= 500,
  `Expected >= 500 passphrase words, got ${PASSPHRASE_WORDS.length}`,
);
assert.equal(
  new Set(PASSPHRASE_WORDS).size,
  PASSPHRASE_WORDS.length,
  "Passphrase wordlist must have zero duplicates",
);
for (const word of PASSPHRASE_WORDS) {
  assert.match(
    word,
    /^[a-z]{4,9}$/,
    `Passphrase word "${word}" must be 4–9 lowercase ASCII letters`,
  );
}
const wordSet = new Set(PASSPHRASE_WORDS);

// 2. Engine unit tests
const {
  AMBIGUOUS_CHARS,
  DEFAULT_PASSPHRASE_OPTIONS,
  DEFAULT_RANDOM_OPTIONS,
  PASSWORD_CHARSETS,
  calculatePassphraseEntropy,
  calculateRandomEntropy,
  cryptoInt,
  evaluatePasswordStrength,
  formatCrackTime,
  generatePassphrase,
  generatePasswordBatch,
  generateRandomPassword,
  getRandomAlphabet,
} = load("src/lib/generators/randomPassword.ts");

// 2a. Strict Web Crypto rejection boundary & no Math.random fallback
{
  const originalCrypto = globalThis.crypto;
  let calls = 0;
  Object.defineProperty(globalThis, "crypto", {
    configurable: true,
    value: {
      getRandomValues(buf) {
        // First call returns 0xffffffff (above rejection limit for max=10), second returns 7.
        buf[0] = calls++ === 0 ? 0xffffffff : 7;
        return buf;
      },
    },
  });
  try {
    assert.equal(cryptoInt(10), 7, "Rejection sampling must discard values >= limit");
    assert.equal(calls, 2, "Should have rejected 0xffffffff and retried once");

    Object.defineProperty(globalThis, "crypto", {
      configurable: true,
      value: undefined,
    });
    assert.throws(
      () => generateRandomPassword(DEFAULT_RANDOM_OPTIONS),
      /Web Crypto API/,
      "Must throw when Web Crypto API is unavailable (no Math.random fallback)",
    );
    assert.throws(
      () => generatePassphrase(DEFAULT_PASSPHRASE_OPTIONS),
      /Web Crypto API/,
      "Passphrase mode must also strictly require Web Crypto API",
    );
  } finally {
    Object.defineProperty(globalThis, "crypto", {
      configurable: true,
      value: originalCrypto,
    });
  }
}

// 2b. Chi-square uniformity check on cryptoInt(10)
{
  const counts = Array(10).fill(0);
  const draws = 10_000;
  for (let i = 0; i < draws; i++) {
    counts[cryptoInt(10)]++;
  }
  const expected = draws / 10;
  const chiSq = counts.reduce((sum, n) => sum + (n - expected) ** 2 / expected, 0);
  assert.ok(chiSq < 50, `cryptoInt(10) chi-squared too high: ${chiSq.toFixed(2)}`);
}

// 2c. Random Characters mode: length bounds, guaranteed charsets, exclude ambiguous
for (const len of [8, 16, 32, 64]) {
  for (let i = 0; i < 40; i++) {
    const pwd = generateRandomPassword({ ...DEFAULT_RANDOM_OPTIONS, length: len });
    assert.equal(pwd.length, len);
    assert.ok(/[A-Z]/.test(pwd), `Missing uppercase in ${pwd}`);
    assert.ok(/[a-z]/.test(pwd), `Missing lowercase in ${pwd}`);
    assert.ok(/[0-9]/.test(pwd), `Missing digit in ${pwd}`);
    assert.ok(
      Array.from(pwd).some((ch) => PASSWORD_CHARSETS.symbols.includes(ch)),
      `Missing symbol in ${pwd}`,
    );
  }
}

// Exclude ambiguous (0O1lI) across 150 draws
for (let i = 0; i < 150; i++) {
  const pwd = generateRandomPassword({
    ...DEFAULT_RANDOM_OPTIONS,
    length: 20,
    excludeAmbiguous: true,
  });
  assert.equal(pwd.length, 20);
  for (const badChar of AMBIGUOUS_CHARS) {
    assert.ok(
      !pwd.includes(badChar),
      `Ambiguous char "${badChar}" appeared when excludeAmbiguous=true: ${pwd}`,
    );
  }
  assert.ok(/[A-Z]/.test(pwd));
  assert.ok(/[a-z]/.test(pwd));
  assert.ok(/[0-9]/.test(pwd));
  assert.ok(Array.from(pwd).some((ch) => PASSWORD_CHARSETS.symbols.includes(ch)));
}

// Subset charset guarantee (uppercase + numbers only)
for (let i = 0; i < 30; i++) {
  const pwd = generateRandomPassword({
    length: 12,
    uppercase: true,
    lowercase: false,
    numbers: true,
    symbols: false,
    excludeAmbiguous: false,
  });
  assert.match(pwd, /^[A-Z0-9]{12}$/);
  assert.ok(/[A-Z]/.test(pwd));
  assert.ok(/[0-9]/.test(pwd));
}

// Validation errors
assert.throws(
  () => generateRandomPassword({ ...DEFAULT_RANDOM_OPTIONS, length: 7 }),
  /between 8 and 64/,
);
assert.throws(
  () => generateRandomPassword({ ...DEFAULT_RANDOM_OPTIONS, length: 65 }),
  /between 8 and 64/,
);
assert.throws(
  () =>
    generateRandomPassword({
      length: 16,
      uppercase: false,
      lowercase: false,
      numbers: false,
      symbols: false,
      excludeAmbiguous: false,
    }),
  /at least one character set/,
);

// 2d. Memorable Passphrase mode: 3–8 words, separators, capitalize, trailing digit
for (const separator of ["-", "_", ".", " "]) {
  for (const wordCount of [3, 4, 6, 8]) {
    const withNum = generatePassphrase({
      wordCount,
      separator,
      capitalize: true,
      includeNumber: true,
    });
    assert.match(withNum, /\d$/, `Expected trailing digit in ${withNum}`);
    const stripped = withNum.slice(0, -1);
    const parts = stripped.split(separator);
    assert.equal(parts.length, wordCount);
    for (const part of parts) {
      assert.match(part, /^[A-Z][a-z]+$/, `Expected Title Case word, got ${part}`);
      assert.ok(wordSet.has(part.toLowerCase()), `Unknown word: ${part}`);
    }

    const noNum = generatePassphrase({
      wordCount,
      separator,
      capitalize: false,
      includeNumber: false,
    });
    assert.doesNotMatch(noNum, /\d/, `Unexpected digit in ${noNum}`);
    const lowerParts = noNum.split(separator);
    assert.equal(lowerParts.length, wordCount);
    for (const part of lowerParts) {
      assert.equal(part, part.toLowerCase());
      assert.ok(wordSet.has(part));
    }
  }
}

assert.throws(
  () => generatePassphrase({ ...DEFAULT_PASSPHRASE_OPTIONS, wordCount: 2 }),
  /between 3 and 8/,
);
assert.throws(
  () => generatePassphrase({ ...DEFAULT_PASSPHRASE_OPTIONS, wordCount: 9 }),
  /between 3 and 8/,
);

// 2e. Batch generation (1 / 5 / 10)
for (const count of [1, 5, 10]) {
  assert.equal(
    generatePasswordBatch("random", DEFAULT_RANDOM_OPTIONS, DEFAULT_PASSPHRASE_OPTIONS, count).length,
    count,
  );
  assert.equal(
    generatePasswordBatch("passphrase", DEFAULT_RANDOM_OPTIONS, DEFAULT_PASSPHRASE_OPTIONS, count).length,
    count,
  );
}
assert.throws(
  () => generatePasswordBatch("random", DEFAULT_RANDOM_OPTIONS, DEFAULT_PASSPHRASE_OPTIONS, 3),
  /1, 5, or 10/,
);

// 2f. Entropy, strength labels, and crack time
{
  const defaultPool = getRandomAlphabet(DEFAULT_RANDOM_OPTIONS).length;
  const rEntropy = calculateRandomEntropy(DEFAULT_RANDOM_OPTIONS);
  assert.equal(rEntropy.poolSize, defaultPool);
  assert.ok(Math.abs(rEntropy.entropyBits - 16 * Math.log2(defaultPool)) < 1e-9);

  const pEntropy = calculatePassphraseEntropy({
    wordCount: 5,
    separator: "-",
    capitalize: true,
    includeNumber: true,
  });
  assert.ok(
    Math.abs(pEntropy.entropyBits - (5 * Math.log2(PASSPHRASE_WORDS.length) + Math.log2(10))) < 1e-9,
  );

  const weak = evaluatePasswordStrength(
    "random",
    { length: 8, uppercase: false, lowercase: true, numbers: false, symbols: false, excludeAmbiguous: false },
    DEFAULT_PASSPHRASE_OPTIONS,
  );
  assert.equal(weak.label, "Weak");

  const fair = evaluatePasswordStrength(
    "random",
    { length: 10, uppercase: true, lowercase: true, numbers: true, symbols: false, excludeAmbiguous: false },
    DEFAULT_PASSPHRASE_OPTIONS,
  );
  assert.equal(fair.label, "Fair");

  const strong = evaluatePasswordStrength(
    "random",
    { ...DEFAULT_RANDOM_OPTIONS, length: 12 },
    DEFAULT_PASSPHRASE_OPTIONS,
  );
  assert.equal(strong.label, "Strong");

  const veryStrong = evaluatePasswordStrength(
    "random",
    DEFAULT_RANDOM_OPTIONS,
    DEFAULT_PASSPHRASE_OPTIONS,
  );
  assert.equal(veryStrong.label, "Very Strong");
  assert.equal(formatCrackTime(0), "Instant");
  assert.equal(formatCrackTime(128), "Trillions+ yrs");
}

// 3. Static security audit & SEO/GEO/wiring assertions
const PATH = "/random-password-generator";
const ENGINE_FILE = "src/lib/generators/randomPassword.ts";
const PAGE_FILE = "src/app/random-password-generator/page.tsx";
const COMP_FILE = "src/components/generators/RandomPasswordGenerator.tsx";
assert.ok(existsSync(resolve(root, ENGINE_FILE)), `Missing ${ENGINE_FILE}`);
assert.ok(existsSync(resolve(root, PAGE_FILE)), `Missing ${PAGE_FILE}`);
assert.ok(existsSync(resolve(root, COMP_FILE)), `Missing ${COMP_FILE}`);

const engineSrc = read(ENGINE_FILE);
const pageSrc = read(PAGE_FILE);
const compSrc = read(COMP_FILE);

// Zero Math.random() anywhere in engine or component
assert.doesNotMatch(engineSrc, /Math\.random\s*\(/, `${ENGINE_FILE}: Math.random() is strictly forbidden`);
assert.doesNotMatch(compSrc, /Math\.random\s*\(/, `${COMP_FILE}: Math.random() is strictly forbidden`);

// Zero disk persistence (localStorage/sessionStorage) in password component
assert.doesNotMatch(compSrc, /window\.localStorage|localStorage\./, `${COMP_FILE}: must not persist passwords to localStorage`);
assert.doesNotMatch(compSrc, /window\.sessionStorage|sessionStorage\./, `${COMP_FILE}: must not persist passwords to sessionStorage`);
assert.ok(
  compSrc.includes("Generated locally via Web Crypto") && compSrc.includes("never sent over network or saved to disk"),
  `${COMP_FILE}: missing explicit local Web Crypto privacy guarantee`,
);

// Meta lengths
const titleMatch = pageSrc.match(/const TITLE\s*=\s*"([^"]+)"/);
assert.ok(titleMatch, `${PATH}: missing const TITLE`);
assert.ok(
  titleMatch[1].length <= 58,
  `${PATH}: TITLE too long (${titleMatch[1].length} > 58): ${titleMatch[1]}`,
);

const descMatch = pageSrc.match(/const DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/);
assert.ok(descMatch, `${PATH}: missing const DESCRIPTION`);
assert.ok(
  descMatch[1].length <= 148,
  `${PATH}: DESCRIPTION too long (${descMatch[1].length} > 148): ${descMatch[1]}`,
);

// GEO, tables, JSON-LD via GeneratorPageShell
assert.ok(pageSrc.includes("<GeneratorPageShell"), `${PATH}: must use GeneratorPageShell`);
assert.ok(pageSrc.includes("inShort="), `${PATH}: missing GEO inShort direct answer`);
assert.ok(pageSrc.includes("data-password-entropy-table"), `${PATH}: missing entropy/crack-time table`);
assert.ok(pageSrc.includes("data-password-modes-table"), `${PATH}: missing modes comparison table`);
assert.ok(pageSrc.includes("faq={FAQ}"), `${PATH}: missing FAQPage wiring`);

assert.ok(compSrc.includes('track("generate_success"'), `${COMP_FILE}: must emit generate_success`);
assert.ok(compSrc.includes("data-session-history"), `${COMP_FILE}: must render in-memory session history`);
assert.ok(compSrc.includes("data-password-metrics"), `${COMP_FILE}: must render entropy/strength/crack-time metrics`);

const BANNED_AD = /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|window\.open/i;
assert.doesNotMatch(pageSrc, BANNED_AD, `${PAGE_FILE}: forbidden ad/popup code`);
assert.doesNotMatch(compSrc, BANNED_AD, `${COMP_FILE}: forbidden ad/popup code`);

// 4. Mediavine semantic classes, NextGenerator, sitemap, llms.txt, adPublicPaths.json
const { getPageSemanticInfo } = load("src/lib/semanticClasses.ts");
const semantic = getPageSemanticInfo(PATH);
assert.ok(semantic.mainClasses.includes("mv-content"), `${PATH}: missing mv-content semantic class`);
assert.ok(
  semantic.bodyClasses.includes("random-password-generator"),
  `${PATH}: missing random-password-generator body class`,
);

const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
assert.deepEqual(
  NEXT_GENERATORS[PATH]?.map((c) => c.href),
  ["/random-string-generator", "/username-generator", "/random-number-generator"],
  `${PATH}: NextGenerator targets mismatch`,
);

for (const target of [
  "/random-string-generator",
  "/username-generator",
  "/random-number-generator",
  "/random-paragraph-generator",
  "/random-quote-generator",
  "/",
]) {
  assert.ok(pageSrc.includes(`"${target}"`), `${PAGE_FILE}: missing link to ${target}`);
}

const sitemap = load("src/app/sitemap.ts").default();
const sitemapPaths = new Set(sitemap.map((e) => new URL(e.url).pathname.replace(/\/$/, "") || "/"));
assert.ok(sitemapPaths.has(PATH), `${PATH}: missing from sitemap.ts`);

const adPublicPaths = new Set(JSON.parse(read("src/data/adPublicPaths.json")));
assert.ok(adPublicPaths.has(PATH), `${PATH}: missing from adPublicPaths.json`);

const llmsTxt = read("public/llms.txt");
assert.ok(llmsTxt.includes(`https://randomtopics.app${PATH}`), `${PATH}: missing from public/llms.txt`);

const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
assert.ok(
  RANDOM_GENERATORS.some((g) => g.href === PATH && !g.crossLinkOnly),
  `${PATH}: must be listed in RANDOM_GENERATORS for homepage SSR links`,
);

// 5. Bidirectional SSR links from homepage & sibling pages
for (const file of [
  "src/app/page.tsx",
  "src/app/random-string-generator/page.tsx",
  "src/app/random-paragraph-generator/page.tsx",
  "src/app/random-quote-generator/page.tsx",
]) {
  assert.ok(read(file).includes(PATH), `${file}: missing bidirectional link to ${PATH}`);
}

console.log(
  `PASS: ${PATH} (Web Crypto strict, ${PASSPHRASE_WORDS.length} words, Title ${titleMatch[1].length}c, Desc ${descMatch[1].length}c) — dual modes, entropy/crack time, 1/5/10 batch, NextGenerator, Mediavine, sitemap, llms.txt & bidirectional links verified.`,
);
