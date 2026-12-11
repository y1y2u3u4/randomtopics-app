import data from "@/data/generators/chineseNames.json";
import { pick, seededRng } from "./core";

export type ChineseGender = "m" | "f" | "n";

export interface ChineseSurname {
  hanzi: string;
  pinyin: string;
  meaning_en: string;
  meaning_id: string;
}

export interface ChineseChar {
  hanzi: string;
  pinyin: string;
  meaning_en: string;
  meaning_id: string;
  gender: ChineseGender;
}

export interface IndonesianSurnameRow {
  marga: string;
  hanzi: string;
  pinyin: string;
  meaning_en: string;
  meaning_id: string;
  indonesianExamples: string;
  aliases: string[];
}

export const CN_SURNAMES: readonly ChineseSurname[] = data.surnames as ChineseSurname[];
export const CN_CHARACTERS: readonly ChineseChar[] = data.characters as ChineseChar[];

/**
 * Exact 13-row Indonesian-Chinese (Tionghoa / Hokkien) surname reference table.
 * Aliases include Hokkien romanizations and common Indonesian surname examples
 * from the table (case-insensitive matching).
 */
export const INDONESIAN_CHINESE_SURNAMES: readonly IndonesianSurnameRow[] = [
  {
    marga: "Tan",
    hanzi: "陈",
    pinyin: "Chén",
    meaning_en: "ancient state of Chen",
    meaning_id: "negeri kuno Chen",
    indonesianExamples: "Tanoto, Tanudjaja, Tanuwidjaja",
    aliases: ["tan", "tanoto", "tanudjaja", "tanuwidjaja", "chen"],
  },
  {
    marga: "Lim / Liem",
    hanzi: "林",
    pinyin: "Lín",
    meaning_en: "forest, woods",
    meaning_id: "hutan rimbun",
    indonesianExamples: "Salim, Halim, Limanto",
    aliases: ["lim", "liem", "salim", "halim", "limanto", "lin"],
  },
  {
    marga: "Ong",
    hanzi: "王",
    pinyin: "Wáng",
    meaning_en: "king, monarch",
    meaning_id: "raja, pemimpin",
    indonesianExamples: "Ongko, Wangsa",
    aliases: ["ong", "ongko", "wangsa", "wang"],
  },
  {
    marga: "Oei / Oey",
    hanzi: "黄",
    pinyin: "Huáng",
    meaning_en: "golden yellow",
    meaning_id: "kuning keemasan",
    indonesianExamples: "Widjaja / Wijaya",
    aliases: ["oei", "oey", "widjaja", "wijaya", "huang"],
  },
  {
    marga: "Go / Goh",
    hanzi: "吴",
    pinyin: "Wú",
    meaning_en: "ancient state of Wu",
    meaning_id: "negeri kuno Wu",
    indonesianExamples: "Gunawan",
    aliases: ["go", "goh", "gunawan", "wu"],
  },
  {
    marga: "Kwee / Kwik",
    hanzi: "郭",
    pinyin: "Guō",
    meaning_en: "outer city wall",
    meaning_id: "dinding luar kota",
    indonesianExamples: "Kurniawan",
    aliases: ["kwee", "kwik", "kurniawan", "guo"],
  },
  {
    marga: "Tjoa / Chua",
    hanzi: "蔡",
    pinyin: "Cài",
    meaning_en: "ancient state of Cai",
    meaning_id: "negeri kuno Cai",
    indonesianExamples: "—",
    aliases: ["tjoa", "chua", "cai"],
  },
  {
    marga: "Lie / Lee",
    hanzi: "李",
    pinyin: "Lǐ",
    meaning_en: "plum tree",
    meaning_id: "pohon plum",
    indonesianExamples: "—",
    aliases: ["lie", "lee", "li"],
  },
  {
    marga: "Tio / Thio / Teo",
    hanzi: "张",
    pinyin: "Zhāng",
    meaning_en: "open up, draw a bow",
    meaning_id: "membentang, pemanah",
    indonesianExamples: "—",
    aliases: ["tio", "thio", "teo", "zhang"],
  },
  {
    marga: "Tjia / Chia",
    hanzi: "谢",
    pinyin: "Xiè",
    meaning_en: "gratitude",
    meaning_id: "rasa syukur",
    indonesianExamples: "—",
    aliases: ["tjia", "chia", "xie"],
  },
  {
    marga: "Liauw / Liao",
    hanzi: "廖",
    pinyin: "Liào",
    meaning_en: "ancient state of Liao",
    meaning_id: "negeri kuno Liao",
    indonesianExamples: "—",
    aliases: ["liauw", "liao"],
  },
  {
    marga: "Khoe / Khu",
    hanzi: "邱",
    pinyin: "Qiū",
    meaning_en: "hill, mound",
    meaning_id: "bukit",
    indonesianExamples: "—",
    aliases: ["khoe", "khu", "qiu"],
  },
  {
    marga: "Han",
    hanzi: "韩",
    pinyin: "Hán",
    meaning_en: "ancient state of Han",
    meaning_id: "negeri kuno Han",
    indonesianExamples: "—",
    aliases: ["han"],
  },
];

const SURNAME_LOOKUP = new Map<string, ChineseSurname>();
for (const row of INDONESIAN_CHINESE_SURNAMES) {
  const surnameObj: ChineseSurname = {
    hanzi: row.hanzi,
    pinyin: row.pinyin,
    meaning_en: row.meaning_en,
    meaning_id: row.meaning_id,
  };
  SURNAME_LOOKUP.set(row.hanzi, surnameObj);
  for (const alias of row.aliases) {
    SURNAME_LOOKUP.set(alias.toLowerCase(), surnameObj);
  }
}
for (const s of CN_SURNAMES) {
  if (!SURNAME_LOOKUP.has(s.hanzi)) SURNAME_LOOKUP.set(s.hanzi, s);
  const ascii = stripTones(s.pinyin);
  if (!SURNAME_LOOKUP.has(ascii)) SURNAME_LOOKUP.set(ascii, s);
}

/** Strip tone diacritics from pinyin so initials can be matched cleanly. */
export function stripTones(pinyin: string): string {
  return pinyin
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ü/g, "v")
    .toLowerCase();
}

function capitalizePinyin(pinyin: string): string {
  if (!pinyin) return pinyin;
  return pinyin[0].toUpperCase() + pinyin.slice(1);
}

/** Map Latin first letter to phonetically close Mandarin pinyin initials. */
const LETTER_TO_INITIALS: Readonly<Record<string, readonly string[]>> = {
  a: ["a", "y", "w"],
  b: ["b", "p"],
  c: ["ch", "c", "k", "q", "x"],
  d: ["d", "t"],
  e: ["e", "y", "w"],
  f: ["f", "h"],
  g: ["g", "k", "j"],
  h: ["h", "x"],
  i: ["y", "x", "j"],
  j: ["j", "zh", "z"],
  k: ["k", "g", "q"],
  l: ["l", "r"],
  m: ["m", "w"],
  n: ["n", "l"],
  o: ["o", "w", "h"],
  p: ["p", "b", "f"],
  q: ["q", "k", "x"],
  r: ["r", "l"],
  s: ["s", "sh", "x"],
  t: ["t", "d"],
  u: ["w", "y"],
  v: ["w", "f"],
  w: ["w", "h"],
  x: ["x", "sh", "s"],
  y: ["y", "j"],
  z: ["z", "zh", "c"],
};

function pinyinMatchesInitials(pinyin: string, initials: readonly string[]): boolean {
  const plain = stripTones(pinyin);
  return initials.some((init) => plain.startsWith(init));
}

export function lookupChineseSurname(input: string): ChineseSurname | null {
  const key = input.trim().toLowerCase();
  if (!key) return null;
  return SURNAME_LOOKUP.get(key) ?? null;
}

export interface ChineseNameInput {
  name: string;
  surname?: string;
  gender: ChineseGender;
  attempt?: number;
}

export interface ChineseNameResult {
  hanziFull: string;
  pinyinFull: string;
  surname: ChineseSurname;
  givenChars: ChineseChar[];
  gender: ChineseGender;
  matchedSurname: boolean;
}

export function generateChineseName(input: ChineseNameInput): ChineseNameResult {
  const normName = input.name.trim().toLowerCase();
  const normSurname = (input.surname ?? "").trim().toLowerCase();
  const gender: ChineseGender = input.gender;
  const attempt = Math.max(0, Math.floor(input.attempt ?? 0));

  const rng = seededRng(`cn|${normName}|${normSurname}|${gender}|${attempt}`);

  const matched = lookupChineseSurname(normSurname);
  const surname = matched ?? pick(CN_SURNAMES, rng);

  const genderPool = CN_CHARACTERS.filter((c) => c.gender === gender);
  const pool = genderPool.length > 0 ? genderPool : CN_CHARACTERS;

  const firstLetterMatch = normName.match(/[a-z]/);
  const preferredInitials = firstLetterMatch ? LETTER_TO_INITIALS[firstLetterMatch[0]] : undefined;
  const phoneticCandidates = preferredInitials
    ? pool.filter((c) => pinyinMatchesInitials(c.pinyin, preferredInitials))
    : [];

  const firstChar = pick(phoneticCandidates.length > 0 ? phoneticCandidates : pool, rng);
  const singleChar = rng() < 0.1;

  const givenChars: ChineseChar[] = [firstChar];
  if (!singleChar) {
    const secondPool = pool.filter((c) => c.hanzi !== firstChar.hanzi);
    const secondChar = pick(secondPool.length > 0 ? secondPool : pool, rng);
    givenChars.push(secondChar);
  }

  const hanziFull = `${surname.hanzi}${givenChars.map((c) => c.hanzi).join("")}`;
  const givenPinyin =
    capitalizePinyin(givenChars[0].pinyin) +
    givenChars
      .slice(1)
      .map((c) => c.pinyin)
      .join("");
  const pinyinFull = `${surname.pinyin} ${givenPinyin}`;

  return {
    hanziFull,
    pinyinFull,
    surname,
    givenChars,
    gender,
    matchedSurname: Boolean(matched),
  };
}
