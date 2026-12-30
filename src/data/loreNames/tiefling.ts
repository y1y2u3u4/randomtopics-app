import { ANY, GENDER_FILTER, pick, pickGender, type FilterDef, type Filters, type LoreName, type Rng } from "./engine";

type Part = [text: string, sense: string];
const parts = (s: string): Part[] => s.split(" ").map(x => x.split(":") as Part);

export interface Legacy { legacy: string; feel: string; starts: Part[]; hooks: string[] }
// The three fiendish legacies follow the 2024 D&D rules. The name parts and
// what they mean are our own small lexicon, not official lore.
export const legacies: Legacy[] = [
  { legacy: "Infernal", feel: "Formal and contract-like, with hard k, z and m sounds",
    starts: parts("Zar:flame Mal:oath Kaz:chain Bel:crown Pyr:cinder Mor:debt Dis:iron Vex:clause Azra:ember Kor:gate Mel:ledger Bal:throne"),
    hooks: ["Reads every contract twice, aloud", "Horns filed flat for a job that never came", "Warm hands, even in a blizzard", "A devil still sends birthday letters"] },
  { legacy: "Abyssal", feel: "Rough and unpredictable, with growls and gulped vowels",
    starts: parts("Gra:maw Ur:pit Xar:claw Dro:venom Yx:swarm Vor:hunger Rha:howl Ghal:rot Zul:tide Skar:wound Ob:dark Nar:thorn"),
    hooks: ["Laughs at the wrong moment", "Tail knocks over exactly one cup per tavern", "Never gets sick, never explains why", "Dreams in a language of teeth"] },
  { legacy: "Chthonic", feel: "Quiet and funereal, with n, th and l sounds",
    starts: parts("Neth:grave Thal:hush Lem:bone Cha:river Eris:shade Nyx:night Syl:shroud Hel:ash Sor:toll Oth:owl Mne:memory Cal:candle"),
    hooks: ["Knows which graves are empty", "Candles lean toward them", "Speaks softly to people nobody else sees", "Keeps two coins ready, always"] },
];
export const endings: Record<"Female" | "Male", Part[]> = {
  Female: parts("ira:daughter essa:song elia:grace anthe:flower ithra:whisper ora:dawn yssa:mirror eth:keeper amara:mercy ina:spark ova:tide irae:wrath"),
  Male: parts("oth:warden akos:son iel:herald emos:burden azar:blade eron:voice ikar:wing uthos:stone avos:bearer imon:witness orix:horn adan:road"),
};

export const virtues: Part[] = parts(
  "Ardor:burns_for_every_cause Solace:sits_up_with_the_grieving Reckoning:is_owed_something Temperance:pours_the_wine,_drinks_water Folly:chose_the_name_after_a_very_good_night " +
  "Vigil:has_not_slept_well_in_years Candor:cannot_tell_a_kind_lie Penance:is_paying_someone_else’s_debt Verity:swore_off_illusions Clemency:let_one_enemy_go " +
  "Defiance:was_told_to_kneel Tribulation:expects_the_worst_and_packs_for_it Reverie:paints_places_never_visited Resolve:made_one_promise,_kept_it Mirth:hides_the_scars_with_jokes " +
  "Sorrow:was_named_by_a_grandmother Constance:always_comes_back Gambit:bets_on_long_odds Respite:keeps_an_inn_with_no_locks Valor:ran_once,_never_again " +
  "Silence:gave_up_a_voice_for_a_spell Triumph:arrived_before_the_victory Mercy:carries_a_healer’s_kit_and_a_hammer Exile:remembers_the_way_home Wonder:collects_ordinary_stones " +
  "Havoc:apologizes_afterward Prudence:has_an_exit_planned Requiem:sings_for_strangers Fortitude:outlasted_three_masters Whim:follows_coin_flips")
  .map(([word, why]) => [word, why.replaceAll("_", " ")]);

const commonHooks = [
  "Has heard every horn joke, rates them out of ten", "Tips too much so people remember a kind tiefling",
  "Files a tail complaint about every chair", "Was raised by human bakers", "Keeps one glove on and won’t say why",
  "Learned to smile without showing teeth", "Sends money to a temple orphanage", "Can’t be sneaked up on near a campfire",
];

const BLOCKED = new Set(["malina", "maleth", "belina", "calina", "melina"]);

export const tieflingFilters: FilterDef[] = [
  { id: "style", label: "Name style", options: [
    { value: ANY, label: "Mixed" },
    { value: "given", label: "Infernal-style name" },
    { value: "virtue", label: "Virtue name" },
    { value: "both", label: "Birth name + virtue" },
  ] },
  { id: "legacy", label: "Fiendish legacy", options: [ANY, ...legacies.map(l => l.legacy)].map(value => ({ value, label: value })) },
  GENDER_FILTER,
];

export function drawTiefling(filters: Filters, random: Rng): LoreName {
  const index = filters.legacy === ANY ? Math.floor(random() * legacies.length) : legacies.findIndex(l => l.legacy === filters.legacy);
  const home = legacies[index];
  const style = filters.style === ANY ? pick(["given", "virtue", "both"], random) : filters.style;
  const [virtue, why] = pick(virtues, random);
  const hook = pick([...home.hooks, ...commonHooks], random);
  if (style === "virtue") return { name: virtue, tag: `Virtue name · ${home.legacy} legacy`, note: `Chosen name: ${why}.`, tone: index };
  const gender = pickGender(filters, random);
  let name, start: Part, end: Part;
  do {
    start = pick(home.starts, random);
    end = pick(endings[gender], random);
    // Drop a doubled vowel where the two parts meet: Azra + ira = Azrira.
    name = (/[aeiou]$/.test(start[0]) ? start[0].slice(0, -1) : start[0]) + end[0];
  } while (BLOCKED.has(name.toLowerCase()));
  const meaning = `“${start[1]}” + “${end[1]}”`;
  return style === "both"
    ? { name: `${name} ${virtue}`, tag: `Birth name + virtue · ${home.legacy} legacy`, note: `${meaning}. The virtue: ${why}.`, tone: index }
    : { name, tag: `${home.legacy} legacy · ${gender}`, note: `${meaning}. ${hook}.`, hook, tone: index };
}
