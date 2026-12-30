import { ANY, GENDER_FILTER, pick, pickGender, type FilterDef, type Filters, type LoreName, type Rng } from "./engine";

type Entry = [latin: string, greek: string, meaning: string];
const list = (s: string): Entry[] => s.split("|").map(x => x.split(":") as Entry);

export const ancient: Record<"Female" | "Male", Entry[]> = {
  Female: list("Aspasia:Ἀσπασία:welcome|Berenike:Βερενίκη:bringer of victory|Chloe:Χλόη:green shoot|Kleopatra:Κλεοπάτρα:glory of the father|Phoibe:Φοίβη:bright|Theodora:Θεοδώρα:gift of God|Eirene:Εἰρήνη:peace|Xanthippe:Ξανθίππη:yellow horse|Kallisto:Καλλιστώ:most beautiful|Myrrine:Μυρρίνη:myrtle|Philoumene:Φιλουμένη:beloved|Melitta:Μέλιττα:bee|Agathe:Ἀγαθή:good|Euphrosyne:Εὐφροσύνη:good cheer|Nikaia:Νίκαια:victorious|Rhode:Ῥόδη:rose|Korinna:Κόριννα:maiden|Lysistrate:Λυσιστράτη:she who disbands armies|Eudokia:Εὐδοκία:good repute|Diotima:Διοτίμα:honored by Zeus"),
  Male: list("Alexandros:Ἀλέξανδρος:defender of men|Lysandros:Λύσανδρος:one who frees men|Nikias:Νικίας:of victory|Themistokles:Θεμιστοκλῆς:glory of law|Demosthenes:Δημοσθένης:strength of the people|Philippos:Φίλιππος:lover of horses|Aristoteles:Ἀριστοτέλης:best purpose|Herakleitos:Ἡράκλειτος:glory of Hera|Theodoros:Θεόδωρος:gift of God|Diokles:Διοκλῆς:glory of Zeus|Xenophon:Ξενοφῶν:strange or foreign voice|Leonidas:Λεωνίδας:son of the lion|Kleon:Κλέων:glory|Perikles:Περικλῆς:surrounded by glory|Hippolytos:Ἱππόλυτος:looser of horses|Timaios:Τίμαιος:honored|Agathon:Ἀγάθων:good|Eumenes:Εὐμένης:kindly|Kallias:Καλλίας:beautiful|Straton:Στράτων:of the army"),
};
export const modern: Record<"Female" | "Male", Entry[]> = {
  Female: list("Maria:Μαρία:from Miriam, meaning debated|Eleni:Ελένη:uncertain, perhaps torch|Katerina:Κατερίνα:traditionally pure|Sofia:Σοφία:wisdom|Vasiliki:Βασιλική:royal|Georgia:Γεωργία:farmer|Dimitra:Δήμητρα:from Demeter|Ioanna:Ιωάννα:God is gracious|Zoe:Ζωή:life|Despina:Δέσποινα:lady|Anastasia:Αναστασία:resurrection|Evangelia:Ευαγγελία:good news|Chrysa:Χρύσα:golden|Danae:Δανάη:uncertain, a mythic princess|Kalliopi:Καλλιόπη:beautiful voice|Stavroula:Σταυρούλα:cross|Fotini:Φωτεινή:luminous|Irini:Ειρήνη:peace|Panagiota:Παναγιώτα:all-holy|Theodora:Θεοδώρα:gift of God"),
  Male: list("Giorgos:Γιώργος:farmer|Yannis:Γιάννης:God is gracious|Kostas:Κώστας:steadfast|Dimitris:Δημήτρης:of Demeter|Nikos:Νίκος:victory of the people|Vasilis:Βασίλης:king|Panagiotis:Παναγιώτης:all-holy|Christos:Χρήστος:good, or anointed|Thanasis:Θανάσης:immortal|Alexandros:Αλέξανδρος:defender of men|Stavros:Σταύρος:cross|Manolis:Μανώλης:God is with us|Petros:Πέτρος:stone|Spyros:Σπύρος:from Spyridon, meaning debated|Lefteris:Λευτέρης:free|Apostolos:Απόστολος:messenger|Fotis:Φώτης:light|Michalis:Μιχάλης:who is like God|Orestis:Ορέστης:of the mountain|Stelios:Στέλιος:pillar"),
};

export interface Surname { Male: [string, string]; Female: [string, string]; meaning: string }
const surname = (s: string): Surname => {
  const [m, gm, f, gf, meaning] = s.split(":");
  return { Male: [m, gm], Female: [f, gf], meaning };
};
// Women's surnames take the genitive in Greek, so both forms are stored.
export const surnames: Surname[] = [
  "Papadopoulos:Παπαδόπουλος:Papadopoulou:Παπαδοπούλου:child of the priest",
  "Georgiou:Γεωργίου:Georgiou:Γεωργίου:of George",
  "Oikonomou:Οικονόμου:Oikonomou:Οικονόμου:of the steward",
  "Mylonas:Μυλωνάς:Mylona:Μυλωνά:miller",
  "Galanis:Γαλάνης:Galani:Γαλάνη:blue-eyed",
  "Samaras:Σαμαράς:Samara:Σαμαρά:saddle maker",
  "Raptis:Ράπτης:Rapti:Ράπτη:tailor",
  "Psaras:Ψαράς:Psara:Ψαρά:fisherman",
  "Melas:Μελάς:Mela:Μελά:honey seller",
  "Nikolaidis:Νικολαΐδης:Nikolaidou:Νικολαΐδου:descendant of Nikolaos",
  "Ioannidis:Ιωαννίδης:Ioannidou:Ιωαννίδου:descendant of Ioannis",
  "Dimitriou:Δημητρίου:Dimitriou:Δημητρίου:of Dimitrios",
  "Vasilakis:Βασιλάκης:Vasilaki:Βασιλάκη:little Vasilis, a Cretan ending",
  "Theodorakis:Θεοδωράκης:Theodoraki:Θεοδωράκη:little Theodoros, a Cretan ending",
  "Angelopoulos:Αγγελόπουλος:Angelopoulou:Αγγελοπούλου:child of Angelos",
  "Karagiannis:Καραγιάννης:Karagianni:Καραγιάννη:dark Yannis",
  "Makris:Μακρής:Makri:Μακρή:tall",
  "Vlachos:Βλάχος:Vlachou:Βλάχου:Vlach, also shepherd",
  "Kalogeropoulos:Καλογερόπουλος:Kalogeropoulou:Καλογεροπούλου:child of the monk",
  "Konstantinidis:Κωνσταντινίδης:Konstantinidou:Κωνσταντινίδου:descendant of Konstantinos",
].map(surname);

export const cities = [
  ["Corinth", "a port between two seas"], ["Argos", "famed for its horses and bronze"], ["Thebes", "the city of seven gates"],
  ["Miletus", "home of early philosophers"], ["Rhodes", "an island of shipbuilders"], ["Samos", "known for its great temple of Hera"],
  ["Syracuse", "a rich colony in Sicily"], ["Delphi", "seat of the oracle"], ["Ephesus", "home of the temple of Artemis"], ["Megara", "a trading city near Athens"],
] as const;

export const greekFilters: FilterDef[] = [
  { id: "era", label: "Era", options: [{ value: ANY, label: "Any era" }, { value: "Ancient", label: "Ancient Greek" }, { value: "Modern", label: "Modern Greek" }] },
  GENDER_FILTER,
  { id: "format", label: "Name format", options: [{ value: "full", label: "Full name" }, { value: "first", label: "First name only" }] },
];

export function drawGreek(filters: Filters, random: Rng): LoreName {
  const era = filters.era === ANY ? pick(["Ancient", "Modern"], random) : filters.era;
  const gender = pickGender(filters, random);
  const tag = `${era} Greek · ${gender}`;
  const [first, script, meaning] = pick((era === "Ancient" ? ancient : modern)[gender], random);
  const own = `${first}: ${meaning}.`;
  if (filters.format === "first") return { name: first, script, tag, note: own, tone: era === "Ancient" ? 0 : 1 };
  if (era === "Ancient") {
    const [city, known] = pick(cities, random);
    return { name: `${first} of ${city}`, script, tag, note: `${own} ${city}: ${known}.`, tone: 0 };
  }
  const family = pick(surnames, random);
  const [last, lastScript] = family[gender];
  return { name: `${first} ${last}`, script: `${script} ${lastScript}`, tag, note: `${own} ${last}: ${family.meaning}.`, tone: 1 };
}
