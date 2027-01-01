import { ANY, pick, type FilterDef, type Filters, type LoreName, type Rng } from "./engine";

const words = (text: string) => text.split(" ");
export const BLOCKED = new Set(words(
  "tarkleigh nessa bestel clarissa greust silk yeena eramir helena hargan maramoa dialla piety dominus malachai maligaro shavronne doedre kaom daresso " +
  "kitava sin innocence tukohama lunaris solaris arakaali brineking ralakesh shakari yugul abberath gruthkul ryslatha garukhan atziri izaro shaper elder maven sirus " +
  "zana kirac alva einhar niko jun navali cassia lily lilly doryani geonor asala jamanra zarokh xesht arbiter olroth balbala lachlann ogham wraeclast oriath vaal " +
  "titan warbringer deadeye pathfinder stormweaver chronomancer infernalist bloodmage invoker acolyteofchayula witchhunter gemlinglegionnaire ritualist amazon smithofkitava lich " +
  "juggernaut berserker chieftain champion gladiator slayer raider assassin trickster saboteur elementalist occultist necromancer guardian inquisitor hierophant ascendant headhunter mageblood"
));
const rude = /fuck|shit|cunt|nigg|fag|rape|slut|whore|penis|vagin|anus|dick|cock(?!le)|twat(?!er)|nazi|hitler/i;

const malformed = /[aeiou]{3}|[^aeiou]{4}|aa|ii|uu|(..)\1|didu/i;

export function legal(name: string) {
  if (!/^[A-Z][a-z]{2,7}(?:[A-Z][a-z]{2,11})?$/.test(name) || /(.)\1\1/i.test(name) || rude.test(name)) return false;
  const parts = name.split(/(?=[A-Z])/);
  if (parts[0].length === 3 && (!parts[1] || parts[1].length > 4)) return false;
  return !BLOCKED.has(name.toLowerCase()) && (parts[0].match(/[aeiou]+/gi)?.length ?? 0) <= 3
    && parts.every(part => !malformed.test(part) && !BLOCKED.has(part.toLowerCase()));
}

const styles = ["Grim", "Noble", "Savage", "Mystic"] as const;
type Style = typeof styles[number];
const lengths = ["Short", "Medium", "Long"];
const initials = words("B D K M R S T V");

function palette(onsets: string, rhymes: string, titles: string) {
  return { onsets: words(onsets), rhymes: words(rhymes), titles: words(titles) };
}

export const classes = [
  {
    name: "Warrior", sound: "Heavy beats and blunt stops",
    sample: "BrakorAshbound",
    shortNames: words("Brak Bors Bran Borg Dorn Dag Dren Darg Kord Karn Krag Kelm Marn Mord Murg Malk Ragn Rolf Rusk Rogg Skor Sten Skel Sarn Torg Tarn Torv Trak Varg Vorn Vorg Vald"),
    families: words("Kerr Brant Holt Garst Dorr Flint Blackmere Cinderhall Stonehammer Ironbarrow"),
    styles: {
      Grim: palette("Brak Dorn Keld Mord Rusk Skor Torg Varg", "an ek or in ag ar ic un ol al en uth",
        "Bane Grim Doom Warmaw Redaxe Ashbound Gravearm Ironwake Warworn Blackmaul Fellhelm Brokenoath Gravewarden"),
      Noble: palette("Bald Dalm Korv Marn Rold Stan Tarn Vald", "ric aric anor and oric enor amon aran ald emir ert avor und olf",
        "King Lord Duke Warson Sunarm Highguard Steelborn Lionhelm Redbanner Oathman Oakshield Oathkeeper Crownwarden"),
      Savage: palette("Brog Drak Krag Morg Ragn Skar Trak Vorg", "ak ur uk anek orak og uld arn urek osk ath adin",
        "Rage Axe Gore Waraxe Wargod Warhound Redtusk Bonehewer Wildmaul Skullbane Warchief Bloodreaver Ironbreaker"),
      Mystic: palette("Brom Durg Korm Malk Run Skel Torv Vorn", "yn orim adur onir ekar ulf ir ond urik amir oth usk",
        "Rune Seer Sage Sunaxe Warhex Runeborn Stormhand Embermark Sunforge Emberfist Warhide Runekeeper Thunderson"),
    },
    hooks: [
      "Keeps a bent nail from every gate.", "Sleeps with a hand on the floor.", "Can hear a crack in a bell.", "Pays old debts in iron."],
  },
  {
    name: "Ranger", sound: "Clear vowels with a light trill",
    sample: "DarielDawnwing",
    shortNames: words("Bren Beck Brie Bran Dell Dara Dane Dove Kest Kira Kern Keir Mira Meri Mara Miri Renn Rei Rill Rena Sera Sian Sol Seli Tess Teri Tane Tor Venn Vera Vale Vela"),
    families: words("Vale Reed Fenn Harrow Dale Moss Willowmere Ravenbrook Meadowcroft Alderfield"),
    styles: {
      Grim: palette("Bren Dell Ker Merr Ren Sel Ter Ven", "ith ell enna is ett ian art ess inel oriel elin ils",
        "Dusk Lark Owl Longbow Ashbow Dewtrail Croweye Graywing Raveneye Blackpine Lowlight Silentarrow Raventrack"),
      Noble: palette("Ber Dar Kel Mar Rel Sar Tel Ver", "iel enor anne elis ien oryn wen arin etta arel ilen isen",
        "Hart Hawk Stag Sunbow Farseer Dawnwing Goldleaf Highbow Swiftwing Farwatch Windrider Silverarrow Daytracker"),
      Savage: palette("Brin Dren Kes Mir Ris Sen Til Ves", "sha ka ria erin ora nel lin ric ren din ett ven",
        "Fox Wren Kite Redfox Redbow Foxglove Redtail Wildbow Windlash Keeneye Wolfrun Thornrunner Falconheart"),
      Mystic: palette("Bel Del Kir Mel Rin Sil Tir Vel", "arel ien ielde elia ira iren iel ella eira inna ena elda ith aril airel",
        "Gale Rain Star Airbow Icefog Mistwing Rainfall Starling Windveil Dewsong Moontrail Cloudwalker Starwatcher"),
    },
    hooks: [
      "Knots a cord for each mile.", "Whistles back at night birds.", "Keeps a map sewn into one cuff.", "Leaves a twig across each track."],
  },
  {
    name: "Huntress", sound: "A sharp opening with a rising last beat",
    sample: "KriskaRedclaw",
    shortNames: words("Bela Bess Bira Bria Daya Dara Desa Dira Kisa Kara Keli Kora Misa Mera Maya Mina Risa Raya Rhea Rika Sia Sera Sari Shea Tia Tara Taya Tess Vira Vera Vika Vaya"),
    families: words("Kesh Sari Talon Marek Ashar Valeh Redprairie Thornvale Coppervale Featherfall"),
    styles: {
      Grim: palette("Bash Dath Kesh Maz Rash Sash Tir Vash", "a en ir ae ka irra an ra ika anti ora alyn",
        "Scar Crow Barb Redeye Asharm Redpoint Crowmark Thornhide Fellfang Duskfang Graythorn Spearwarden Ravenhunter"),
      Noble: palette("Bant Dar Kint Mant Ran Sant Tal Vent", "hea hia iax arta issa eva ixa issi ayna essa inya ora",
        "Lion Gold Sun Suneye Goldbow Suncrest Goldtip Lionheart Redthorn Daylance Redplume Goldenfang Ivoryhunter"),
      Savage: palette("Bris Dris Kris Mis Ras Sas Tas Vis", "ka ta va arra ki si na ke sa ari te sha",
        "Fang Claw Pike Redfin Warcat Fangborn Redclaw Wildrose Boarspear Bonefang Talonmark Bloodtalon Boarbreaker"),
      Mystic: palette("Bey Dey Kir May Rey Sey Tay Vey", "arta ish ani alla assa arri una irra ona ethra anda issi",
        "Wisp Dawn Sky Icebow Sunray Mistlance Moonfang Starpoint Mistfang Cloudhorn Sunbolt Spiritlance Stormcaller"),
    },
    hooks: [
      "Counts storms by the scars on a tree.", "Wears a single white feather.", "Walks home by a different path.", "Carves a notch for each promise."],
  },
  {
    name: "Mercenary", sound: "Hard consonant pairs and abrupt endings",
    sample: "MartenFirelock",
    shortNames: words("Bram Beck Burl Bran Dex Dane Dirk Dell Kent Karl Kitt Knox Mack Merk Max Mick Rex Rook Rand Rick Sid Seth Sax Sven Tex Troy Tate Tuck Vern Vin Vick Voss"),
    families: words("Drake Locke Rusk Beck Dyer Greer Blackwater Coppergate Winterhold Calderbank"),
    styles: {
      Grim: palette("Breck Dock Kell Mack Redd Sten Tuck Volk", "er ett ard rick en ell old et on ers ley ton ing",
        "Iron Coin Grit Redcap Tinhelm Deadshot Blackcoin Coldlead Irondebt Lastguard Gritborn Widowmaker Gallowsman"),
      Noble: palette("Brand Dren Kent Marr Rend Sent Trent Vend", "on ell ey all en er ill ett ing ley orn ens",
        "Seal Ward Oath Gilded Argent Steelmark Keenmark Brasshelm Freeblade Oathbound Goldhand Shieldbearer Bannerlord"),
      Savage: palette("Bax Dex Knox Max Rex Sax Tex Vex", "ton ter ley well en ner leyne den ard ardis on er",
        "Bolt Shot Jack Warhog Redgun Powderkeg Swiftbolt Irongrip Redknife Warbolt Sureshot Bonecrusher Chainbreaker"),
      Mystic: palette("Bard Dast Kest Mart Rast Seld Tald Vast", "ins orn an en land ill ard ire on er io ick",
        "Fuse Hex Luck Sunrod Warden Wraithgun Luckborn Magefire Fogwalker Firelock Fatecoin Ghostrider Powdermage"),
    },
    hooks: [
      "Checks every coin by sound.", "Signs receipts with a thumbprint.", "Always asks for the last watch.", "Carries two keys to the same lock."],
  },
  {
    name: "Duelist", sound: "Rolling syllables with a crisp finish",
    sample: "RelloriDarkrose",
    shortNames: words("Beno Beni Bran Boel Daro Davi Delo Deno Karo Kian Kiro Kelo Milo Marc Melo Miro Rafe Rene Rigo Rian Salo Siro Savi Sael Taro Tavi Tino Teo Vito Vale Vico Vero"),
    families: words("Rossi Cruz Velar Daro Vane Rios Montarena Valecourt Belladonna Fioravante"),
    styles: {
      Grim: palette("Bell Dall Kest Mer Rell Sev Tir Vell", "o i iso io a ico ero ano ino ori aro es",
        "Rose Duel Mask Redtip Dagger Darkrose Lastbow Redveil Palehand Blacklace Coldkiss Veilpiercer Widowblade"),
      Noble: palette("Bern Dov Kev Marc Rav Sav Tav Vall", "ero ian orio eto ius ello ino enzo aro ezio ael io",
        "Sire Fair Heir Sunlit Regent Roseguard Trueblade Goldrapier Fineblade Trueheart Dawncourt Royalgrace Royalblade"),
      Savage: palette("Brav Dran Kar Marz Raz Sal Tor Vaz", "o io aro ivo oro ato ez ado ia eno ian ero",
        "Edge Rush Spur Redhot Rapier Swiftcut Hotblood Redsteel Keenblade Rivalson Firebrand Saberheart Rosebreaker"),
      Mystic: palette("Biv Dav Kiv Mav Riv Siv Tiv Viv", "ello ano iero aria eni ora ian ael ius eto ario elis ero ivo",
        "Echo Bard Veil Airfoil Mirage Moonblade Starfoil Aircut Mistral Sunblade Glassrose Mirrorblade Dreamdancer"),
    },
    hooks: [
      "Bows to an empty chair.", "Stitches red silk into each glove.", "Practices turns on a chalk circle.", "Settles a quarrel before supper."],
  },
  {
    name: "Shadow", sound: "Thin vowels and a trailing hiss",
    sample: "SerrinGraycloak",
    shortNames: words("Bex Bish Bez Bane Dax Dusk Dez Dash Kest Kix Kesh Kain Miz Mist Mez Moth Riz Rune Ras Raze Sid Sile Seth Syra Tesh Tess Taz Tis Vex Vash Venn Veil"),
    families: words("Vail Sable Riss West Kelm Shale Silentmere Shadowford Greywater Duskhaven"),
    styles: {
      Grim: palette("Biss Drez Keth Mis Ris Sil Tes Viss", "ienn ath ik ax esh il ail es im ir ien air",
        "Pall Hush Woe Exile Unseen Darkveil Softfoot Ashmask Grimveil Dimblade Paleghost Shadecaller Palehunter"),
      Noble: palette("Bas Des Kas Mes Res Ser Tas Ves", "sin ten sel vin rin sil eris ias til nis sian trel",
        "Rook Ebon Dame Raven Silent Vesper Graycloak Palemask Veillord Blackseal Crownsilk Shadowguard Silentcourt"),
      Savage: palette("Braz Draz Kaz Maz Riz Siz Taz Viz", "ik za ax is esh air il ist it os ri ix",
        "Vile Shiv Vice Adder Viper Redshiv Cutpurse Quickfang Adderspit Slipknife Bloodveil Venomblade Daggerhand"),
      Mystic: palette("Besh Drith Kish Mer Rish Sesh Tesh Vish", "ai az ir ien il air is ail eri ith esh es",
        "Mist Fade Void Ghost Cipher Smokeveil Mistwalk Ghosthand Duskfall Mooncloak Dimstar Shadowveil Ghostwalker"),
    },
    hooks: [
      "Oils the hinges on both sides.", "Knows which stairs will creak.", "Never sits beneath a lamp.", "Keeps a list in invisible ink."],
  },
  {
    name: "Monk", sound: "Short, clipped sounds with little echo",
    sample: "TakrenIronsoul",
    shortNames: words("Ban Boen Bin Bun Dan Deon Don Dai Ken Kai Kin Kan Min Mei Mon Mako Ren Ryu Rai Rin Sen Shin Sei Sato Ten Tao Tien Tan Van Vin Voen Viro"),
    families: words("Shen Kai Lin Ren Kato Suen Cloudhaven Cedarhollow Clearbrook Mistgarden"),
    styles: {
      Grim: palette("Bon Don Ken Mun Ron Son Ton Von", "jin san zen do ki ta shin ren kai chi gen rin",
        "Zen Bell Vow Ascetic Bleak Stillhand Paleash Ironvow Lastbell Bonepalm Ashveil Silentvow Hollowbell"),
      Noble: palette("Bai Dei Kei Mei Rei Sei Tai Vai", "lin sen kan min han ren tan shin son gen jin mu",
        "Palm Oak Pure Sunvow Golden Sunpalm Goldbell Truepath Highpeak Ironwill Sunstep Dawnkeeper Heavenhand"),
      Savage: palette("Bak Dak Kok Mak Rok Sak Tak Vak", "to shi ken tan sen ki ren do ko jin su ya",
        "Fist Bold Jade Redoak Bronze Stonefist Redpalm Oakhand Ironsoul Redstep Hardhand Stonewalker Templeguard"),
      Mystic: palette("Bun Dun Kan Min Rin Sun Ten Vin", "sho ji rei zo mi chi jo ra ko tai so bo",
        "Soul Chi Wind Nimbus Unbound Airbell Cloudstep Softwind Starmind Moonpalm Windborn Spiritwalker Cloudkeeper"),
    },
    hooks: [
      "Counts breaths between bell strokes.", "Sweeps a path before sunrise.", "Owns one bowl with a chip in it.", "Ties a knot to remember a silence."],
  },
  {
    name: "Witch", sound: "Hushed sounds with a rotten rasp",
    sample: "VhelwenSpellveil",
    shortNames: words("Bess Beth Blye Brix Dru Drea Dell Dusk Keth Kira Kitt Kest Mor Mae Moth Mera Rue Rhea Ren Rose Sian Syra Sel Sera Teth Tess Trix Tara Vex Vera Vell Vire"),
    families: words("Wick Crone Veer Haze Thorne Black Winterwick Ravenshade Hollowvale Bitterwell"),
    styles: {
      Grim: palette("Beth Deth Keth Merl Reth Sel Thel Veth", "rie isse enn ielde elle inn ara yne etha ess ane all",
        "Ash Pale Wail Ashkin Waxeye Hexer Gravekiss Waxheart Boneveil Deadrose Rotwood Crowsong Gravecaller Gravedancer"),
      Noble: palette("Bren Dern Kern Morn Renn Sorn Tern Vern", "essa ette ine elle etha issa enne itha iana ieth alyn esme isla iset",
        "Lady Swan Lace Violet Velvet Blackrose Darklace Redblood Swanveil Palecrown Rosewitch Thornveil Velvetcurse"),
      Savage: palette("Brix Drax Krix Mor Rix Ser Trix Vix", "ara enn isse elle rie iana ie ane inn et ellea ennet",
        "Jinx Maw Lash Hexeye Redhex Hexborn Bloodlace Wildhex Thornkiss Bonechar Venomkiss Bloodwitch Thornmother"),
      Mystic: palette("Belm Drel Krel Moth Rhel Shel Thal Vhel", "wen yne iana aine eir ina ore anth esha elle isse arae aith enne ette ine",
        "Moon Fae Omen Oracle Hexkin Spellveil Wispheart Candlewax Starhex Mistweave Dreamhex Moonweaver Dreamweaver"),
    },
    hooks: [
      "Feeds a moth from a silver spoon.", "Keeps old whispers in jars.", "Dries petals between unpaid bills.", "Reads the stains on a ceiling."],
  },
  {
    name: "Sorceress", sound: "Dry, open vowels like a desert wind",
    sample: "BahiraSandveil",
    shortNames: words("Bara Baya Bina Bira Dara Dina Dia Daya Kira Kaya Kia Kara Mina Mira Mara Mia Raya Rani Ria Rima Sana Sira Sara Sia Tara Tina Tia Taya Vira Via Vara Vana"),
    families: words("Zari Mirra Rahi Oran Sira Nari Amberdune Glendale Copperdune Sunshadow"),
    styles: {
      Grim: palette("Bah Dar Kah Mah Rah Sah Tar Vah", "ira ara ina ima ala ana ali ida isi iya ila ari",
        "Sand Dust Pyre Dunefire Solar Sandveil Ashwind Sunscorn Fireveil Dustrider Duneghost Cinderveil Sandwalker"),
      Noble: palette("Bal Dan Kal Mal Ram Sar Tal Val", "ia ila ira ina isa ara ima aya iya ari ana ala",
        "Ruby Gem Opal Regal Daylit Goldsun Firecrown Sunlord Rubyveil Fireborn Sunflame Sunspeaker Goldenveil"),
      Savage: palette("Baz Daz Kez Mez Raz Sez Tez Vaz", "ira ara ana ia ala ima ina iza iha iya isa ari",
        "Fire Sear Fury Sunwar Ignite Sunfire Flamekiss Redwind Wildfire Sunlash Fireheart Flamecaller Thunderlord"),
      Mystic: palette("Ben Din Kin Mer Ran Sen Tin Van", "aya aiya ira isa ila ara aira ina aria ana iri ima",
        "Aura Day Ray Comet Lunar Starfire Bluefire Sunveil Blueflame Dawnmist Glassfire Starweaver Dawnsinger"),
    },
    hooks: [
      "Marks the hour with a line of sand.", "Saves the last drop for a mirror.", "Collects glass the color of noon.", "Sleeps under a linen sky."],
  },
  {
    name: "Druid", sound: "Low, mossy hums and rounded vowels",
    sample: "DunmarOakward",
    shortNames: words("Bram Bor Brol Bran Dorn Durn Dell Dru Kelm Korn Kerr Kern Moss Mor Morn Muir Roon Rom Rook Renn Sol Sorn Sum Sage Tor Thor Tern Tarn Venn Vor Vern Vorn"),
    families: words("Glen Brum Thorn Rowan Root Fenner Willowbank Brackenhill Mossbarrow Elderbrook"),
    styles: {
      Grim: palette("Borg Dolm Kolm Molg Rolm Sorn Tolm Veld", "ann orn enn unn aric onan eric inn ald urn ant ul",
        "Bark Wolf Bear Oakend Oldoak Blackroot Mossheart Oldroot Darkbough Stonehide Graywolf Hollowroot Winterbark"),
      Noble: palette("Bren Dun Kelm Melm Rom Som Tom Vol", "win lin rik kin mund ward don mar grim ren son ber",
        "Elk Yew Horn Oakkin Oakson Oakenheart Greenbrow Hartborn Oakward Elderwood Deepgrove Forestking Alderwarden"),
      Savage: palette("Bur Dor Kor Mor Ron Sur Tur Vor", "ann ach ug orn ogan urn enn agh och am um ulon",
        "Boar Ram Bull Redfur Warpaw Fangroot Wildhorn Redhide Thorntusk Ironbark Wolfbane Bearwalker Beastcaller"),
      Mystic: palette("Brum Druv Kel Muir Row Sul Tov Vur", "elm ora orr ern irn enn oth ann oram inn unn ald",
        "Leaf Fern Dew Oakeye Firseer Mossveil Dewfall Greenglen Rootsong Rainborn Moonwood Grovecaller Mossweaver"),
    },
    hooks: [
      "Lets moss grow over an old ring.", "Names each hollow in the hill.", "Stores acorns in a torn sleeve.", "Hums a low note to the rain."],
  },
];

const exileHooks = [
  "Buries a coin at every crossroads.", "Still wears half a broken shackle.",
  "Carries a letter with no address.", "Scratches a tally into a belt buckle.",
  "Traded a wedding band for a dry coat.", "Keeps a spare name for border crossings.",
  "Gives the first bite to a stray.", "Wakes before the tide turns.",
  "Never unpacks the last bag.", "Hides a lockpick under a bandage.",
];

function filter(id: string, label: string, values: string[], labels = values): FilterDef {
  return { id, label, options: values.map((value, i) => ({ value, label: labels[i] })) };
}
export const poe2Filters = [
  filter("class", "Class", [ANY, ...classes.map(c => c.name)]),
  filter("style", "Style", [ANY, ...styles]),
  filter("length", "Length", [ANY, ...lengths], [ANY, "Short (up to 8)", "Medium (9-14)", "Long (15-23)"]),
  filter("start", "Starts with", [ANY, ...initials]),
  filter("title", "Title", ["Mixed", "No title", "With title"]),
];

type Voice = typeof classes[number];

export function buildNames(c: Voice, start: string, style: Style, length: string, titled: boolean) {
  const { onsets, rhymes, titles } = c.styles[style];
  const short = length === "Short";
  const firsts = short && titled ? c.shortNames.filter(n => n.startsWith(start)) :
    onsets.filter(o => o.startsWith(start)).flatMap(o => rhymes.map(r => o + r)).filter(legal);
  if (short && !titled) return firsts;

  const suffixes = titled ? titles.filter(t => short === (t.length <= 4)) :
    c.families.filter(f => (length === "Long") === (f.length > 6));
  const names: string[] = [];
  for (const first of firsts) for (const suffix of suffixes) {
    const name = first + suffix;
    const size = name.length <= 8 ? "Short" : name.length <= 14 ? "Medium" : "Long";
    if (size === length && legal(name)) names.push(name);
  }
  return names;
}

function weightedLength(index: number, mixed: boolean, random: Rng) {
  if (mixed && index < 2) return index === 0 ? "Short" : "Medium";
  const roll = random();
  if (mixed) return roll < 3.5 / 8 ? "Short" : roll < 6.5 / 8 ? "Medium" : "Long";
  return roll < 0.45 ? "Short" : roll < 0.85 ? "Medium" : "Long";
}

export function drawPoe2(f: Filters, random: Rng, index = 0): LoreName {
  const c = f.class === ANY ? pick(classes, random) : classes.find(c => c.name === f.class)!;
  const start = f.start === ANY ? pick(initials, random) : f.start;
  const style = f.style === ANY ? pick(styles, random) : f.style as Style;
  const mixed = f.title === "Mixed";
  const length = f.length === ANY ? weightedLength(index, mixed, random) : f.length;
  const titled = mixed ? index % 2 === 1 : f.title === "With title";
  const name = pick(buildNames(c, start, style, length, titled), random);
  const hook = pick([...c.hooks, ...exileHooks], random);
  return { name, tag: `${c.name} · ${style}`, note: hook, hook, tone: 0 };
}
