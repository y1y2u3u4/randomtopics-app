import { comboGenerator } from "./core";
import { DND_FIRST, dndFilters, RACES } from "./dnd";
import type { FilterGroup } from "@/components/generators/GeneratorUI";

export const OATHS = [
  { id: "devotion", label: "Devotion", feel: "Steady, bright and plainspoken", mottos: [
    "Keep the lantern lit past sunrise.", "Let the witness speak first.", "Carry the promise across the river.", "Leave a clear account of every deed.", "Answer the smallest bell.",
  ], hooks: ["Their order entrusted them with a verdict sealed for a hundred years.", "They protect a ferryman who once testified against them."] },
  { id: "vengeance", label: "Vengeance", feel: "Sharp sounds and unfinished business", mottos: [
    "Follow the tracks beneath the frost.", "Give each wrong its proper name.", "Let the quarry hear the truth.", "Set the stolen stones back in place.", "Write the debt in daylight.",
  ], hooks: ["A witness named their own mentor as the culprit.", "Each recovered heirloom brings them closer to a missing village."] },
  { id: "ancients", label: "Ancients", feel: "Natural imagery and old rhythms", mottos: [
    "Leave one fruit for the winter birds.", "Tend the root before the crown.", "Keep a seat for the coming spring.", "Let the river finish its sentence.", "Carry green through the ash.",
  ], hooks: ["A seed in their pack sprouts only when someone nearby breaks a promise.", "They are looking for the orchard that appears in every map except the newest."] },
  { id: "glory", label: "Glory", feel: "Bold verbs and ringing sounds", mottos: [
    "Make room on the podium.", "Earn the second verse.", "Train where the wind can see.", "Promise the climb, then climb.", "Give the apprentice the last word.",
  ], hooks: ["They entered a tournament to return the prize to its original maker.", "A traveling singer has started crediting their rival for all their deeds."] },
  { id: "conquest", label: "Conquest", feel: "Hard stops and images of command", mottos: [
    "Plant the banner where you can defend it.", "Learn the gate before you take the road.", "Give every order a witness.", "Count the bridges before the banners.", "Hold the line through the change of watch.",
  ], hooks: ["An old campaign map shows a fortress inside their childhood home.", "Their latest prisoner knows a command they have never given aloud."] },
  { id: "redemption", label: "Redemption", feel: "Gentle sounds and second chances", mottos: [
    "Save a chair for the returning.", "Finish mending the coat.", "Offer water before questions.", "Fold the warrant and listen.", "Let the apology reach the kitchen.",
  ], hooks: ["They escort the person who burned their guildhall to a public hearing.", "They maintain a workshop where salvaged swords become door hinges."] },
  { id: "guardian", label: "Guardian", feel: "Gates, watches and shelter", mottos: [
    "See the last traveler indoors.", "Walk the wall after the rain.", "Remember who is beyond the gate.", "Make the shelter easy to find.", "Name the next watcher before you sleep.",
  ], hooks: ["The empty watchtower has begun ringing its bell from underground.", "The border they guard moves one foot every night."] },
  { id: "oathbreaker", label: "Oathbreaker", feel: "Broken emblems and unresolved loyalties", mottos: [
    "Keep the shard that cut the seal.", "Pay in your own name.", "Let the empty pedestal stand.", "Read the small print by candlelight.", "Remember what the silence cost.",
  ], hooks: ["Their old badge opens a door their order insists was bricked up.", "The villagers who sheltered them still receive letters addressed to their former rank."] },
] as const;

export const ORDERS = [
  "Dawnmantle", "Bellwarden", "Ashlantern", "Riverseal", "Daymark", "Hushgate",
  "Brasswake", "Ternshield", "Cairnwatch", "Hedgeglint", "Seedbastion", "Mossvigil",
  "Ferncrest", "Starbrace", "Hillbeacon", "Sunbridle", "Coppersash", "Highstride",
  "Ironpledge", "Pikemantle", "Rampartveil", "Bannerlock", "Quietspoke", "Mercyloom",
  "Hearthmend", "Threadward", "Shorewatch", "Lamphold", "Rookbar", "Stillportal",
  "Shardsign", "Riftseal", "Cinderclasp", "Vowsunder",
] as const;

export const EPITHETS = [
  "of the Third Bell", "the Shore Witness", "of the Honest Ledger", "the Low Lantern", "of the Held Word",
  "the Trail Keeper", "of the Winter Warrant", "the Milestone Hunter", "of the Missing Keys", "the Ash Tracker",
  "of the Seed Vault", "the Orchard Smith", "of the Green Threshold", "the Root Reader", "of the Last Pear",
  "the Hill Runner", "of the Earned Verse", "the Rooftop Champion", "of the Open Ring", "the Wind Partner",
  "of the Brass Standard", "the Bridge Marshal", "of the Iron March", "the Gate Surveyor", "of the First Muster",
  "the Coat Mender", "of the Spare Chair", "the Truce Scribe", "of the Open Palm", "the Quiet Advocate",
  "of the Last Watch", "the Door Counter", "of the Rain Patrol", "the Beacon Tender", "of the Unbarred Inn",
  "of the Open Seal", "the Unbadged", "of the Fallen Plinth", "the Writ Burner", "of the Unread Letter",
] as const;

const names = [...new Map(DND_FIRST.map((name) => [`${name.race}:${name.name}:${name.gender}`, name])).values()];
const items = OATHS.flatMap((oath) => names.flatMap((name) => ORDERS.map((order) => ({ oath, name, order }))));

export const paladinFilters: FilterGroup[] = [
  { id: "style", label: "Oath", multi: true, options: OATHS.map(({ id, label }) => ({ value: id, label })) },
  ...dndFilters,
];

export const paladinGenerator = comboGenerator({
  items,
  baseKey: ({ name, oath, order }) => `${oath.id}:${name.race}:${name.name}:${order}`,
  facets: { style: ({ oath }) => [oath.id], race: ({ name }) => [name.race], gender: ({ name }) => [name.gender] },
  extra: ({ oath }, rng) => ({
    epithet: Math.floor(rng() * 5),
    motto: Math.floor(rng() * oath.mottos.length),
    hook: Math.floor(rng() * oath.hooks.length),
  }),
  extraKey: ({ epithet, motto, hook }) => `${epithet}.${motto}.${hook}`,
  extraFromKey: ({ oath }, key) => {
    if (!/^\d\.\d\.\d$/.test(key)) return null;
    const [epithet, motto, hook] = key.split(".").map(Number);
    if (epithet >= 5 || motto >= oath.mottos.length || hook >= oath.hooks.length) return null;
    return { epithet, motto, hook };
  },
  toResult: ({ name, oath, order }, { epithet, motto, hook }) => ({
    title: `Ser ${name.name} ${order}, ${EPITHETS[OATHS.indexOf(oath) * 5 + epithet]}`,
    subtitle: `${oath.label} · ${RACES.find(({ id }) => id === name.race)?.label ?? name.race}`,
    detail: `“${oath.mottos[motto]}” ${oath.hooks[hook]}`,
  }),
  variety: () => 5,
});
