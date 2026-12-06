import assert from "node:assert/strict";
import { load } from "./lib/load-typescript.mjs";
import { checkParams, checkWiring } from "./lib/five-new-tools.mjs";

const { DEFAULT_SETTINGS, PRESETS, entropyBits, randomStrings, stringAlphabet, stringSettingsQuery, readStringSettings } = load("src/lib/generators/randomString.ts");
const regex = {
  alphanumeric: /^[A-Za-z0-9]+$/, hex: /^[0-9a-f]+$/, base64url: /^[A-Za-z0-9_-]+$/, pin: /^\d+$/,
  uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
  api: /^key_[A-Za-z0-9]+$/, password: /^[A-Za-z0-9!@#$%^&*()_=+\[\]{}:,.?\-]+$/,
};
for (const [preset, config] of Object.entries(PRESETS)) {
  const values = randomStrings({ ...DEFAULT_SETTINGS, preset, length: config.length, count: 40, prefix: "key_" });
  assert.equal(values.length, 40);
  assert.ok(values.every((value) => regex[preset].test(value) && value.length === config.length + (preset === "api" ? 4 : 0)), preset);
}
const custom = { ...DEFAULT_SETTINGS, preset: "custom", groups: ["custom"], custom: "abcé🌻0O1lIaa", exclude: true, unique: true, length: 5 };
assert.deepEqual(stringAlphabet(custom), ["a", "b", "c", "é", "🌻"]);
for (const value of randomStrings(custom)) {
  assert.doesNotMatch(value, /[0O1lI]/);
  assert.equal(new Set(value).size, 5);
}
assert.throws(() => randomStrings({ ...custom, length: 6 }), /distinct characters/);
assert.equal(entropyBits(10, 16), 40);
assert.equal(entropyBits(3, 4, true), Math.log2(4) + Math.log2(3) + Math.log2(2));
const query = stringSettingsQuery({ ...custom, prefix: "PRIVATE_PREFIX", custom: "PRIVATE_ALPHABET", output: ["PRIVATE_OUTPUT"] });
assert.doesNotMatch(query.toString(), /PRIVATE/);
assert.equal(readStringSettings(query.toString()).length, 5);
assert.equal(readStringSettings("type=__proto__&length=999").preset, DEFAULT_SETTINGS.preset);
checkParams(query.keys());

const observed = Array(10).fill(0);
for (const value of randomStrings({ ...DEFAULT_SETTINGS, preset: "pin", length: 200, count: 500 })) {
  for (const char of value) observed[Number(char)]++;
}
const chiSquared = observed.reduce((sum, n) => sum + (n - 10_000) ** 2 / 10_000, 0);
assert.ok(chiSquared < 100, `100k digits; chi-square=${chiSquared}`);

// A simulated Web Crypto stream forces the rejection boundary without relying on chance.
const crypto = globalThis.crypto;
let calls = 0;
Object.defineProperty(globalThis, "crypto", { configurable: true, value: { getRandomValues(buf) { buf[0] = calls++ === 0 ? 0xffffffff : 7; return buf; } } });
try {
  assert.deepEqual(randomStrings({ ...DEFAULT_SETTINGS, preset: "pin", length: 1, count: 1 }), ["7"]);
  assert.equal(calls, 2);
  Object.defineProperty(globalThis, "crypto", { configurable: true, value: undefined });
  assert.throws(() => randomStrings(DEFAULT_SETTINGS), /Secure randomness is unavailable/);
} finally {
  Object.defineProperty(globalThis, "crypto", { configurable: true, value: crypto });
}

await checkWiring("random-string-generator");
console.log(`PASS Random strings: 7 presets, strict Web Crypto, URL privacy, entropy and 100,000 draws (χ²=${chiSquared.toFixed(2)}).`);
