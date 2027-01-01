import { fold, offensive } from "./filter";

export type Part = { text: string; sources: number[] };
export type Candidate = { name: string; parts: Part[]; score: number };
export type Style = "Blend" | "Imagery" | "Tags";
export type Lock = { source: number; text: string };
export const limit = (s: string) => Array.from(s.normalize("NFC")).slice(0, 40).join("");
const cap = (s: string) => s.slice(0, 1).toUpperCase() + s.slice(1);
const vowel = (s: string) => /[aeiouy]/.test(fold(s));
const sounds = (s: string) => s.match(/sh|ch|th|ph|qu|ck|ng|gh|wh|rh|sch|tch|[^\p{M}]\p{M}*/gu) ?? [];

function syllables(s: string) {
  const spoken = s.length > 3 ? s.replace(/([^aeiouyl])e$/, "$1") : s;
  return fold(spoken).match(/[aeiouy]+/g)?.length ?? 0;
}

// Score cuts around vowel nuclei and before the onset of the next syllable.
// Keep a final silent e with its consonant and allow intact monosyllables.
function fragments(word: string, tail: boolean) {
  const units = sounds(word);
  const cuts = [];
  for (let i = 0; i <= units.length; i++) {
    const text = (tail ? units.slice(i) : units.slice(0, i)).join("");
    if (!text) continue;
    const whole = text === word;
    const left = units[i - 1], right = units[i];
    if (!whole && right === "e" && i === units.length - 1 && word.length > 3 && !vowel(left)) continue;
    const onset = right && !vowel(right) && units[i + 1] && vowel(units[i + 1]);
    const quality = whole ? (syllables(word) <= 1 || word.length <= 3 ? 5 : -4)
      : onset ? 6 : vowel(left) !== vowel(right) ? 4 : -3;
    const weight = quality - (text.length === 2 && word.length >= 5 ? 5 : 0) + Math.min(4, text.length) * 4 - (text.length === 1 ? 32 : 0)
      - (!vowel(text) ? 14 : 0) - Math.max(0, text.length - 5) * 4;
    cuts.push({ text, weight });
  }
  return cuts.sort((a, b) => b.weight - a.weight);
}

function permutations(ids: number[]): number[][] {
  return ids.length < 2 ? [ids] : ids.flatMap(i =>
    permutations(ids.filter(j => i !== j)).map(rest => [i, ...rest]));
}

export function contribution(parts: Part[], i: number) {
  return parts.filter(p => p.sources.includes(i)).map(p => p.text).join("");
}

// A short name may surround another. Keep each contiguous run independently lockable.
export function runs(parts: Part[]) {
  const result: (Lock & { start: number })[] = [];
  const active = new Map<number, { end: number; run: Lock }>();
  parts.forEach((part, index) => {
    for (const source of part.sources) {
      const last = active.get(source);
      if (last && last.end === index) {
        last.run.text += part.text;
        last.end++;
      } else {
        const run = { source, text: part.text, start: index };
        result.push(run);
        active.set(source, { end: index + 1, run });
      }
    }
  });
  return result;
}

// A medial consonant cluster can also be a coda followed by an onset.
const onsets = new Set("bj bl br ch chl chr cl cr dr dw fl fr gl gr kn ph pl pr ps qu rh sc sch scr sh shr sk sl sm sn sp spl spr squ st str sw th thr tr tw wh wr".split(" "));
const codas = new Set("bb ch ck ct dd ff ft gh gn ld lf lk ll lm lp lt mb mp nd ng nk nt ph rd rf rk rl rm rn rp rs rt sh sk sp ss st th tt tch nch rch rth ngs nts".split(" "));
const onset = (s: string) => s.length <= 1 || onsets.has(s);
const coda = (s: string) => s.length <= 1 ? !/[jq]$/.test(s) : codas.has(s);

export function readable(text: string) {
  const word = fold(text);
  const lead = word.match(/^[^aeiouy]*/)?.[0] ?? "";
  const end = word.match(/[^aeiouy]*$/)?.[0] ?? "";
  if (!onset(lead) || !coda(end) || /^y[^aeiou]/.test(word)) return false;
  if (/vt|yiv|xj|sx|nr|sr|.wr|[aeiou]y[^aeiouy]|[aeiou]dm/.test(word)) return false;
  if (/[aeiouy]{3}|(.)\1\1/.test(word)) return false;
  for (const [,group] of word.matchAll(/[aeiouy]([^aeiouy]{2,})(?=[aeiouy])/g)) {
    if (group.length > 3) return false;
    if (onset(group) || codas.has(group)) continue;
    if (![...group].some((_,i) => i > 0 && coda(group.slice(0,i)) && onset(group.slice(i)))) return false;
  }
  return true;
}

function joinsTwoPrefixes(row: Candidate, names: string[]) {
  if (names.length !== 2) return false;
  const segments = runs(row.parts);
  if (segments.length !== 2) return false;
  const [a,b] = segments;
  return names[a.source].startsWith(a.text.toLowerCase()) &&
    names[b.source].startsWith(b.text.toLowerCase()) && !names[b.source].endsWith(b.text.toLowerCase());
}

function scoreBlend(row: Candidate, names: string[]) {
  const {name,parts} = row;
  const multi = names.length > 2;
  const short = names.every(n => n.length <= 3);
  const segments = runs(parts);
  const shared = parts.filter(p => p.sources.length > 1).length;
  if (!readable(name)) return false;
  if (!multi && names.every(n => n.length >= 4) && name.length < (shared ? 4 : 5)) return false;
  if (multi && (name.length > names.length * 3 || syllables(name) < 2 || syllables(name) > names.length + 1)) return false;
  if (multi && names.some(n => n.length >= 4) && !segments.some(s => s.text.length >= 3)) return false;
  if (multi && /v[^aeiouy]/.test(fold(name))) return false;
  if (multi) {
    row.score -= Math.max(0, name.length - 7) * 6;
    for (const [i,segment] of segments.entries()) {
      if (i && vowel(segments[i-1].text.at(-1)!) && vowel(segment.text[0])) row.score -= 8;
    }
  }
  for (const [i, original] of names.entries()) {
    const piece = contribution(parts,i).toLowerCase();
    const own = parts.filter(p => p.sources.length === 1 && p.sources[0] === i).map(p => p.text).join("");
    if (!own || (!short && (piece.length < 2 || !vowel(piece)))) return false;
    if (short && piece.length === 1 && (vowel(piece) || !original.startsWith(piece))) return false;
    if (!short && !/[^aeiou]/.test(fold(piece))) return false;
    if (multi && !original.startsWith(piece) && piece.length < 3) row.score -= 9;
    if (!multi && !short && piece.length === 2 && original.startsWith(piece) && /^[^aeiouy][aeiouy]$/.test(fold(piece))) row.score -= 11;
    if (!multi && !short && /[aeiouy]{2}$/.test(fold(piece)) && !original.endsWith(piece)) row.score -= 9;
    if (original.length >= 4 && (own.length < 2 || !vowel(own))) {
      // A shared vowel can complete the initial syllable after a unique onset.
      if (shared < 2 || !original.startsWith(piece) || !/^[^aeiouy]+[aeiouy]/.test(fold(piece))) return false;
    }
    if (multi && (piece.length > 4 || (piece === original && syllables(piece) > 1 && !short))) return false;
    if (piece.length >= 3) row.score += 5;
    if (piece === original && !short) row.score -= 6;
    if (multi && piece.length >= 3 && !original.startsWith(piece)) row.score += 6;
  }
  if (joinsTwoPrefixes(row,names)) row.score -= 35;
  if (shared >= 2) row.score += 18;
  if (!short && !multi) {
    const [a,b] = segments;
    if (a.text.length >= 3 && b.text.length >= 3 && /[^aeiouy]$/.test(fold(a.text)) && vowel(b.text[0])) row.score += 11;
    if (a.text.length + b.text.length === names[0].length + names[1].length && !shared) return false;
    if (a.text.length === 2 && a.text.endsWith("e") && !names[a.source].endsWith("e")) row.score -= 6;
    if (a.text.length >= 3 && b.text.length >= 3) row.score -= Math.abs(a.text.length-b.text.length)*5;
    if (a.text.length >= 4 && b.text.length >= 4 && !shared && a.text.length < names[a.source].length && b.text.length < names[b.source].length) row.score -= 9;
    if (a.text.length === 3 && b.text.length === 3 && vowel(a.text.at(-1)!) && !vowel(b.text[0])) row.score += 6;
    if (a.text.length === 2 && vowel(a.text[0]) && !vowel(a.text[1])) row.score += 6;
    if (a.text.length > 2 && !coda(fold(a.text).match(/[^aeiouy]*$/)?.[0] ?? "")) row.score -= 12;
    if (fold(a.text).endsWith("e") && !vowel(b.text[0]) && a.text.length >= 4 && !shared) row.score -= 7;
    if (b.text.length === 2 && !vowel(b.text[0]) && names[b.source].length > 4) row.score -= 7;
    if (a.text.length === names[a.source].length && b.text.length >= 3 && !vowel(b.text[0])) row.score += 9;
    if (/^[aeiou]{2}/.test(fold(b.text)) && a.text.length > 2) row.score -= 13;
    if (a.text.length >= 3 && onset(fold(b.text).match(/^[^aeiouy]*/)?.[0] ?? "") &&
        /^[^aeiouy]{2}[aeiouy]/.test(fold(b.text))) row.score += 10;
    if (a.text.length > 2 && b.text.length > 2 && vowel(a.text.at(-1)!) && vowel(b.text[0])) row.score -= 9;
  }
  if (short && !multi) {
    const [head,tail] = segments;
    // A single initial is distinctive when it replaces the onset of a closed syllable.
    const last = names[tail.source];
    const rime = tail.text.length < last.length && last.endsWith(tail.text) &&
      /^[aeiouy]+[^aeiouy]+$/.test(fold(tail.text));
    if (segments.length === 2 && head.text.length === 1 && rime) row.score += 105;
    if (segments.length > 2) row.score -= 7;
    if (segments.length === 2 && name.length > 4 && head.text.length + tail.text.length === names[0].length + names[1].length) row.score -= 10;
    if (!names[head.source].startsWith(head.text.toLowerCase())) row.score -= 20;
  }
  return true;
}

function blend(order: number[], pieces: string[], weight: number, target: number): Candidate {
  const parts: Part[] = [];
  let joined = "";
  for (const [i, piece] of pieces.entries()) {
    const units = sounds(piece);
    let overlap = 0;
    for (let n = 1; n <= units.length; n++) {
      const prefix = units.slice(0, n).join("");
      if (joined.endsWith(prefix) && sounds(joined).slice(-n).join("") === prefix) overlap = prefix.length;
    }
    const start = joined.length - overlap;
    if (i && !overlap) {
      const end = joined.slice(-1);
      if (!vowel(end) && !vowel(piece[0])) weight -= 8;
      if (/[^aeiou]y$/.test(joined) && !vowel(piece[0]) && joined.length > 2) weight -= 5;
      if (vowel(end) && vowel(piece[0])) weight -= 5;
      if (vowel(end) && !vowel(piece[0]) && vowel(piece[1] ?? "")) weight += 5;
    }
    if (overlap >= 2) weight += 10;
    let pos = 0;
    for (const part of parts) {
      if (pos >= start) part.sources.push(order[i]);
      pos += part.text.length;
    }
    for (const letter of Array.from(piece.slice(overlap))) parts.push({ text: letter, sources: [order[i]] });
    joined += piece.slice(overlap);
    weight += Math.min(3, overlap) * 9;
  }
  const plain = fold(joined);
  const len = joined.length;
  const count = syllables(joined);
  const penalty = (/(.{2,})\1/.test(plain) ? 36 : 0)
    + (len < 4 && target >= 4 ? 13 : 0)
    + Math.abs(len - target) * 4 + Math.max(0, 4 - len, len - 9) * 6
    + Math.max(0, 2 - count, count - 3) * 12
    + (plain.match(/[^aeiouy]{3,}|[aeiouy]{3,}|([^elsot])\1|([a-z])\2\2/g)?.length ?? 0) * 18
    + (/v$/.test(plain) ? 12 : 0);
  if (parts.length) parts[0].text = cap(parts[0].text);
  return { name: parts.map(p => p.text).join(""), parts, score: weight - penalty };
}

function close(a: string, b: string) {
  if (a.length > b.length) return close(b, a);
  if (b.length - a.length > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + Number(a.length === b.length)) === b.slice(i + 1);
}

function rank(rows: Candidate[], names: string[]) {
  const remaining = rows.sort((a,b) => b.score - a.score || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  const top: Candidate[] = [];

  while (top.length < 5 && remaining.length) {
    const hasOpening = top.some(t => joinsTwoPrefixes(t,names));
    const diverse = remaining.filter(r => !(hasOpening && joinsTwoPrefixes(r,names)) && !top.some(t => close(fold(t.name), fold(r.name))));
    if (!diverse.length) break;
    const reverse = (r: Candidate) => r.parts[0].sources[0] !== top[0].parts[0].sources[0];
    const classic = diverse.filter(r => !joinsTwoPrefixes(r,names));
    const options = top.length < 2 && classic.length ? classic : diverse;
    const pick = (top.length === 1 && (options.find(reverse) ?? diverse.find(reverse))) || options[0];
    top.push(pick);
    remaining.splice(remaining.indexOf(pick), 1);
  }
  // Never fill a short first page with near-duplicates or a second pair of prefixes.
  if (top.length < 5) remaining.length = 0;
  // The final score includes the direction and diversity bonuses.
  let next = remaining[0]?.score ?? -Infinity;
  for (let i = top.length - 1; i >= 0; i--) {
    const row = top[i];
    row.score = Math.max(row.score, next + 1);
    next = row.score;
  }
  return [...top, ...remaining];
}

export function generate(input: string[], style: Style = "Blend", words: string[] = [], lock?: Lock) {
  const names = input.map(s => limit(s).trim());
  const rows = new Map<string, Candidate>();
  const empty = (status: "missing" | "latin" | "words") => ({ status, results: [] as Candidate[] });
  if (names.length < 2 || names.length > 4 || names.some(n => !n)) return empty("missing");
  const ids = names.map((_, i) => i);
  const originals = names.map(fold);
  const first = names.map(n => n.toLowerCase().split(/[\s'’‐‑-]+/).find(token => /\p{Script=Latin}/u.test(token)) ?? "");
  function add(row: Candidate) {
    if (style === "Blend" && (row.name.length < 3 || !vowel(row.name) || !scoreBlend(row, first))) return;
    const key = fold(row.name);
    if (originals.includes(key) || offensive(key)) return;
    if ((rows.get(key)?.score ?? -Infinity) < row.score) rows.set(key, row);
  }
  if (style === "Blend") {
    if (names.some(n => !/^[\p{Script=Latin}\p{M}\s'’‐‑-]+$/u.test(n) || !/\p{Script=Latin}/u.test(n))) return empty("latin");

    originals.push(...first.map(fold));
    const multi = ids.length > 2;
    const target = multi ? ids.length * 2.6 : first.reduce((s,n) => s + n.length, 0) / 2;
    // When the initial cluster is unusable, keep its pronounceable inner onset.
    const choices = first.map(n => [false,true].map(tail => {
      const lead = fold(n).match(/^[^aeiouy]*/)?.[0] ?? "";
      const stem = !tail && !onset(lead) && sounds(lead).length > 1 ? sounds(n).slice(1).join("") : n;
      return fragments(stem, tail)
        .map(f => ({ ...f, weight: f.weight - (multi ? Math.max(0, f.text.length - 3) * 9 : 0) }))
        .sort((a,b) => b.weight - a.weight).slice(0, multi ? 3 : 12);
    }));
    for (const order of permutations(ids)) {
      function visit(pieces: string[], weight: number) {
        const i = pieces.length;
        if (i === order.length) return add(blend(order, pieces, weight, target));
        for (const f of choices[order[i]][Number(i === order.length - 1)]) visit([...pieces, f.text], weight + f.weight);
      }
      visit([], 0);
      // With two very short names the final syllable can lead, too.
      if (!multi && first.every(n => n.length <= 3)) {
        // Fit a complete name after the opening consonant of another.
        const [outer, inner] = order;
        const [lead, ...rest] = sounds(first[outer]);
        if (lead && rest.length && !vowel(lead) && vowel(rest[0]) && vowel(first[inner][0])) {
          const nested = blend([outer, inner, outer], [lead, first[inner], rest.join("")], 32, target);
          if (nested.parts.every(part => part.sources.length === 1)) add(nested);
        }
        for (const a of choices[order[0]][1]) {
          for (const b of choices[order[1]][0]) {
            if (vowel(a.text) && vowel(b.text)) add(blend(order, [a.text,b.text], a.weight + b.weight - 12, target));
          }
        }
      }
      // Two opening syllables also work when a short name has no usable tail.
      if (!multi) {
        for (const a of choices[order[0]][0].slice(0, 3)) {
          for (const b of choices[order[1]][0].slice(0, 3)) {
            if (vowel(a.text) && vowel(b.text)) add(blend(order, [a.text,b.text], a.weight + b.weight - 10, target));
          }
        }
      }
    }
  } else {
    const imagery = style === "Imagery";
    const values = imagery ? ids.map(i => limit(words[i] ?? "").trim().toLowerCase()) : names;
    if (values.some(v => !v)) return empty("words");
    function format(order: number[], texts: string[], separator: string, prefix = "") {
      const parts: Part[] = prefix ? [{text: prefix, sources: []}] : [];
      order.forEach((source,i) => {
        if (i && separator) parts.push({text: separator, sources: []});
        parts.push({text: texts[i], sources: [source]});
      });
      const name = parts.map(p => p.text).join("");
      if (!offensive(texts.join(""))) add({name, parts, score: -rows.size});
    }
    for (const order of permutations(ids)) {
      const items = order.map(i => values[i]);
      if (imagery) {
        const title = items.map(cap);
        format(order, [title[0], ...items.slice(1)], "");
        format(order, title, " & ");
        format(order, title, " ", "The ");
      } else {
        const initials = items.map(n => Array.from(n)[0]);
        format(order, items, "/");
        format(order, items, " x ");
        format(order, initials, "/");
        format(order, initials, "");
        format(order, items.map(n => n.replace(/\s/g, "")), "x", "#");
      }
    }
  }
  const candidates = [...rows.values()];
  const ranked = style === "Blend" ? rank(candidates, first) : candidates;
  const results = lock ? ranked.filter(row => runs(row.parts).some(run =>
    run.source === lock.source && run.text.toLowerCase() === lock.text.toLowerCase())) : ranked;
  return { status: "ok" as const, results };
}
