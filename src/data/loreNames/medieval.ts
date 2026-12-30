import { ANY, GENDER_FILTER, pick, pickGender, type FilterDef, type Filters, type Gender, type LoreName, type Rng } from "./engine";

type Given = [name: string, meaning: string];
const given = (s: string): Given[] => s.split("|").map(x => x.split(":") as Given);

// English occupational names and nicknames; other regions carry their own below.
export const trades: Given[] = given("Fletcher:made arrows|Cooper:made barrels|Chandler:made candles|Webster:wove cloth|Tanner:cured hides|Wright:built in wood|Mason:cut stone|Baxter:baked bread|Fuller:cleaned and thickened wool|Sawyer:sawed timber|Cordwainer:made shoes from new leather|Lorimer:made bits and spurs|Spicer:sold spices|Turner:shaped wood on a lathe|Chapman:sold goods on the road|Dyer:colored cloth");
export const bynames: Given[] = given("atte Well:lived by the well|atte Wood:lived by the wood|atte Brook:lived by the stream|Underhill:lived below the hill|Longshanks:had long legs|Whitlock:had white hair|Lightfoot:was quick on their feet|Armstrong:had strong arms|Goodfellow:was good company|Drinkwater:drank water, or joked about not doing so|Barefoot:went without shoes|Merriman:was cheerful|Redhead:had red hair|atte Ford:lived by the river crossing");

export interface Region { region: string; of: string; Female: Given[]; Male: Given[]; places: string[]; trades: Given[]; bynames: Given[] }
// Given names recorded in medieval Europe, with the usual etymology.
export const regions: Region[] = [
  { region: "England", of: "of",
    Female: given("Edith:riches and war|Matilda:strength in battle|Alice:noble kind|Isolde:uncertain, perhaps ice and rule|Agnes:pure|Cecily:from Caecilia, blind|Emma:whole|Rohese:fame and kind|Avice:uncertain, perhaps desired|Joan:God is gracious|Mabel:lovable|Godiva:gift of God|Hawise:battle-wide|Maud:strength in battle"),
    Male: given("Edmund:protector of riches|Godric:God and power|Alfred:elf counsel|Oswin:friend of God|Wulfric:wolf and power|Geoffrey:uncertain, linked to peace|Hugh:heart, mind|Walter:ruler of the army|Harold:army ruler|Dunstan:dark stone|Leofric:dear and powerful|Edgar:rich spear|Thomas:twin|Roger:famous spear"),
    places: ["Ashdown", "Thornbury", "Wexcombe", "Ravensworth", "Elmstead", "Blackmere", "Harrowgate", "Oxley"],
    trades, bynames },
  { region: "France", of: "de",
    Female: given("Aveline:uncertain, perhaps desired|Eleanor:uncertain, from Provençal Aliénor|Blanche:white, fair|Heloise:uncertain, perhaps healthy and wide|Margot:pearl|Ermengarde:whole enclosure|Clemence:mercy|Yolande:uncertain, perhaps violet|Melisende:work and strength|Isabeau:form of Elizabeth, God is my oath|Petronille:from the Roman Petronius|Sibylle:prophetess"),
    Male: given("Thibault:bold people|Guillaume:will and helmet|Gaultier:ruler of the army|Raoul:counsel wolf|Baudouin:bold friend|Enguerrand:angel and raven|Renaud:counsel and rule|Arnaud:eagle power|Geoffroi:uncertain, linked to peace|Philippe:lover of horses|Tancred:thought and counsel|Olivier:uncertain, linked to olive"),
    places: ["Montclair", "Beauvoir", "Valcourt", "Rochefort", "Clairvaux", "Hautmont", "Sauveterre", "Belleroche"],
    trades: given("Boucher:was a butcher|Charpentier:was a carpenter|Tisserand:wove cloth|Meunier:ran a mill|Boulanger:baked bread|Tonnelier:made barrels|Pelletier:worked with furs|Charron:made wheels and carts"),
    bynames: given("Dubois:from the wood|Dupont:from the bridge|Lefort:the strong|Legrand:the tall|Leroux:the red-haired|Petit:the small|Lebrun:the brown-haired|Beaufils:handsome son") },
  { region: "Germany", of: "von",
    Female: given("Hildegard:battle enclosure|Adelheid:noble kind|Kunigunde:clan and battle|Mechthild:strength in battle|Gertrud:spear strength|Irmgard:whole enclosure|Walburga:rule and fortress|Brunhild:armor and battle|Uta:heritage, riches|Gisela:pledge|Richenza:powerful|Hedwig:battle and fight"),
    Male: given("Konrad:bold counsel|Heinrich:home ruler|Dietrich:ruler of the people|Ulrich:heritage and power|Lothar:famous army|Gunther:battle army|Siegfried:victory and peace|Wolfram:wolf raven|Ruprecht:bright fame|Leopold:bold people|Eberhard:strong boar|Albrecht:noble and bright"),
    places: ["Falkenstein", "Rabenau", "Eschenbach", "Lindenfels", "Wolfsberg", "Hohenau", "Steinbach", "Greifenau"],
    trades: given("Schmidt:was a smith|Müller:ran a mill|Weber:wove cloth|Schneider:was a tailor|Zimmermann:was a carpenter|Bäcker:baked bread|Schuster:made shoes|Böttcher:made barrels"),
    bynames: given("Klein:the small|Lang:the tall|Schwarz:the black-haired|Weiss:the white-haired|Bach:by the stream|Busch:by the thicket|Stolz:the proud|Fröhlich:the cheerful") },
  { region: "Italy", of: "da",
    Female: given("Beatrice:she who blesses|Fiammetta:little flame|Ginevra:white, smooth|Bianca:white|Lucrezia:from the Roman Lucretius|Caterina:traditionally pure|Costanza:steadfast|Isotta:Italian form of Isolde|Simonetta:he has heard|Violante:linked to violet|Chiara:bright, clear|Oretta:short form of Lauretta, laurel"),
    Male: given("Lorenzo:from Laurentum, linked to laurel|Guido:wood, or wide|Niccolo:victory of the people|Dante:enduring|Cosimo:order|Ruggero:famous spear|Bartolomeo:son of Talmai|Vieri:short form of Oliviero|Taddeo:from Thaddeus|Matteo:gift of God|Federigo:peaceful ruler|Ugo:heart, mind"),
    places: ["Montalto", "Fiesole", "Castelvecchio", "Orvieto", "Volterra", "Pietralba", "Roccaforte", "Gubbio"],
    trades: given("Fabbro:was a smith|Barbiere:was a barber|Sartore:was a tailor|Molinaro:ran a mill|Pellegrino:went on pilgrimage|Bottaio:made barrels|Muratore:built walls|Pastore:kept sheep"),
    bynames: given("Rosso:the red-haired|Bianco:the fair one|Grasso:the stout|Basso:the short|Dal Pozzo:from the well|Dal Ponte:from the bridge|Bello:the handsome|Allegro:the cheerful") },
  { region: "Iberia", of: "de",
    Female: given("Urraca:uncertain, often linked to magpie|Jimena:uncertain, form of Ximena|Leonor:Iberian form of Eleanor|Constanza:steadfast|Elvira:uncertain, Visigothic|Sancha:holy|Berenguela:bear and spear|Teresa:uncertain, perhaps harvest|Aldonza:uncertain, perhaps Germanic|Mayor:elder, greater|Violante:linked to violet|Beatriz:she who blesses"),
    Male: given("Rodrigo:famous ruler|Alfonso:noble and ready|Fernando:bold journey|Sancho:holy|Gonzalo:linked to battle|Alvaro:uncertain, perhaps all guard|Diego:uncertain, linked to James|Nuno:uncertain, perhaps ninth|Ramiro:famous counsel|Garcia:uncertain, perhaps bear|Pelayo:of the sea|Bermudo:bear and courage"),
    places: ["Montoro", "Valdeoro", "Castellar", "Albarracin", "Penafiel", "Olmedo", "Roncal", "Torrealba"],
    trades: given("Herrero:was a smith|Zapatero:made shoes|Tejedor:wove cloth|Carpintero:was a carpenter|Molinero:ran a mill|Pastor:kept sheep|Cantero:cut stone|Ballestero:made or shot crossbows"),
    bynames: given("Delgado:the thin|Moreno:the dark-haired|Rubio:the fair-haired|Calvo:the bald|del Río:from the river|del Monte:from the hill|Bravo:the fierce|Cortés:the courteous") },
];

export const ranks = ["Noble", "Knight", "Craftsperson", "Peasant", "Clergy"] as const;
type Rank = (typeof ranks)[number];

export const epithets: Given[] = given("the Bold:won a fight nobody asked for|the Fair:was praised by a poet on wages|the Lame:kept riding after a bad fall|the Black:wore dark armor|the Good:forgave a bad harvest’s rent|the Red:had red hair, or a temper|the Younger:shares a name with a famous parent|the Unready:took poor advice");

const rankOf: Record<Rank, Record<Gender, string>> = {
  Noble: { Female: "Lady", Male: "Lord" },
  Knight: { Female: "Dame", Male: "Sir" },
  Craftsperson: { Female: "Craftswoman", Male: "Craftsman" },
  Peasant: { Female: "Villager", Male: "Villager" },
  Clergy: { Female: "Sister", Male: "Brother" },
};

export const medievalFilters: FilterDef[] = [
  { id: "region", label: "Region", options: [ANY, ...regions.map(r => r.region)].map(value => ({ value, label: value })) },
  { id: "rank", label: "Rank", options: [ANY, ...ranks].map(value => ({ value, label: value })) },
  GENDER_FILTER,
];

export function drawMedieval(filters: Filters, random: Rng): LoreName {
  const home = filters.region === ANY ? pick(regions, random) : regions.find(r => r.region === filters.region)!;
  const rank = filters.rank === ANY ? pick(ranks, random) : filters.rank as Rank;
  const gender = pickGender(filters, random);
  const [first, meaning] = pick(home[gender], random);
  const place = pick(home.places, random);
  const own = `${first}: ${meaning}.`;
  const tag = `${rankOf[rank][gender]} · ${home.region}`;
  const tone = regions.indexOf(home) % 3;
  if (rank === "Craftsperson") {
    const [trade, did] = pick(home.trades, random);
    return { name: `${first} ${trade}`, tag, tone, note: `${own} ${trade}: ${did}.` };
  }
  if (rank === "Peasant") {
    const [byname, why] = pick(home.bynames, random);
    return { name: `${first} ${byname}`, tag, tone, note: `${own} Byname: ${why}.` };
  }
  if (rank === "Knight") {
    const [epithet, why] = pick(epithets, random);
    return { name: `${first} ${epithet}`, tag, tone, note: `${own} Story hook: ${why}.` };
  }
  const where = `${first} ${home.of} ${place}`;
  return rank === "Clergy"
    ? { name: `${first} of ${place}`, tag, tone, note: `${own} Took vows at a house in ${place}.` }
    : { name: where, tag, tone, note: `${own} Family seat: ${place}.` };
}
