// Historically researched Roman Tria Nomina & Arena naming dataset for /roman-name-generator.
// Implements authentic Praenomen + Nomen (Gens) + Cognomen conventions across Male, Female,
// Senator, Gladiator & Imperial styles with Latin etymologies and historical notes.

export const ROMAN_STYLES = [
  "Male",
  "Female",
  "Senator",
  "Gladiator",
  "Imperial",
] as const;

export type RomanStyle = (typeof ROMAN_STYLES)[number];

export interface RomanPart {
  label: string; // e.g., "Praenomen", "Nomen (Gens)", "Cognomen", "Arena Name", "Class"
  value: string;
  meaning: string;
}

export interface RomanNameEntry {
  id: string;
  fullName: string;
  style: RomanStyle;
  abbreviation?: string;
  parts: RomanPart[];
  latinSummary: string;
  historicalNote: string;
}

export interface PraenomenDef {
  name: string;
  abbr: string;
  meaning: string;
  senatorial: boolean;
}

export interface NomenDef {
  male: string;
  female: string;
  meaning: string;
  rank: "Patrician" | "Plebeian" | "Imperial";
  gensNote: string;
}

export interface CognomenDef {
  male: string;
  female: string;
  meaning: string;
  tags: ("citizen" | "senator" | "imperial")[];
}

export interface GladiatorDef {
  name: string;
  meaning: string;
  arenaClass: string;
  classDesc: string;
  originNote: string;
}

// 18 Classical Roman Praenomina with epigraphic abbreviations
export const ROMAN_PRAENOMINA: PraenomenDef[] = [
  { name: "Marcus", abbr: "M.", meaning: "Dedicated to Mars, god of war", senatorial: true },
  { name: "Gaius", abbr: "C.", meaning: "Rejoicing / glad (traditional archaic C. spelling)", senatorial: true },
  { name: "Lucius", abbr: "L.", meaning: "Born at daybreak; light (lux)", senatorial: true },
  { name: "Publius", abbr: "P.", meaning: "Of the people (populus)", senatorial: true },
  { name: "Quintus", abbr: "Q.", meaning: "Fifth-born son or born in the fifth month", senatorial: true },
  { name: "Titus", abbr: "T.", meaning: "Honored; Sabine origin tied to protection", senatorial: true },
  { name: "Gnaeus", abbr: "Cn.", meaning: "Marked at birth (naevus)", senatorial: true },
  { name: "Sextus", abbr: "Sex.", meaning: "Sixth-born son", senatorial: true },
  { name: "Aulus", abbr: "A.", meaning: "Nourished; favored of the gods", senatorial: true },
  { name: "Decimus", abbr: "D.", meaning: "Tenth-born son", senatorial: true },
  { name: "Tiberius", abbr: "Ti.", meaning: "Of the River Tiber", senatorial: true },
  { name: "Appius", abbr: "Ap.", meaning: "Sabine aristocratic name iconic to the Claudii", senatorial: true },
  { name: "Servius", abbr: "Ser.", meaning: "Kept safe; preserved (servare)", senatorial: true },
  { name: "Spurius", abbr: "Sp.", meaning: "Ancient Etruscan-root praenomen of early patricians", senatorial: false },
  { name: "Manius", abbr: "M'.", meaning: "Born in the morning (mane)", senatorial: true },
  { name: "Numerius", abbr: "N.", meaning: "Prompt; swift to deliver", senatorial: false },
  { name: "Vibius", abbr: "V.", meaning: "Lively; full of vigor", senatorial: false },
  { name: "Kaeso", abbr: "K.", meaning: "Delivered by cutting; archaic patrician Fabii name", senatorial: true },
];

// 32 Historically Attested Roman Nomina Gentilicia (Clan / Gens names)
export const ROMAN_NOMINA: NomenDef[] = [
  { male: "Julius", female: "Julia", meaning: "Descended from Iulus; downy-bearded", rank: "Imperial", gensNote: "Patrician gens Iulia of Alba Longa, famed for Julius Caesar and the Julio-Claudian dynasty." },
  { male: "Cornelius", female: "Cornelia", meaning: "Horn-like; from cornu (strength or cornel tree)", rank: "Patrician", gensNote: "One of Rome's largest and most influential patrician clans, home of the Scipiones and Sulla." },
  { male: "Claudius", female: "Claudia", meaning: "From claudus; originally Sabine clan Clausus", rank: "Imperial", gensNote: "Ancient Sabine patrician gens known for building the Via Appia and producing early emperors." },
  { male: "Aurelius", female: "Aurelia", meaning: "Golden; gilded (aureus)", rank: "Imperial", gensNote: "Prominent gens elevated to imperial stature under Marcus Aurelius and the Antonines." },
  { male: "Valerius", female: "Valeria", meaning: "Strong, healthy, vigorous (valere)", rank: "Patrician", gensNote: "Founding patrician clan of the Roman Republic, champions of citizen legal rights." },
  { male: "Fabius", female: "Fabia", meaning: "Bean grower (faba); agrarian heritage", rank: "Patrician", gensNote: "Historic patrician gens celebrated for Quintus Fabius Maximus's patient strategy against Hannibal." },
  { male: "Aemilius", female: "Aemilia", meaning: "Rivaling, striving, eager (aemulus)", rank: "Patrician", gensNote: "Distinguished patrician family tied to the Basilica Aemilia and the Via Aemilia." },
  { male: "Flavius", female: "Flavia", meaning: "Golden-haired, tawny (flavus)", rank: "Imperial", gensNote: "Sabine plebeian clan that founded the Flavian dynasty and built the Colosseum." },
  { male: "Cassius", female: "Cassia", meaning: "Helmeted or hollow (cassis)", rank: "Plebeian", gensNote: "Ancient Roman gens prominent in Republican politics, law, and provincial governance." },
  { male: "Antonius", female: "Antonia", meaning: "Priceless; ancient Etruscan-origin gens name", rank: "Plebeian", gensNote: "Influential equestrian and senatorial family known for orators and the triumvir Mark Antony." },
  { male: "Tullius", female: "Tullia", meaning: "From an archaic Etruscan root linked to flowing springs", rank: "Plebeian", gensNote: "Arpinum-rooted gens made immortal by the orator and consul Marcus Tullius Cicero." },
  { male: "Sempronius", female: "Sempronia", meaning: "Ever-prudent or ancient Sabine clan root", rank: "Plebeian", gensNote: "Distinguished Republican gens of the Gracchus brothers, reformers of Roman land law." },
  { male: "Licinius", female: "Licinia", meaning: "Upturned; Etruscan-origin gens", rank: "Plebeian", gensNote: "Wealthy plebeian noble clan whose Lex Licinia opened the consulship to plebeians." },
  { male: "Domitius", female: "Domitia", meaning: "Tamed, mastered (domitus)", rank: "Plebeian", gensNote: "Powerful noble gens allied by marriage to the imperial Julio-Claudian line." },
  { male: "Octavius", female: "Octavia", meaning: "Eighth (octavus)", rank: "Imperial", gensNote: "Equestrian clan of Velitrae that rose to supreme power through Octavian (Augustus)." },
  { male: "Sulpicius", female: "Sulpicia", meaning: "Of noble Sabine stock", rank: "Patrician", gensNote: "Ancient patrician family famous for jurists, consuls, and the poetess Sulpicia." },
  { male: "Calpurnius", female: "Calpurnia", meaning: "Claimed descent from Calpus, son of King Numa", rank: "Plebeian", gensNote: "Respected senatorial clan linked to Julius Caesar's wife Calpurnia and many consuls." },
  { male: "Junius", female: "Junia", meaning: "Dedicated to Juno, queen of the gods", rank: "Plebeian", gensNote: "Storied Republican clan tracing its prestige to Lucius Junius Brutus, founder of the Republic." },
  { male: "Horatius", female: "Horatia", meaning: "Guardian of the hours or Etruscan clan name", rank: "Patrician", gensNote: "Famed both for the legendary bridge defender Horatius Cocles and the lyric poet Horace." },
  { male: "Terentius", female: "Terentia", meaning: "Tender or Sabine clan root", rank: "Plebeian", gensNote: "Senatorial family prominent in the Second Punic War and Republican literature." },
  { male: "Servilius", female: "Servilia", meaning: "Preserver; Alba Longa patrician origin", rank: "Patrician", gensNote: "One of the original Alba Longa patrician houses admitted to the early Roman Senate." },
  { male: "Porcius", female: "Porcia", meaning: "Swine-keeper (porcus); traditional rural Roman cognomen-turned-gens", rank: "Plebeian", gensNote: "Tusculum clan made famous by Cato the Elder and Cato the Younger for austere virtue." },
  { male: "Marcius", female: "Marcia", meaning: "Of Mars (Martius)", rank: "Plebeian", gensNote: "Claimed descent from King Ancus Marcius and built the great Aqua Marcia aqueduct." },
  { male: "Caecilius", female: "Caecilia", meaning: "Dim-sighted (caecus); archaic clan name", rank: "Plebeian", gensNote: "Powerhouse senatorial gens of the Metelli, dominant in late Republican Rome." },
  { male: "Pompeius", female: "Pompeia", meaning: "Oscan word for five (pompe)", rank: "Plebeian", gensNote: "Picenum-rooted clan led to military glory by Gnaeus Pompeius Magnus." },
  { male: "Manlius", female: "Manlia", meaning: "Morning-born; derived from Manius", rank: "Patrician", gensNote: "Ancient patrician clan famed for defending the Capitoline Hill against the Gauls." },
  { male: "Livius", female: "Livia", meaning: "Blue-gray, envious, or Etruscan clan origin", rank: "Imperial", gensNote: "Noble gens of Empress Livia Drusilla and the great Roman historian Titus Livius." },
  { male: "Ulpius", female: "Ulpia", meaning: "Wolf-like (from Osco-Umbrian ulpus)", rank: "Imperial", gensNote: "Hispania-settled imperial gens of Emperor Trajan, who expanded Rome to its greatest extent." },
  { male: "Aelius", female: "Aelia", meaning: "Sun-touched (linked to Greek helios or Roman Etruscan root)", rank: "Imperial", gensNote: "Imperial clan of Emperor Hadrian, builder of Hadrian's Wall and the rebuilt Pantheon." },
  { male: "Septimius", female: "Septimia", meaning: "Seventh (septimus)", rank: "Imperial", gensNote: "North African-rooted imperial dynasty founded by Emperor Septimius Severus of Leptis Magna." },
  { male: "Plinius", female: "Plinia", meaning: "Northern Italian gens of Comum", rank: "Plebeian", gensNote: "Scholarly equestrian and senatorial family of Pliny the Elder and Pliny the Younger." },
  { male: "Petronius", female: "Petronia", meaning: "Steadfast rock (petra) or Etruscan clan", rank: "Plebeian", gensNote: "Refined senatorial family associated with Roman satire and imperial courtly taste." },
];

// 34 Historically Attested Roman Cognomina
export const ROMAN_COGNOMINA: CognomenDef[] = [
  { male: "Maximus", female: "Maxima", meaning: "Greatest", tags: ["citizen", "senator", "imperial"] },
  { male: "Severus", female: "Severa", meaning: "Stern, serious, resolute", tags: ["citizen", "senator", "imperial"] },
  { male: "Felix", female: "Felicia", meaning: "Lucky, favored by fortune", tags: ["citizen", "senator"] },
  { male: "Magnus", female: "Magna", meaning: "Great, mighty", tags: ["senator", "imperial"] },
  { male: "Priscus", female: "Prisca", meaning: "Ancient, venerable, elder", tags: ["citizen", "senator"] },
  { male: "Rufus", female: "Rufa", meaning: "Red-haired, ruddy", tags: ["citizen", "senator"] },
  { male: "Longinus", female: "Longina", meaning: "Tall, far-reaching", tags: ["citizen", "senator"] },
  { male: "Pulcher", female: "Pulchra", meaning: "Handsome, fair, noble", tags: ["senator"] },
  { male: "Sabinus", female: "Sabina", meaning: "Of the Sabine people", tags: ["citizen", "senator"] },
  { male: "Marcellus", female: "Marcella", meaning: "Young warrior of Mars", tags: ["citizen", "senator", "imperial"] },
  { male: "Drusus", female: "Drusilla", meaning: "Strong, steadfast", tags: ["senator", "imperial"] },
  { male: "Justus", female: "Justa", meaning: "Just, upright, fair", tags: ["citizen", "senator"] },
  { male: "Clemens", female: "Clementia", meaning: "Merciful, gentle, calm", tags: ["citizen", "senator", "imperial"] },
  { male: "Pius", female: "Pia", meaning: "Dutiful, devoted, pious", tags: ["senator", "imperial"] },
  { male: "Victor", female: "Victoria", meaning: "Conqueror, victorious", tags: ["citizen", "imperial"] },
  { male: "Scipio", female: "Scipionia", meaning: "Staff, rod of command", tags: ["senator"] },
  { male: "Cato", female: "Catonia", meaning: "Wise, shrewd, sharp-minded", tags: ["senator"] },
  { male: "Brutus", female: "Bruta", meaning: "Heavy, serious, steadfast", tags: ["senator"] },
  { male: "Crassus", female: "Crassa", meaning: "Substantial, solid, prosperous", tags: ["senator"] },
  { male: "Aquila", female: "Aquilina", meaning: "Eagle, legionary standard", tags: ["citizen", "senator"] },
  { male: "Corvus", female: "Corvina", meaning: "Raven, omen of victory", tags: ["senator"] },
  { male: "Florus", female: "Flora", meaning: "Blooming, flourishing", tags: ["citizen"] },
  { male: "Lucanus", female: "Lucana", meaning: "From Lucania; bright", tags: ["citizen"] },
  { male: "Silvanus", female: "Silvana", meaning: "Of the woodlands", tags: ["citizen"] },
  { male: "Fidelis", female: "Fidelia", meaning: "Faithful, loyal", tags: ["citizen"] },
  { male: "Varro", female: "Varronia", meaning: "Durable, resolute", tags: ["senator"] },
  { male: "Augustus", female: "Augusta", meaning: "Venerable, majestic, consecrated", tags: ["imperial"] },
  { male: "Germanicus", female: "Germanica", meaning: "Victor in Germania (imperial honorific)", tags: ["imperial"] },
  { male: "Britannicus", female: "Britannica", meaning: "Victor in Britannia (imperial honorific)", tags: ["imperial"] },
  { male: "Dacicus", female: "Dacica", meaning: "Conqueror of Dacia (Trajanic title)", tags: ["imperial"] },
  { male: "Invictus", female: "Invicta", meaning: "Unconquered, undefeated", tags: ["imperial"] },
  { male: "Constans", female: "Constantia", meaning: "Steadfast, unwavering", tags: ["citizen", "imperial"] },
  { male: "Secundus", female: "Secunda", meaning: "Second-born; favorable", tags: ["citizen"] },
  { male: "Tertius", female: "Tertia", meaning: "Third-born", tags: ["citizen"] },
];

// 28 Historically Grounded Gladiator Arena Names & Fighting Classes
export const ROMAN_GLADIATORS: GladiatorDef[] = [
  { name: "Flamma", meaning: "Flame", arenaClass: "Secutor", classDesc: "Pursuer with smooth helmet, gladius & tall shield", originNote: "Attested on a Sicilian gravestone: a Syrian gladiator who won freedom four times yet chose to keep fighting." },
  { name: "Spiculus", meaning: "Sharp point / stinger", arenaClass: "Murmillo", classDesc: "Heavy infantry style with crested fish-motif helmet & scutum", originNote: "Historically celebrated first-century arena favorite admired by Emperor Nero." },
  { name: "Priscus", meaning: "The Elder / Veteran", arenaClass: "Murmillo", classDesc: "Heavy infantry style with crested helmet & gladius", originNote: "Immortalized by the poet Martial for his famous draw at the Colosseum's inaugural games in 80 CE." },
  { name: "Verus", meaning: "The True / Genuine", arenaClass: "Murmillo", classDesc: "Heavy infantry style with crested helmet & gladius", originNote: "Fought Priscus to an exhausted stalemate; Emperor Titus granted both men the wooden rudis of freedom." },
  { name: "Celadus", meaning: "Roar of the crowd", arenaClass: "Thraex", classDesc: "Thracian fighter with curved sica blade & small round-cornered shield", originNote: "Known from Pompeii graffiti praising him as the darling of the amphitheater." },
  { name: "Hermes", meaning: "Swift messenger", arenaClass: "Dimachaerus", classDesc: "Dual-wielding specialist fighting with two daggers", originNote: "Praised in Martial's Epigrams as an all-around master of multiple arena weapons." },
  { name: "Crixus", meaning: "Curly-haired (Gaulish)", arenaClass: "Murmillo", classDesc: "Heavy infantry style trained at the Ludus of Capua", originNote: "Historic Gaulish gladiator and lieutenant during the Third Servile War." },
  { name: "Invictus", meaning: "Unconquered", arenaClass: "Secutor", classDesc: "Heavy pursuer built to counter net-fighters", originNote: "Classic arena stage-name granted to undefeated crowd champions." },
  { name: "Tigris", meaning: "Tiger", arenaClass: "Bestiarius", classDesc: "Agile arena combatant armed with spear and whip", originNote: "Fierce animal nom de guerre popular in North African and Italian ludus schools." },
  { name: "Fulgur", meaning: "Lightning flash", arenaClass: "Retiarius", classDesc: "Unarmored speed fighter wielding weighted net & trident", originNote: "Given to swift net-fighters who struck before heavy armor could turn." },
  { name: "Draco", meaning: "Serpent / Dragon", arenaClass: "Thraex", classDesc: "Curved-blade specialist known for feints around tall shields", originNote: "Echoed the bronze wind-sock standards carried by late Roman cavalry." },
  { name: "Ferrum", meaning: "Iron", arenaClass: "Provocator", classDesc: "Challenger wearing breastplate, visor helmet & straight gladius", originNote: "Evoked iron endurance during opening bouts of the munera." },
  { name: "Triumphus", meaning: "Triumph / Victory", arenaClass: "Eques", classDesc: "Mounted arena fighter opening afternoon games with lance & sword", originNote: "A crowd-pleasing stage name invoking a general's victory parade." },
  { name: "Pardus", meaning: "Leopard", arenaClass: "Retiarius", classDesc: "Fast-footed trident and net duelist", originNote: "Celebrated agility and sudden pouncing lunges across the arena sand." },
  { name: "Vindex", meaning: "Avenger / Protector", arenaClass: "Provocator", classDesc: "Balanced armored duelist matched exclusively against fellow Provocatores", originNote: "Adopted by veteran fighters seeking to earn their wooden rudis." },
  { name: "Aquilinus", meaning: "Eagle-eyed", arenaClass: "Essedarius", classDesc: "Chariot fighter inspired by Celtic battle chariots", originNote: "Commonly awarded to charioteers with sharp timing at full gallop." },
  { name: "Lupus", meaning: "Wolf", arenaClass: "Hoplomachus", classDesc: "Greek-inspired spearman with small round bronze shield", originNote: "Invoked Rome's sacred she-wolf and relentless pack tenacity." },
  { name: "Pugnax", meaning: "Combative / Ready to fight", arenaClass: "Thraex", classDesc: "Aggressive curved-sica duelist", originNote: "Directly attested in Roman inscriptions from provincial amphitheaters." },
  { name: "Celer", meaning: "Swift / Fleet-footed", arenaClass: "Retiarius", classDesc: "Light-armored trident and weighted-net fighter", originNote: "Classic stage name for fighters relying on speed over heavy greaves." },
  { name: "Ferox", meaning: "Fierce / Bold", arenaClass: "Secutor", classDesc: "Close-quarters gladius specialist", originNote: "Attested across multiple Roman military and arena epitaphs." },
  { name: "Aureus", meaning: "Golden", arenaClass: "Eques", classDesc: "Silvered-helmet horseback duelist", originNote: "Named for gilded helmet crests and lucrative patron sponsorships." },
  { name: "Gladius", meaning: "Short sword", arenaClass: "Provocator", classDesc: "Classic sword-and-shield challenger", originNote: "Named directly after the iconic double-edged Roman infantry blade." },
  { name: "Castor", meaning: "Shining twin / Horseman", arenaClass: "Eques", classDesc: "Mounted gladiator fighting with spear and short blade", originNote: "Honored Castor, patron twin of Roman horsemen and arena riders." },
  { name: "Syrus", meaning: "The Syrian", arenaClass: "Hoplomachus", classDesc: "Spear-and-dagger fighter modeled on Greek hoplites", originNote: "Geographic stage-names often highlighted a fighter's distant provincial origin." },
  { name: "Afer", meaning: "The African", arenaClass: "Murmillo", classDesc: "Heavy shield-and-sword arena veteran", originNote: "Provincial fighters from Carthage and Numidia were prized across Italy's arenas." },
  { name: "Scutum", meaning: "Tower shield", arenaClass: "Murmillo", classDesc: "Defensive powerhouse behind a curved rectangular shield", originNote: "Celebrated an impenetrable guard that broke opponents' momentum." },
  { name: "Rutilus", meaning: "Fiery red", arenaClass: "Dimachaerus", classDesc: "Fast twin-blade fighter without a shield", originNote: "Referenced crimson tunics and bold, high-risk footwork." },
  { name: "Crescens", meaning: "Rising / Growing stronger", arenaClass: "Retiarius", classDesc: "Net-and-trident specialist", originNote: "Attested in Pompeii graffiti as 'lord of the net' in local arena bouts." },
];

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)] ?? arr[0];
}

export function getRomanPoolSize(style: RomanStyle | "all"): number {
  const citizenCognomina = ROMAN_COGNOMINA.filter((c) => c.tags.includes("citizen")).length;
  const senatorNomina = ROMAN_NOMINA.filter((n) => n.rank === "Patrician" || n.rank === "Imperial").length;
  const senatorPraenomina = ROMAN_PRAENOMINA.filter((p) => p.senatorial).length;
  const senatorCognomina = ROMAN_COGNOMINA.filter((c) => c.tags.includes("senator")).length;
  const imperialNomina = ROMAN_NOMINA.filter((n) => n.rank === "Imperial").length;
  const imperialCognomina = ROMAN_COGNOMINA.filter((c) => c.tags.includes("imperial")).length;

  const sizes: Record<RomanStyle, number> = {
    Male: ROMAN_PRAENOMINA.length * ROMAN_NOMINA.length * citizenCognomina,
    Female: ROMAN_NOMINA.length * ROMAN_COGNOMINA.length,
    Senator: senatorPraenomina * senatorNomina * senatorCognomina,
    Gladiator: ROMAN_GLADIATORS.length,
    Imperial: senatorPraenomina * imperialNomina * imperialCognomina,
  };
  if (style === "all") {
    return Object.values(sizes).reduce((a, b) => a + b, 0);
  }
  return sizes[style];
}

export function generateOneRomanName(
  style: RomanStyle,
  rng: () => number = Math.random,
  excludeNames: ReadonlySet<string> = new Set(),
): RomanNameEntry {
  if (style === "Gladiator") {
    const unused = ROMAN_GLADIATORS.filter(
      (g) => !excludeNames.has(g.name.toLowerCase()),
    );
    const chosen = pick(unused.length > 0 ? unused : ROMAN_GLADIATORS, rng);
    return {
      id: `roman-gladiator-${chosen.name.toLowerCase()}`,
      fullName: `${chosen.name} (${chosen.arenaClass})`,
      style: "Gladiator",
      parts: [
        { label: "Arena Name", value: chosen.name, meaning: chosen.meaning },
        { label: "Fighting Class", value: chosen.arenaClass, meaning: chosen.classDesc },
      ],
      latinSummary: `"${chosen.meaning}" — ${chosen.arenaClass} arena combatant`,
      historicalNote: chosen.originNote,
    };
  }

  for (let attempt = 0; attempt < 40; attempt++) {
    if (style === "Female") {
      const nomen = pick(ROMAN_NOMINA, rng);
      const cognomen = pick(ROMAN_COGNOMINA, rng);
      const fullName = `${nomen.female} ${cognomen.female}`;
      if (excludeNames.has(fullName.toLowerCase())) continue;
      return {
        id: `roman-female-${nomen.female.toLowerCase()}-${cognomen.female.toLowerCase()}`,
        fullName,
        style: "Female",
        parts: [
          { label: "Nomen (Gens)", value: nomen.female, meaning: nomen.meaning },
          { label: "Cognomen", value: cognomen.female, meaning: cognomen.meaning },
        ],
        latinSummary: `${nomen.female} (${nomen.meaning}) · ${cognomen.female} (${cognomen.meaning})`,
        historicalNote: `Roman women traditionally took the feminine form of their father's clan name (${nomen.female}) plus a distinguishing cognomen. ${nomen.gensNote}`,
      };
    }

    if (style === "Senator") {
      const praenomen = pick(ROMAN_PRAENOMINA.filter((p) => p.senatorial), rng);
      const nomen = pick(
        ROMAN_NOMINA.filter((n) => n.rank === "Patrician" || n.rank === "Imperial"),
        rng,
      );
      const cognomen = pick(
        ROMAN_COGNOMINA.filter((c) => c.tags.includes("senator")),
        rng,
      );
      const fullName = `${praenomen.name} ${nomen.male} ${cognomen.male}`;
      if (excludeNames.has(fullName.toLowerCase())) continue;
      return {
        id: `roman-senator-${praenomen.name.toLowerCase()}-${nomen.male.toLowerCase()}-${cognomen.male.toLowerCase()}`,
        fullName,
        style: "Senator",
        abbreviation: `${praenomen.abbr} ${nomen.male} ${cognomen.male}`,
        parts: [
          { label: "Praenomen", value: `${praenomen.name} (${praenomen.abbr})`, meaning: praenomen.meaning },
          { label: "Nomen (Gens)", value: nomen.male, meaning: nomen.meaning },
          { label: "Cognomen", value: cognomen.male, meaning: cognomen.meaning },
        ],
        latinSummary: `${praenomen.meaning} · Clan ${nomen.male} (${nomen.meaning}) · "${cognomen.meaning}"`,
        historicalNote: `Senatorial Tria Nomina (${nomen.rank} rank). ${nomen.gensNote}`,
      };
    }

    if (style === "Imperial") {
      const praenomen = pick(ROMAN_PRAENOMINA.filter((p) => p.senatorial), rng);
      const nomen = pick(ROMAN_NOMINA.filter((n) => n.rank === "Imperial"), rng);
      const cognomen = pick(
        ROMAN_COGNOMINA.filter((c) => c.tags.includes("imperial")),
        rng,
      );
      const fullName = `${praenomen.name} ${nomen.male} ${cognomen.male}`;
      if (excludeNames.has(fullName.toLowerCase())) continue;
      return {
        id: `roman-imperial-${praenomen.name.toLowerCase()}-${nomen.male.toLowerCase()}-${cognomen.male.toLowerCase()}`,
        fullName,
        style: "Imperial",
        abbreviation: `Imp. ${praenomen.abbr} ${nomen.male} ${cognomen.male}`,
        parts: [
          { label: "Praenomen", value: `${praenomen.name} (${praenomen.abbr})`, meaning: praenomen.meaning },
          { label: "Imperial Gens", value: nomen.male, meaning: nomen.meaning },
          { label: "Honorific Cognomen", value: cognomen.male, meaning: cognomen.meaning },
        ],
        latinSummary: `${praenomen.meaning} · Imperial Gens ${nomen.male} · "${cognomen.meaning}"`,
        historicalNote: `Imperial dynastic naming pairing a classic praenomen with an imperial gens and honorific title. ${nomen.gensNote}`,
      };
    }

    // Default: Male citizen Tria Nomina
    const praenomen = pick(ROMAN_PRAENOMINA, rng);
    const nomen = pick(ROMAN_NOMINA, rng);
    const cognomen = pick(
      ROMAN_COGNOMINA.filter((c) => c.tags.includes("citizen")),
      rng,
    );
    const fullName = `${praenomen.name} ${nomen.male} ${cognomen.male}`;
    if (excludeNames.has(fullName.toLowerCase())) continue;
    return {
      id: `roman-male-${praenomen.name.toLowerCase()}-${nomen.male.toLowerCase()}-${cognomen.male.toLowerCase()}`,
      fullName,
      style: "Male",
      abbreviation: `${praenomen.abbr} ${nomen.male} ${cognomen.male}`,
      parts: [
        { label: "Praenomen", value: `${praenomen.name} (${praenomen.abbr})`, meaning: praenomen.meaning },
        { label: "Nomen (Gens)", value: nomen.male, meaning: nomen.meaning },
        { label: "Cognomen", value: cognomen.male, meaning: cognomen.meaning },
      ],
      latinSummary: `${praenomen.meaning} · Clan ${nomen.male} (${nomen.meaning}) · "${cognomen.meaning}"`,
      historicalNote: `Classical citizen Tria Nomina (${nomen.rank} gens). ${nomen.gensNote}`,
    };
  }

  // Fallback deterministic Roman name
  return {
    id: "roman-male-marcus-aurelius-maximus",
    fullName: "Marcus Aurelius Maximus",
    style: "Male",
    abbreviation: "M. Aurelius Maximus",
    parts: [
      { label: "Praenomen", value: "Marcus (M.)", meaning: "Dedicated to Mars, god of war" },
      { label: "Nomen (Gens)", value: "Aurelius", meaning: "Golden; gilded (aureus)" },
      { label: "Cognomen", value: "Maximus", meaning: "Greatest" },
    ],
    latinSummary: 'Dedicated to Mars · Clan Aurelius (Golden) · "Greatest"',
    historicalNote: "Classical Roman Tria Nomina combining personal praenomen, clan nomen, and branch cognomen.",
  };
}

export function generateRomanNames(
  style: RomanStyle | "all",
  count: number,
  usedNames: string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: RomanNameEntry[]; nextUsed: string[] } {
  const target = Math.max(1, Math.min(10, count));
  const exclude = new Set<string>(noRepeat ? usedNames : []);
  const drawn: RomanNameEntry[] = [];

  for (let i = 0; i < target; i++) {
    const chosenStyle: RomanStyle =
      style === "all"
        ? ROMAN_STYLES[Math.floor(rng() * ROMAN_STYLES.length)]
        : style;
    const entry = generateOneRomanName(chosenStyle, rng, exclude);
    const key =
      chosenStyle === "Gladiator"
        ? entry.parts[0].value.toLowerCase()
        : entry.fullName.toLowerCase();
    exclude.add(key);
    drawn.push(entry);
  }

  const nextUsed = noRepeat
    ? [
        ...usedNames,
        ...drawn.map((d) =>
          d.style === "Gladiator"
            ? d.parts[0].value.toLowerCase()
            : d.fullName.toLowerCase(),
        ),
      ].slice(-400)
    : [];

  return { drawn, nextUsed };
}

export function formatRomanCopyText(items: RomanNameEntry[]): string {
  return items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.fullName} [${item.style}] — ${item.latinSummary} | ${item.historicalNote}`,
    )
    .join("\n");
}
