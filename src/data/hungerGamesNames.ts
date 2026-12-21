function district(industry: string, flavor: string, female: string, male: string, skills: string) {
  return {
    industry, flavor,
    Female: female.split(" "),
    Male: male.split(" "),
    skills: skills.split("|"),
  };
}

export const districts = [
  district("Luxury", "Gem cuts and polished metals",
    "Lux Gem Orla Bijou Opal Gilt Zira Silva Beryl Aurie Facia Perla Velva Luma Diamelle Gilda Clarite Ambria Lacra Roset Mirelle Topa Satina Gleena Carata",
    "Ritz Jett Glint Zed Karat Onyx Auric Bezel Brill Silvo Gildor Luster Quillan Vellin Argent Tinsel Lacquer Mintor Bezell Emery Polan Cutler Jasper Zircon Filan",
    "mirror signals|wire snares|cutting glass|hidden clasps|spotting fakes|blinding flashes"),
  district("Masonry & Peacekeepers", "Hard stops and quarry tools",
    "Kit Brit Tuff Rika Calx Slate Morta Petra Flinta Chisla Granita Basla Keva Pilar Anka Randa Brika Helma Orda Rampia Malta Tivra Tessa Crenna Pavia",
    "Dax Tor Brick Grout Ward Crag Hammer Flintlock Paver Marlo Drill Breck Arch Linton Mallet Cordel Turret Rampart Mortar Quarry Branick Chisel Slater Garett Baston",
    "stone barriers|shield drills|throwing rocks|finding weak walls|scaling towers|reading patrols"),
  district("Technology", "Circuit parts and clipped sounds",
    "Bit Hex Volt Via Chip Pix Relay Dioda Tessa Sella Cyra Vetta Nixie Mica Leda Ferria Keyra Modia Vela Nexa Logia Syna Arca Linna Tessin",
    "Dex Lux Byte Zip Link Flux Servo Pixel Diode Copper Bitlan Socket Ferrit Solder Circuit Sylan Cable Axon Relay Vektor Index Radix Macro Tuner Splice",
    "rewiring traps|signal tracing|decoy alarms|battery salvage|spotting cameras|timed diversions"),
  district("Fishing", "Tide pools and rigging",
    "Kelp Bay Reef Minn Brin Eel Marina Dory Shelly Corla Inlet Rilla Talla Salta Shoala Delra Kessa Sirra Gullia Pearlina Drift Raina Littora Seela Neria",
    "Pike Tide Skiff Keel Bass Rone Harbor Brine Marlin Tackle Cove Reedon Gillen Finbar Netter Buoy Anchor Laker Seabrook Harker Hooken Shoal Fisher Trawl Rudder",
    "trident & nets|free diving|reading tides|rope knots|spearing fish|swimming against currents"),
  district("Power", "Sparks and turbine parts",
    "Arc Zap Watt Sola Luxia Joule Ember Dynamo Kelva Radia Sparra Glowa Tesla Phasa Elka Electra Lumen Coila Winda Vanna Helia Ampra Vibra Zella Sunna",
    "Jolt Fuse Amp Watt Surge Wick Solar Turbin Kilo Farad Dynan Burner Edison Rotor Magnet Ohlin Induct Kelvon Volter Sparken Joulan Stator Phaser Current Charge",
    "insulating wires|starting fires|grounding circuits|reading gauges|building switches|disabling lights"),
  district("Transport", "Rails, roads and distances",
    "Van Riv Lane Axle Jet Skip Raila Rova Milla Tressa Velia Hulla Fernway Dasha Trina Roada Tresta Sidra Linia Carra Rella Mota Skida Pella Halia",
    "Cab Mack Rail Dash Trek Gear Porter Axel Miles Motor Rollo Cabo Tram Rivet Tread Clutch Fender Bridger Freight Switch Harlan Spoke Racer Walker Gauge",
    "route planning|balancing on rails|quick repairs|distance judging|braking falls|reading tracks"),
  district("Lumber", "Tree bark and cutting tools",
    "Yew Aska Elm Fir Hew Oak Maple Aspen Alder Linden Cedar Willen Pine Fern Briar Juniper Hazel Twiggy Sapla Rowena Silvan Timber Laurel Mossy Arbor",
    "Axe Log Burl Bark Saw Stump Oakley Ashen Elmer Piney Cedarwood Sawyer Wedge Cyprus Larch Splinter Hacker Hatchet Forest Sylvan Alderon Bough Branch Cutter Redwood",
    "axe throwing|tree climbing|building shelters|log bridges|silent chopping|tracking sap trails"),
  district("Textiles", "Loom sounds and fabric textures",
    "Hem Lace Tulle Silk Loop Weft Linen Velva Satin Bobba Sella Cordia Cotton Flossa Merra Taffy Tulla Della Calica Woola Spinna Ribbia Hessia Frilla Daina",
    "Warp Spun Knot Tack Bolt Flex Loomer Weaver Spool Thread Cord Seamster Twiner Felt Shawl Dyer Indra Spindle Needle Shuttle Denim Braid Stitch Bobben Canvas",
    "stitching wounds|braided ropes|camouflage cloaks|weaving traps|mending gear|cloth signals"),
  district("Grain", "Millstones and seed heads",
    "Oat Rye Husk Bran Awne Hulls Barla Millet Rinny Golden Wheatley Farra Cornelia Kernia Elva Millie Crissa Grainne Rilla Fanna Bisca Malty Sena Durra Winnia",
    "Rusk Oats Malt Sift Hull Grain Miller Wheaton Kernel Barley Durum Silas Windrow Sickle Binder Flour Hopper Grist Winnow Barnett Thresher Shuck Buckwheat Granary Duster",
    "sickle sweeps|dust screens|rationing food|hiding in fields|grinding seeds|building caches"),
  district("Livestock", "Herd calls and saddle leather",
    "Nell Bell Kid Colt Fawn Hide Brida Roper Saddle Clover Lassie Calva Tillie Dolly Tessa Heffa Pippa Marnie Pastora Corrie Prairie Leather Brindle Hilda Nella",
    "Ox Bull Buck Herd Rope Calf Rancher Brand Lasso Horn Tannor Ryder Wrangler Woolen Bridle Hoof Bronc Steer Borden Drover Grazer Corral Stallion Halter Spur",
    "lasso work|animal calls|finding water holes|tanning hides|tracking herds|calming animals"),
  district("Agriculture", "Orchard fruit and field herbs",
    "Fig Plum Pea Sage Dila Mint Sorrel Olive Basilia Poppy Violet Lilac Nettle Apple Marigold Anise Parsley Lavender Cherry Petal Flora Lemon Cider Blossom Thistle",
    "Hoe Pod Kale Bud Root Clod Orchard Rovan Basil Turnip Berry Mossen Gardener Tiller Shovel Vines Mulch Radish Carrot Pearce Loam Sprout Acorn Harrow Peach",
    "finding edible roots|orchard climbing|herbal salves|spotting toxic berries|digging pits|reading soil"),
  district("Coal mining", "Dark seams and lamp light",
    "Pit Jet Coal Dust Soot Lamp Cinder Shale Terra Lampa Duska Emberly Kettle Sable Smoky Carba Veina Gritta Minea Glowa Petra Orella Wicka Tawny Dimma",
    "Pick Aska Rock Grit Coal Shaft Miner Carver Shale Cinder Lantern Seam Slate Duston Ridger Flinter Borer Carbid Hollow Stone Tunnel Copperton Strata Quarry Wickham",
    "low-light navigation|shoring tunnels|pick swings|finding air shafts|detecting cave-ins|soot camouflage"),
  district("Graphite & nuclear power", "Pencil cores and reactor readings",
    "Grava Core Vex Ray Ion Rod Graphia Petra Nuclea Atoma Vanta Quanta Fissa Isola Neutra Berylla Gamma Delta Theta Cyra Radia Keela Densa Mira Prisma",
    "Grav Rad Atom Rod Lead Quark Carbon Neutron Graphen Isotone Shield Reactor Bunker Proton Fission Boron Helix Silon Kelvin Vector Cobalt Cadmon Geiger Gaugeon Xenon",
    "bunker navigation|monitoring exposure|sealing vents|mapping tunnels|shield building|contamination checks"),
];

export const surnames = (
  "Ashford Barrow Birchfall Blackridge Brackwell Brambleford Brightwick Brookwell Cairnvale Chalkley " +
  "Clifford Coldwell Copperfield Crowbank Dalehurst Darkwater Driftwood Eastfen Edgehill Fairburn " +
  "Fallow Fenwick Fieldstone Firbank Fordell Frostwick Glenmark Goldleaf Greenbriar Greystone " +
  "Harthill Hayward Heathland Highridge Hillcross Holloway Ironwood Junewell Kestrelwood Knotley " +
  "Lakeford Larkhill Leaford Lightfoot Lowridge Marshfield Midvale Millbank Moorland Narroway " +
  "Northwick Oakfield Oldham Pennwick Pinewell Quarryhill Rainford Reedbank Ridgeway Riverholt " +
  "Rushwick Saltmere Sandford Shadehill Shardwell Silverbrook Southmere Springwell Steelmark Stillwater " +
  "Stonewick Thornfield Timberlake Valehurst Westbrook Wildford Windmere Winterhill Woodvale Yardley"
).split(" ");

export const capitol = {
  Female: "Aurelina Bellatrixa Cassinia Domitella Elaria Faustella Gildiana Hortenselle Iulissa Junella Lavinelle Marcella Nerovia Ophelina Praxilla Quintella Regalia Sabinella Tatiana Ursella Valerina Xanthella Ysoria Zenobia Vesperia".split(" "),
  Male: "Aurelian Bellarius Cassivar Domitran Eliorus Faustino Gildanus Horentian Ignatius Julivar Leontius Marcellan Nerovius Orsian Praxion Quintilian Regulus Sabinian Tiberon Urbanus Valerion Xanthius Yvorian Zenovius Vesperon".split(" "),
  surnames: "Vesk Aurivane Belladore Crownspire Dazzlemont Embercourt Floravelle Giltcrest Haloquill Iridesse Jewelthorn Lacquerdale Mirrorglade Opalgrave Plumerose Quartzveil Roselight Silversong Tallplume Velourne".split(" "),
  roles: [
    ["Stylist", "glass-beaded capes", "flame-colored pleats", "living flower collars"],
    ["Gamemaker", "vanishing bridges", "clockwork predators", "false horizons"],
    ["Escort", "rhyming introductions", "scented invitations", "crystal gloves"],
    ["Host", "midnight interviews", "whispered reveals", "singing headlines"],
    ["Jeweler", "floating diadems", "chiming cuffs", "hologram pearls"],
    ["Perfumer", "bottled thunderstorms", "smoke bouquets", "edible mist"],
  ],
};

export type Gender = "Any" | "Female" | "Male";
export type Style = "District" | "Tribute" | "Capitol";
export type Ticket = { gender: Exclude<Gender, "Any">; name: string; district: number; setting: string };
export type Filters = { district: number; gender: Gender; style: Style };

function createDraw(style: Style, random: () => number) {
  const index = (size: number) => Math.floor(random() * size);
  function pick<T>(items: T[]) { return items[index(items.length)]; }
  const ornate = style === "Capitol";
  const used = new Set<string>();
  const remaining = [...(ornate ? capitol.surnames : surnames)];

  return (filters: Pick<Filters, "district" | "gender">): Ticket => {
    const number = filters.district || index(districts.length) + 1;
    const home = districts[number - 1];
    const gender = filters.gender === "Any" ? (random() < 0.5 ? "Female" : "Male") : filters.gender;
    const names = (ornate ? capitol : home)[gender];
    const eligible = style === "Tribute" ? names.filter(n => n.length <= 5) : names;
    const fresh = eligible.filter(n => !used.has(n));
    const first = pick(fresh.length ? fresh : eligible);
    used.add(first);
    const [last] = remaining.splice(index(remaining.length), 1);
    const name = first + " " + last;
    if (ornate) {
      const [role, ...traits] = pick(capitol.roles);
      return { name, gender, district: number, setting: `The Capitol · ${role} · Known for: ${pick(traits)}` };
    }
    return { name, gender, district: number, setting: `District ${number} · ${home.industry} · Skill: ${pick(home.skills)}` };
  };
}

export function generateBatch(filters: Filters, random = Math.random): Ticket[] {
  const draw = createDraw(filters.style, random);
  return Array.from({ length: 10 }, () => draw(filters));
}

export function generateReaping(random = Math.random): Ticket[] {
  const draw = createDraw("Tribute", random);
  return Array.from({ length: 12 }, (_, i) => [
    draw({ district: i + 1, gender: "Female" }),
    draw({ district: i + 1, gender: "Male" }),
  ]).flat();
}

export function formatReaping(roster: Ticket[]) {
  return roster.map(t => `District ${t.district} — ${t.name} (${t.gender[0]})`).join("\n");
}

export function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
