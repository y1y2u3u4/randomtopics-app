// Pure deterministic data and engine for /italian-name-generator.
// Zero server-side AI calls; runs 100% locally in the browser.

export const ITALIAN_GENDERS = ["Male", "Female", "Neutral"] as const;
export type ItalianGender = (typeof ITALIAN_GENDERS)[number];

export const ITALIAN_STYLES = ["Classic", "Modern", "Regional", "Aristocratic"] as const;
export type ItalianStyle = (typeof ITALIAN_STYLES)[number];

export const ITALIAN_REGIONS = [
  "Tuscany",
  "Lombardy",
  "Sicily",
  "Veneto",
  "Lazio",
  "Campania",
] as const;
export type ItalianRegion = (typeof ITALIAN_REGIONS)[number];

export type ItalianFormatMode = "full" | "first" | "surname";

export interface ItalianGivenName {
  name: string;
  gender: ItalianGender;
  style: ItalianStyle;
  region: ItalianRegion;
  pronunciation: string;
  meaning: string;
}

export interface ItalianSurname {
  surname: string;
  style: ItalianStyle;
  region: ItalianRegion;
  pronunciation: string;
  meaning: string;
}

export interface ItalianNameResult {
  id: string;
  displayName: string;
  firstName: string;
  surname: string;
  gender: ItalianGender;
  style: ItalianStyle;
  region: ItalianRegion;
  pronunciation: string;
  meaning: string;
  format: ItalianFormatMode;
}

export interface ItalianNameFilters {
  gender: ItalianGender | "all";
  style: ItalianStyle | "all";
  region: ItalianRegion | "all";
  format: ItalianFormatMode;
}

export const ITALIAN_GIVEN_NAMES: readonly ItalianGivenName[] = [
  // Male — Classic
  { name: "Marco", gender: "Male", style: "Classic", region: "Lazio", pronunciation: "MAHR-koh", meaning: "Dedicated to Mars; warlike" },
  { name: "Luca", gender: "Male", style: "Classic", region: "Tuscany", pronunciation: "LOO-kah", meaning: "Bringer of light; from Lucania" },
  { name: "Matteo", gender: "Male", style: "Classic", region: "Lombardy", pronunciation: "maht-TEH-oh", meaning: "Gift of God" },
  { name: "Giovanni", gender: "Male", style: "Classic", region: "Veneto", pronunciation: "joh-VAHN-nee", meaning: "God is gracious" },
  { name: "Francesco", gender: "Male", style: "Classic", region: "Tuscany", pronunciation: "frahn-CHES-koh", meaning: "Free man; Frenchman" },
  { name: "Antonio", gender: "Male", style: "Classic", region: "Campania", pronunciation: "ahn-TOH-nyoh", meaning: "Priceless; praiseworthy" },
  { name: "Giuseppe", gender: "Male", style: "Classic", region: "Sicily", pronunciation: "joo-ZEP-peh", meaning: "He will add; God increases" },
  { name: "Paolo", gender: "Male", style: "Classic", region: "Lazio", pronunciation: "PAH-oh-loh", meaning: "Humble; small" },
  { name: "Pietro", gender: "Male", style: "Classic", region: "Veneto", pronunciation: "PYEH-troh", meaning: "Rock; stone" },
  { name: "Roberto", gender: "Male", style: "Classic", region: "Lombardy", pronunciation: "roh-BEHR-toh", meaning: "Bright fame" },

  // Male — Modern
  { name: "Leonardo", gender: "Male", style: "Modern", region: "Tuscany", pronunciation: "leh-oh-NAHR-doh", meaning: "Brave as a lion" },
  { name: "Lorenzo", gender: "Male", style: "Modern", region: "Tuscany", pronunciation: "loh-REN-tsoh", meaning: "Crowned with laurel" },
  { name: "Alessandro", gender: "Male", style: "Modern", region: "Lombardy", pronunciation: "ah-les-SAHN-droh", meaning: "Defender of mankind" },
  { name: "Tommaso", gender: "Male", style: "Modern", region: "Lombardy", pronunciation: "tohm-MAH-zoh", meaning: "Twin" },
  { name: "Edoardo", gender: "Male", style: "Modern", region: "Lazio", pronunciation: "eh-doh-AHR-doh", meaning: "Wealthy guardian" },
  { name: "Gabriele", gender: "Male", style: "Modern", region: "Lazio", pronunciation: "gah-bree-EH-leh", meaning: "God is my strength" },
  { name: "Riccardo", gender: "Male", style: "Modern", region: "Veneto", pronunciation: "reek-KAHR-doh", meaning: "Powerful ruler" },
  { name: "Diego", gender: "Male", style: "Modern", region: "Campania", pronunciation: "DYEH-goh", meaning: "Supplanter; teacher" },
  { name: "Samuele", gender: "Male", style: "Modern", region: "Sicily", pronunciation: "sah-moo-EH-leh", meaning: "Heard by God" },
  { name: "Niccolò", gender: "Male", style: "Modern", region: "Tuscany", pronunciation: "neek-koh-LOH", meaning: "Victory of the people" },

  // Male — Regional
  { name: "Salvatore", gender: "Male", style: "Regional", region: "Sicily", pronunciation: "sahl-vah-TOH-reh", meaning: "Savior" },
  { name: "Gennaro", gender: "Male", style: "Regional", region: "Campania", pronunciation: "jen-NAH-roh", meaning: "Born in January; patron saint of Naples" },
  { name: "Ciro", gender: "Male", style: "Regional", region: "Campania", pronunciation: "CHEE-roh", meaning: "Sun; lord" },
  { name: "Calogero", gender: "Male", style: "Regional", region: "Sicily", pronunciation: "kah-LOH-jeh-roh", meaning: "Beautiful elder; venerable" },
  { name: "Ambrogio", gender: "Male", style: "Regional", region: "Lombardy", pronunciation: "ahm-BROH-joh", meaning: "Immortal; patron saint of Milan" },
  { name: "Alvise", gender: "Male", style: "Regional", region: "Veneto", pronunciation: "ahl-VEE-zeh", meaning: "All-wise; Venetian form of Louis" },
  { name: "Lapo", gender: "Male", style: "Regional", region: "Tuscany", pronunciation: "LAH-poh", meaning: "Florentine diminutive of Jacopo" },
  { name: "Romolo", gender: "Male", style: "Regional", region: "Lazio", pronunciation: "ROH-moh-loh", meaning: "Citizen of Rome" },

  // Male — Aristocratic
  { name: "Federico", gender: "Male", style: "Aristocratic", region: "Lombardy", pronunciation: "feh-deh-REE-koh", meaning: "Peaceful ruler" },
  { name: "Ludovico", gender: "Male", style: "Aristocratic", region: "Veneto", pronunciation: "loo-doh-VEE-koh", meaning: "Famous warrior" },
  { name: "Cosimo", gender: "Male", style: "Aristocratic", region: "Tuscany", pronunciation: "KOH-zee-moh", meaning: "Order, harmony, and beauty" },
  { name: "Guglielmo", gender: "Male", style: "Aristocratic", region: "Sicily", pronunciation: "gool-YEL-moh", meaning: "Resolute protector" },
  { name: "Aurelio", gender: "Male", style: "Aristocratic", region: "Lazio", pronunciation: "ow-REH-lyoh", meaning: "Golden; gilded" },
  { name: "Ferdinando", gender: "Male", style: "Aristocratic", region: "Campania", pronunciation: "fehr-dee-NAHN-doh", meaning: "Bold voyager" },
  { name: "Emanuele", gender: "Male", style: "Aristocratic", region: "Lombardy", pronunciation: "eh-mah-noo-EH-leh", meaning: "God is with us" },
  { name: "Cesare", gender: "Male", style: "Aristocratic", region: "Lazio", pronunciation: "CHEH-zah-reh", meaning: "Imperial; long-haired" },

  // Female — Classic
  { name: "Giulia", gender: "Female", style: "Classic", region: "Lazio", pronunciation: "JOO-lyah", meaning: "Youthful; downy" },
  { name: "Chiara", gender: "Female", style: "Classic", region: "Tuscany", pronunciation: "KYAH-rah", meaning: "Bright; clear; luminous" },
  { name: "Elena", gender: "Female", style: "Classic", region: "Veneto", pronunciation: "EH-leh-nah", meaning: "Shining light; torch" },
  { name: "Francesca", gender: "Female", style: "Classic", region: "Lombardy", pronunciation: "frahn-CHES-kah", meaning: "Free one" },
  { name: "Maria", gender: "Female", style: "Classic", region: "Campania", pronunciation: "mah-REE-ah", meaning: "Beloved; star of the sea" },
  { name: "Lucia", gender: "Female", style: "Classic", region: "Sicily", pronunciation: "loo-CHEE-ah", meaning: "Light; born at dawn" },
  { name: "Anna", gender: "Female", style: "Classic", region: "Veneto", pronunciation: "AHN-nah", meaning: "Grace; favor" },
  { name: "Silvia", gender: "Female", style: "Classic", region: "Lazio", pronunciation: "SEEL-vyah", meaning: "Spirit of the forest" },
  { name: "Laura", gender: "Female", style: "Classic", region: "Tuscany", pronunciation: "LOW-rah", meaning: "Bay laurel; victory" },
  { name: "Alessia", gender: "Female", style: "Classic", region: "Lombardy", pronunciation: "ah-LES-syah", meaning: "Defending helper" },

  // Female — Modern
  { name: "Sofia", gender: "Female", style: "Modern", region: "Lombardy", pronunciation: "soh-FEE-ah", meaning: "Wisdom" },
  { name: "Aurora", gender: "Female", style: "Modern", region: "Lazio", pronunciation: "ow-ROH-rah", meaning: "Dawn" },
  { name: "Ginevra", gender: "Female", style: "Modern", region: "Tuscany", pronunciation: "jee-NEH-vrah", meaning: "White shadow; juniper berry" },
  { name: "Beatrice", gender: "Female", style: "Modern", region: "Tuscany", pronunciation: "beh-ah-TREE-cheh", meaning: "She who brings happiness" },
  { name: "Vittoria", gender: "Female", style: "Modern", region: "Lombardy", pronunciation: "veet-TOH-ryah", meaning: "Victory" },
  { name: "Matilde", gender: "Female", style: "Modern", region: "Veneto", pronunciation: "mah-TEEL-deh", meaning: "Mighty in battle" },
  { name: "Greta", gender: "Female", style: "Modern", region: "Veneto", pronunciation: "GREH-tah", meaning: "Pearl" },
  { name: "Bianca", gender: "Female", style: "Modern", region: "Campania", pronunciation: "BYAHN-kah", meaning: "White; pure; shining" },
  { name: "Noemi", gender: "Female", style: "Modern", region: "Sicily", pronunciation: "noh-EH-mee", meaning: "Pleasantness; my delight" },
  { name: "Camilla", gender: "Female", style: "Modern", region: "Lazio", pronunciation: "kah-MEEL-lah", meaning: "Free-born; noble attendant" },

  // Female — Regional
  { name: "Rosalia", gender: "Female", style: "Regional", region: "Sicily", pronunciation: "roh-zah-LEE-ah", meaning: "Rose; patron saint of Palermo" },
  { name: "Concetta", gender: "Female", style: "Regional", region: "Sicily", pronunciation: "kohn-CHET-tah", meaning: "Pure conception" },
  { name: "Assunta", gender: "Female", style: "Regional", region: "Campania", pronunciation: "ahs-SOON-tah", meaning: "Lifted up; Assumption" },
  { name: "Immacolata", gender: "Female", style: "Regional", region: "Campania", pronunciation: "eem-mah-koh-LAH-tah", meaning: "Spotless; pure" },
  { name: "Fiammetta", gender: "Female", style: "Regional", region: "Tuscany", pronunciation: "fyahm-MET-tah", meaning: "Little flame; Boccaccio's muse" },
  { name: "Daria", gender: "Female", style: "Regional", region: "Veneto", pronunciation: "DAH-ryah", meaning: "Possessing goodness" },
  { name: "Livia", gender: "Female", style: "Regional", region: "Lazio", pronunciation: "LEE-vyah", meaning: "Blue-eyed; Roman empress name" },
  { name: "Adele", gender: "Female", style: "Regional", region: "Lombardy", pronunciation: "ah-DEH-leh", meaning: "Noble; serene" },

  // Female — Aristocratic
  { name: "Lucrezia", gender: "Female", style: "Aristocratic", region: "Lazio", pronunciation: "loo-KREH-tsyah", meaning: "Wealth; prosperity" },
  { name: "Eleonora", gender: "Female", style: "Aristocratic", region: "Tuscany", pronunciation: "eh-leh-oh-NOH-rah", meaning: "Shining light; compassion" },
  { name: "Caterina", gender: "Female", style: "Aristocratic", region: "Tuscany", pronunciation: "kah-teh-REE-nah", meaning: "Pure; noble Medici queen" },
  { name: "Costanza", gender: "Female", style: "Aristocratic", region: "Sicily", pronunciation: "kohs-TAHN-tsah", meaning: "Steadfastness; constancy" },
  { name: "Margherita", gender: "Female", style: "Aristocratic", region: "Lombardy", pronunciation: "mahr-geh-REE-tah", meaning: "Pearl; daisy" },
  { name: "Isabella", gender: "Female", style: "Aristocratic", region: "Veneto", pronunciation: "ee-zah-BEL-lah", meaning: "Devoted to God" },
  { name: "Olimpia", gender: "Female", style: "Aristocratic", region: "Lazio", pronunciation: "oh-LEEM-pyah", meaning: "From Mount Olympus" },
  { name: "Carlotta", gender: "Female", style: "Aristocratic", region: "Campania", pronunciation: "kahr-LOHT-tah", meaning: "Free and noble" },

  // Neutral — Classic / Modern / Regional / Aristocratic
  { name: "Andrea", gender: "Neutral", style: "Classic", region: "Lombardy", pronunciation: "ahn-DREH-ah", meaning: "Brave; strong (classic unisex in Italy & abroad)" },
  { name: "Celeste", gender: "Neutral", style: "Classic", region: "Tuscany", pronunciation: "cheh-LES-teh", meaning: "Heavenly; sky-blue" },
  { name: "Felice", gender: "Neutral", style: "Classic", region: "Campania", pronunciation: "feh-LEE-cheh", meaning: "Happy; fortunate" },
  { name: "Nadia", gender: "Neutral", style: "Modern", region: "Lazio", pronunciation: "NAH-dyah", meaning: "Hope; delicate" },
  { name: "Elia", gender: "Neutral", style: "Modern", region: "Veneto", pronunciation: "eh-LEE-ah", meaning: "My God is Yahweh; sunlit" },
  { name: "Mattia", gender: "Neutral", style: "Modern", region: "Lombardy", pronunciation: "maht-TEE-ah", meaning: "Gift of God" },
  { name: "Sasha", gender: "Neutral", style: "Modern", region: "Lazio", pronunciation: "SAH-shah", meaning: "Defender of humanity" },
  { name: "Sole", gender: "Neutral", style: "Modern", region: "Tuscany", pronunciation: "SOH-leh", meaning: "Sun; warmth" },
  { name: "Diamante", gender: "Neutral", style: "Aristocratic", region: "Veneto", pronunciation: "dyah-MAHN-teh", meaning: "Diamond; unbreakable" },
  { name: "Luce", gender: "Neutral", style: "Aristocratic", region: "Tuscany", pronunciation: "LOO-cheh", meaning: "Pure light" },
  { name: "Fiore", gender: "Neutral", style: "Regional", region: "Campania", pronunciation: "FYOH-reh", meaning: "Flower; blossom" },
  { name: "Pace", gender: "Neutral", style: "Regional", region: "Sicily", pronunciation: "PAH-cheh", meaning: "Peace" },
  { name: "Dante", gender: "Neutral", style: "Aristocratic", region: "Tuscany", pronunciation: "DAHN-teh", meaning: "Enduring; steadfast" },
  { name: "Giacinta", gender: "Neutral", style: "Regional", region: "Lazio", pronunciation: "jah-CHEEN-tah", meaning: "Hyacinth blossom" },
  { name: "Amabile", gender: "Neutral", style: "Aristocratic", region: "Lombardy", pronunciation: "ah-MAH-bee-leh", meaning: "Lovable; gracious" },
  { name: "Valente", gender: "Neutral", style: "Regional", region: "Veneto", pronunciation: "vah-LEN-teh", meaning: "Strong; vigorous" },
];

export const ITALIAN_SURNAMES: readonly ItalianSurname[] = [
  // Classic
  { surname: "Rossi", style: "Classic", region: "Lombardy", pronunciation: "ROHS-see", meaning: "Red-haired; Italy's most iconic surname" },
  { surname: "Russo", style: "Classic", region: "Campania", pronunciation: "ROOS-soh", meaning: "Red-haired (southern form of Rossi)" },
  { surname: "Ferrari", style: "Classic", region: "Lombardy", pronunciation: "fehr-RAH-ree", meaning: "Blacksmith; ironworker" },
  { surname: "Esposito", style: "Classic", region: "Campania", pronunciation: "es-POH-zee-toh", meaning: "Placed out; historic Neapolitan surname" },
  { surname: "Bianchi", style: "Classic", region: "Tuscany", pronunciation: "BYAHN-kee", meaning: "White; fair-haired" },
  { surname: "Romano", style: "Classic", region: "Lazio", pronunciation: "roh-MAH-noh", meaning: "From Rome" },
  { surname: "Colombo", style: "Classic", region: "Lombardy", pronunciation: "koh-LOHM-boh", meaning: "Dove; symbol of peace" },
  { surname: "Ricci", style: "Classic", region: "Lazio", pronunciation: "REET-chee", meaning: "Curly-haired" },
  { surname: "Marino", style: "Classic", region: "Campania", pronunciation: "mah-REE-noh", meaning: "Of the sea" },
  { surname: "Greco", style: "Classic", region: "Sicily", pronunciation: "GREH-koh", meaning: "Greek; from Magna Graecia" },
  { surname: "Bruno", style: "Classic", region: "Sicily", pronunciation: "BROO-noh", meaning: "Brown-haired; dark" },
  { surname: "Gallo", style: "Classic", region: "Veneto", pronunciation: "GAHL-loh", meaning: "Rooster; proud and watchful" },

  // Modern
  { surname: "Moretti", style: "Modern", region: "Tuscany", pronunciation: "moh-RET-tee", meaning: "Dark-haired; little Moor" },
  { surname: "Fontana", style: "Modern", region: "Lombardy", pronunciation: "fohn-TAH-nah", meaning: "Fountain; natural spring" },
  { surname: "Santoro", style: "Modern", region: "Campania", pronunciation: "sahn-TOH-roh", meaning: "All Saints' Day" },
  { surname: "Rinaldi", style: "Modern", region: "Lazio", pronunciation: "ree-NAHL-dee", meaning: "Son of Rinaldo; wise ruler" },
  { surname: "Caruso", style: "Modern", region: "Sicily", pronunciation: "kah-ROO-zoh", meaning: "Boy; young apprentice in Sicilian" },
  { surname: "Ferrara", style: "Modern", region: "Campania", pronunciation: "fehr-RAH-rah", meaning: "From Ferrara; iron forge" },
  { surname: "Pellegrini", style: "Modern", region: "Tuscany", pronunciation: "pel-leh-GREE-nee", meaning: "Pilgrim; traveler" },
  { surname: "Marchetti", style: "Modern", region: "Veneto", pronunciation: "mahr-KET-tee", meaning: "Little Marco; descendant of Marco" },
  { surname: "Leone", style: "Modern", region: "Sicily", pronunciation: "leh-OH-neh", meaning: "Lion; courageous" },
  { surname: "Longo", style: "Modern", region: "Veneto", pronunciation: "LOHN-goh", meaning: "Tall; long" },
  { surname: "Gentile", style: "Modern", region: "Lazio", pronunciation: "jen-TEE-leh", meaning: "Gentle; courteous; noble" },
  { surname: "Martini", style: "Modern", region: "Tuscany", pronunciation: "mahr-TEE-nee", meaning: "Descendant of Martino" },

  // Regional
  { surname: "Bellini", style: "Regional", region: "Veneto", pronunciation: "bel-LEE-nee", meaning: "Handsome; charming" },
  { surname: "Lombardi", style: "Regional", region: "Lombardy", pronunciation: "lohm-BAHR-dee", meaning: "From Lombardy" },
  { surname: "Messina", style: "Regional", region: "Sicily", pronunciation: "mes-SEE-nah", meaning: "From the Sicilian port of Messina" },
  { surname: "Fiorentino", style: "Regional", region: "Tuscany", pronunciation: "fyoh-ren-TEE-noh", meaning: "From Florence" },
  { surname: "Napolitano", style: "Regional", region: "Campania", pronunciation: "nah-poh-lee-TAH-noh", meaning: "From Naples" },
  { surname: "Trevisan", style: "Regional", region: "Veneto", pronunciation: "treh-vee-ZAHN", meaning: "From Treviso" },
  { surname: "Catania", style: "Regional", region: "Sicily", pronunciation: "kah-TAH-nyah", meaning: "From Catania at the foot of Mount Etna" },
  { surname: "Bresciani", style: "Regional", region: "Lombardy", pronunciation: "breh-SHAH-nee", meaning: "From Brescia" },
  { surname: "Toscano", style: "Regional", region: "Tuscany", pronunciation: "tohs-KAH-noh", meaning: "From Tuscany" },
  { surname: "Sabino", style: "Regional", region: "Lazio", pronunciation: "sah-BEE-noh", meaning: "From the Sabine hills near Rome" },

  // Aristocratic
  { surname: "Visconti", style: "Aristocratic", region: "Lombardy", pronunciation: "vees-KOHN-tee", meaning: "Viscount; historic rulers of Milan" },
  { surname: "Conti", style: "Aristocratic", region: "Lazio", pronunciation: "KOHN-tee", meaning: "Count; noble title" },
  { surname: "De Luca", style: "Aristocratic", region: "Campania", pronunciation: "deh LOO-kah", meaning: "Of the house of Luca" },
  { surname: "D'Angelo", style: "Aristocratic", region: "Sicily", pronunciation: "DAHN-jeh-loh", meaning: "Of the angel; messenger" },
  { surname: "Medici", style: "Aristocratic", region: "Tuscany", pronunciation: "MEH-dee-chee", meaning: "Physicians; Renaissance patrons of Florence" },
  { surname: "Corsini", style: "Aristocratic", region: "Tuscany", pronunciation: "kohr-SEE-nee", meaning: "Noble Florentine banking lineage" },
  { surname: "Valenti", style: "Aristocratic", region: "Veneto", pronunciation: "vah-LEN-tee", meaning: "Valiant; strong" },
  { surname: "Farnese", style: "Aristocratic", region: "Lazio", pronunciation: "fahr-NEH-zeh", meaning: "Oak grove; Renaissance ducal house" },
  { surname: "Grimaldi", style: "Aristocratic", region: "Lombardy", pronunciation: "gree-MAHL-dee", meaning: "Helmeted ruler; ancient noble house" },
  { surname: "Sanseverino", style: "Aristocratic", region: "Campania", pronunciation: "sahn-seh-veh-REE-noh", meaning: "Princely Neapolitan house of San Severino" },
];

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function getItalianNameComboCount(): number {
  return ITALIAN_GIVEN_NAMES.length * ITALIAN_SURNAMES.length;
}

export function generateItalianNameBatch(
  filters: ItalianNameFilters,
  count: number,
  usedKeys: readonly string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: ItalianNameResult[]; nextUsed: string[] } {
  const givenPool = ITALIAN_GIVEN_NAMES.filter((g) => {
    if (filters.gender !== "all" && g.gender !== filters.gender) return false;
    if (filters.style !== "all" && g.style !== filters.style) return false;
    if (filters.region !== "all" && g.region !== filters.region) return false;
    return true;
  });

  const effectiveGivenPool =
    givenPool.length > 0
      ? givenPool
      : ITALIAN_GIVEN_NAMES.filter((g) => {
          if (filters.gender !== "all" && g.gender !== filters.gender) return false;
          if (filters.style !== "all" && g.style !== filters.style) return false;
          return true;
        });

  const finalGivenPool = effectiveGivenPool.length > 0 ? effectiveGivenPool : ITALIAN_GIVEN_NAMES;

  const surnamePool = ITALIAN_SURNAMES.filter((s) => {
    if (filters.style !== "all" && s.style !== filters.style) return false;
    if (filters.region !== "all" && s.region !== filters.region) return false;
    return true;
  });

  const effectiveSurnamePool =
    surnamePool.length > 0
      ? surnamePool
      : ITALIAN_SURNAMES.filter((s) => filters.style === "all" || s.style === filters.style);

  const finalSurnamePool = effectiveSurnamePool.length > 0 ? effectiveSurnamePool : ITALIAN_SURNAMES;

  const usedSet = new Set(noRepeat ? usedKeys : []);
  const drawn: ItalianNameResult[] = [];
  const nextUsed = [...usedKeys];

  let attempts = 0;
  const maxAttempts = Math.max(count * 35, 140);

  while (drawn.length < count && attempts < maxAttempts) {
    attempts++;
    const given = pick(finalGivenPool, rng);
    const sur = pick(finalSurnamePool, rng);

    const displayName =
      filters.format === "first"
        ? given.name
        : filters.format === "surname"
          ? sur.surname
          : `${given.name} ${sur.surname}`;
    const key = displayName.toLowerCase();

    if (noRepeat && usedSet.has(key)) continue;

    const pronunciation =
      filters.format === "first"
        ? given.pronunciation
        : filters.format === "surname"
          ? sur.pronunciation
          : `${given.pronunciation} ${sur.pronunciation}`;

    const meaning =
      filters.format === "first"
        ? given.meaning
        : filters.format === "surname"
          ? sur.meaning
          : `${given.name}: ${given.meaning} · ${sur.surname}: ${sur.meaning}`;

    const region = filters.format === "surname" ? sur.region : given.region;
    const style = filters.format === "surname" ? sur.style : given.style;

    usedSet.add(key);
    nextUsed.push(key);
    drawn.push({
      id: `${key.replace(/[^a-z0-9]+/g, "-")}-${drawn.length}`,
      displayName,
      firstName: given.name,
      surname: sur.surname,
      gender: given.gender,
      style,
      region,
      pronunciation,
      meaning,
      format: filters.format,
    });
  }

  while (drawn.length < count) {
    const given = pick(finalGivenPool, rng);
    const sur = pick(finalSurnamePool, rng);
    const displayName =
      filters.format === "first"
        ? given.name
        : filters.format === "surname"
          ? sur.surname
          : `${given.name} ${sur.surname}`;
    drawn.push({
      id: `fallback-${drawn.length}-${Math.floor(rng() * 10000)}`,
      displayName,
      firstName: given.name,
      surname: sur.surname,
      gender: given.gender,
      style: filters.format === "surname" ? sur.style : given.style,
      region: filters.format === "surname" ? sur.region : given.region,
      pronunciation:
        filters.format === "first"
          ? given.pronunciation
          : filters.format === "surname"
            ? sur.pronunciation
            : `${given.pronunciation} ${sur.pronunciation}`,
      meaning:
        filters.format === "first"
          ? given.meaning
          : filters.format === "surname"
            ? sur.meaning
            : `${given.name}: ${given.meaning} · ${sur.surname}: ${sur.meaning}`,
      format: filters.format,
    });
  }

  return { drawn, nextUsed };
}

export function formatItalianCopyText(items: readonly ItalianNameResult[]): string {
  return items
    .map((item) => `${item.displayName} (${item.pronunciation}) — ${item.meaning}`)
    .join("\n");
}

export const INITIAL_ITALIAN_NAMES: readonly ItalianNameResult[] = [
  {
    id: "lorenzo-moretti-0",
    displayName: "Lorenzo Moretti",
    firstName: "Lorenzo",
    surname: "Moretti",
    gender: "Male",
    style: "Modern",
    region: "Tuscany",
    pronunciation: "loh-REN-tsoh moh-RET-tee",
    meaning: "Lorenzo: Crowned with laurel · Moretti: Dark-haired; little Moor",
    format: "full",
  },
  {
    id: "chiara-bianchi-1",
    displayName: "Chiara Bianchi",
    firstName: "Chiara",
    surname: "Bianchi",
    gender: "Female",
    style: "Classic",
    region: "Tuscany",
    pronunciation: "KYAH-rah BYAHN-kee",
    meaning: "Chiara: Bright; clear; luminous · Bianchi: White; fair-haired",
    format: "full",
  },
  {
    id: "andrea-fontana-2",
    displayName: "Andrea Fontana",
    firstName: "Andrea",
    surname: "Fontana",
    gender: "Neutral",
    style: "Classic",
    region: "Lombardy",
    pronunciation: "ahn-DREH-ah fohn-TAH-nah",
    meaning: "Andrea: Brave; strong · Fontana: Fountain; natural spring",
    format: "full",
  },
  {
    id: "lucrezia-visconti-3",
    displayName: "Lucrezia Visconti",
    firstName: "Lucrezia",
    surname: "Visconti",
    gender: "Female",
    style: "Aristocratic",
    region: "Lazio",
    pronunciation: "loo-KREH-tsyah vees-KOHN-tee",
    meaning: "Lucrezia: Wealth; prosperity · Visconti: Viscount; historic rulers of Milan",
    format: "full",
  },
  {
    id: "salvatore-messina-4",
    displayName: "Salvatore Messina",
    firstName: "Salvatore",
    surname: "Messina",
    gender: "Male",
    style: "Regional",
    region: "Sicily",
    pronunciation: "sahl-vah-TOH-reh mes-SEE-nah",
    meaning: "Salvatore: Savior · Messina: From the Sicilian port of Messina",
    format: "full",
  },
  {
    id: "sole-bellini-5",
    displayName: "Sole Bellini",
    firstName: "Sole",
    surname: "Bellini",
    gender: "Neutral",
    style: "Modern",
    region: "Tuscany",
    pronunciation: "SOH-leh bel-LEE-nee",
    meaning: "Sole: Sun; warmth · Bellini: Handsome; charming",
    format: "full",
  },
];
