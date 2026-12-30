// Pure zero-AI curated random job generator dataset & deterministic logic.
// 100% browser-local, Mediavine brand-safe (zero violence, adult, weapons, illegal, or YMYL advice).
// Pay: real occupations with a close SOC match carry the BLS OEWS national annual median wage (May 2025),
// see ./randomJobsPay.ts. Unusual, fantasy and unmatched jobs deliberately have no pay figure.
import { BLS_JOB_PAY, BLS_PAY_SOURCE, type JobPay } from "./randomJobsPay";

export { BLS_PAY_SOURCE, type JobPay };

export type JobMode = "all" | "real" | "quirky" | "fantasy";
export type JobEntryMode = "real" | "quirky" | "fantasy";

export type JobIndustryId =
  | "tech"
  | "healthcare"
  | "creative"
  | "business"
  | "trades"
  | "hospitality"
  | "quirky"
  | "fantasy";

export type SalaryTierId = "entry" | "mid" | "high" | "top";

export type EducationLevelId =
  | "none-or-hs"
  | "trade-or-assoc"
  | "bachelors"
  | "masters-or-phd";

export type CharacterToneId = "realistic" | "cozy" | "fantasy" | "drama";

export interface JobEntry {
  id: string;
  title: string;
  emoji: string;
  industry: JobIndustryId;
  mode: JobEntryMode;
  /** Pay band derived from the BLS median; null when the job has no reliable pay data. */
  salaryTier: SalaryTierId | null;
  /** BLS OEWS national annual median (May 2025); null for unusual, fantasy and unmatched jobs. */
  pay: JobPay | null;
  education: EducationLevelId;
  /** Vivid one-sentence description of day-to-day work. */
  summary: string;
  /** Writing/OC prompt metadata for Character Mode. */
  signatureProp: string;
  workplaceVibe: string;
}

export interface JobFilters {
  mode: JobMode;
  industry: JobIndustryId | "all";
  salaryTier: SalaryTierId | "all";
  education: EducationLevelId | "all";
  search?: string;
}

export interface CharacterJobProfile {
  job: JobEntry;
  characterName: string;
  tone: CharacterToneId;
  experienceLevel: string;
  workplace: string;
  signatureProp: string;
  workQuirk: string;
  hiddenConflict: string;
  openingSpark: string;
}

export const JOB_INDUSTRIES: readonly {
  id: JobIndustryId;
  label: string;
  shortLabel: string;
  emoji: string;
  accent: string;
}[] = [
  { id: "tech", label: "Tech & Data", shortLabel: "Tech", emoji: "💻", accent: "#00e5ff" },
  { id: "healthcare", label: "Healthcare & Science", shortLabel: "Health & Sci", emoji: "🔬", accent: "#00ff88" },
  { id: "creative", label: "Creative, Media & Arts", shortLabel: "Creative", emoji: "🎨", accent: "#ff2d78" },
  { id: "business", label: "Business, Law & Education", shortLabel: "Business & Ed", emoji: "📊", accent: "#ffe234" },
  { id: "trades", label: "Trades, Outdoors & Aviation", shortLabel: "Trades", emoji: "🛠️", accent: "#ff8c42" },
  { id: "hospitality", label: "Food, Travel & Hospitality", shortLabel: "Hospitality", emoji: "☕", accent: "#c084fc" },
  { id: "quirky", label: "Unusual Real-World Jobs", shortLabel: "Unusual", emoji: "🦩", accent: "#38bdf8" },
  { id: "fantasy", label: "Fantasy & Sci-Fi Jobs", shortLabel: "Fantasy/Sci-Fi", emoji: "✨", accent: "#e879f9" },
] as const;

export const SALARY_TIERS: readonly {
  id: SalaryTierId;
  label: string;
  rangeLabel: string;
}[] = [
  { id: "entry", label: "Under $50K", rangeLabel: "< $50K / yr" },
  { id: "mid", label: "$50K – $85K", rangeLabel: "$50K–$85K / yr" },
  { id: "high", label: "$85K – $140K", rangeLabel: "$85K–$140K / yr" },
  { id: "top", label: "$140K+", rangeLabel: "$140K+ / yr" },
] as const;

export const EDUCATION_LEVELS: readonly {
  id: EducationLevelId;
  label: string;
  shortLabel: string;
}[] = [
  { id: "none-or-hs", label: "No Degree / High School", shortLabel: "HS / No Degree" },
  { id: "trade-or-assoc", label: "Trade Cert / Associate", shortLabel: "Trade / Assoc." },
  { id: "bachelors", label: "Bachelor's Degree", shortLabel: "Bachelor's" },
  { id: "masters-or-phd", label: "Master's / Doctorate", shortLabel: "Master's / PhD" },
] as const;

export const CHARACTER_TONES: readonly {
  id: CharacterToneId;
  label: string;
  badge: string;
  defaultMode: JobMode;
}[] = [
  { id: "realistic", label: "Modern Fiction", badge: "Grounded", defaultMode: "real" },
  { id: "cozy", label: "Cozy & Quirky", badge: "Offbeat", defaultMode: "quirky" },
  { id: "fantasy", label: "Fantasy & Sci-Fi", badge: "Worldbuilding", defaultMode: "fantasy" },
  { id: "drama", label: "High-Stakes Drama", badge: "Tension", defaultMode: "all" },
] as const;

export const DEFAULT_JOB_FILTERS: JobFilters = {
  mode: "all",
  industry: "all",
  salaryTier: "all",
  education: "all",
};

type CompactJob = readonly [
  id: string,
  title: string,
  emoji: string,
  industry: JobIndustryId,
  mode: JobEntryMode,
  education: EducationLevelId,
  summary: string,
  signatureProp: string,
  workplaceVibe: string,
];

function classifySalaryTier(median: number): SalaryTierId {
  const mid = median;
  if (mid < 50000) return "entry";
  if (mid < 85000) return "mid";
  if (mid < 140000) return "high";
  return "top";
}

const RAW_JOBS: readonly CompactJob[] = [
  // ===================== TECH & DATA (24) =====================
  ["software-engineer", "Software Engineer", "💻", "tech", "real", "bachelors", "Designs, writes, and ships production web or mobile applications and fixes bugs before users notice.", "Mechanical keyboard with mismatched keycaps", "Sunlit open-plan studio humming with monitor fans"],
  ["data-scientist", "Data Scientist", "📈", "tech", "real", "masters-or-phd", "Builds statistical models and predictive pipelines to turn messy raw logs into clear business decisions.", "Dog-eared notebook packed with scatter-plot sketches", "Quiet analytics wing with dual vertical screens"],
  ["ux-designer", "UX Product Designer", "🧩", "tech", "real", "bachelors", "Interviews real users, wireframes intuitive flows, and tests interactive prototypes until friction disappears.", "Stack of neon sticky notes and a blunt stylus", "Whiteboard-lined design critique room"],
  ["cybersecurity-analyst", "Cybersecurity Analyst", "🛡️", "tech", "real", "bachelors", "Monitors live network traffic, patches system vulnerabilities, and runs simulated defense drills.", "Hardware security key on a braided lanyard", "Dim operations center glowing with live alert maps"],
  ["cloud-architect", "Cloud Solutions Architect", "☁️", "tech", "real", "bachelors", "Maps out fault-tolerant server infrastructure so apps stay fast during unexpected traffic surges.", "Color-coded architecture diagram rolled in a tube", "Glass conference suite overlooking downtown"],
  ["qa-automation-engineer", "QA Automation Engineer", "🧪", "tech", "real", "bachelors", "Writes automated browser tests and hunts down edge-case crashes before a release goes live.", "Pocket checklist of every weird browser quirk", "Desk framed by six different test phones"],
  ["it-support-specialist", "IT Support Specialist", "🖥️", "tech", "real", "trade-or-assoc", "Troubleshoots laptops, resets locked accounts, and rescues office Wi-Fi minutes before big meetings.", "Multi-bit precision screwdriver and spare USB-C cable", "Bustling help-desk counter stocked with spare chargers"],
  ["game-developer", "Indie Game Developer", "🎮", "tech", "real", "bachelors", "Codes player physics, tunes jump arcs, and builds playable worlds from rough gray-box levels.", "Wired gamepad worn smooth around the thumbsticks", "Cozy studio desk covered in pixel-art sprites"],
  ["robotics-technician", "Robotics Technician", "🤖", "tech", "real", "trade-or-assoc", "Assembles, calibrates, and repairs automated arms and autonomous warehouse carts.", "Digital multimeter tucked into a canvas apron", "Clean assembly bay with yellow safety lines"],
  ["database-administrator", "Database Administrator", "🗄️", "tech", "real", "bachelors", "Keeps mission-critical records fast, backed up, and recoverable down to the exact second.", "Laminated disaster-recovery checklist", "Climate-controlled server alcove with neat cabling"],
  ["gis-mapping-specialist", "GIS Mapping Specialist", "🗺️", "tech", "real", "bachelors", "Layers satellite imagery with census and terrain data to build interactive maps for cities and parks.", "Folded topographic contour map", "Bright cartography lab filled with rolled plotters"],
  ["ai-ml-engineer", "Machine Learning Engineer", "🧠", "tech", "real", "masters-or-phd", "Trains, optimizes, and deploys production recommendation and vision models at low latency.", "Thermos plastered with research conference stickers", "Research pod surrounded by GPU rack dashboards"],
  ["web-accessibility-specialist", "Accessibility Specialist", "♿", "tech", "real", "bachelors", "Audits websites with screen readers and keyboard navigation so everyone can use digital products effortlessly.", "Contrast-checker cheat sheet taped beside the bezel", "Inclusive design lab with assistive hardware"],
  ["devops-sre", "Site Reliability Engineer", "⚙️", "tech", "real", "bachelors", "Automates zero-downtime deployments and responds to pager alerts to keep uptime above 99.99%.", "Sticker-covered laptop and noise-canceling headphones", "Standing desk with live latency graphs"],
  ["hardware-test-tech", "Hardware Bench Technician", "🔌", "tech", "real", "none-or-hs", "Inspects circuit boards, swaps faulty sensors, and logs burn-in test readings for consumer electronics.", "Anti-static wrist strap and magnifying lamp", "ESD-safe workbench lined with labeled bins"],
  ["technical-writer", "Technical Writer", "📘", "tech", "real", "bachelors", "Translates dense engineering specs into clear setup guides, API docs, and friendly release notes.", "Red editing pen and a well-thumbed style manual", "Calm corner desk next to engineering pods"],
  ["network-installer", "Fiber Optic Technician", "📡", "tech", "real", "trade-or-assoc", "Splices glass fiber lines and verifies high-speed signal strength across neighborhoods and data centers.", "Laser light-source tester in a hard orange case", "Service van outfitted like a rolling workshop"],
  ["scrum-master", "Agile Delivery Coach", "📋", "tech", "real", "bachelors", "Unblocks engineering bottlenecks, runs brisk stand-ups, and keeps multi-team launches on schedule.", "Pocket sand timer for keeping meetings crisp", "Glass huddle room filled with sprint burndown charts"],
  ["bioinformatics-scientist", "Bioinformatics Scientist", "🧬", "tech", "real", "masters-or-phd", "Writes algorithms that analyze genomic sequences to speed up medical and agricultural discoveries.", "Annotated helix diagram pinned over the monitor", "Quiet computational biology suite beside wet labs"],
  ["ecommerce-merchandiser", "E-Commerce Site Specialist", "🛒", "tech", "real", "bachelors", "Organizes online storefronts, tests checkout clarity, and tracks seasonal catalog demand.", "Swatch board of upcoming seasonal launches", "Energetic retail HQ overlooking sample racks"],
  ["audio-dsp-engineer", "Audio DSP Engineer", "🎚️", "tech", "real", "masters-or-phd", "Crafts real-time equalizer, noise-cancellation, and synthesizer code for headphones and studio gear.", "Reference studio headphones draped over a synth", "Acoustic-treated testing booth"],
  ["helpdesk-coordinator", "Junior IT Coordinator", "🎧", "tech", "real", "none-or-hs", "Tracks equipment checkouts, sets up onboarding laptops, and logs daily software tickets for staff.", "Label maker loaded with neon tape", "Equipment closet turned bright tech hub"],
  ["embedded-firmware-eng", "Embedded Firmware Engineer", "🔋", "tech", "real", "bachelors", "Writes ultra-lean C code that powers smart thermostats, wearables, and electric bike controllers.", "Oscilloscope probe clipped to a breadboard", "Electronics lab smelling faintly of solder flux"],
  ["data-entry-specialist", "Data Quality Specialist", "⌨️", "tech", "real", "none-or-hs", "Cleans spreadsheet imports, spots duplicate entries, and keeps inventory catalogs accurate.", "Ergonomic wrist rest and tall iced coffee", "Orderly back-office workstation"],

  // ===================== HEALTHCARE & SCIENCE (24) =====================
  ["registered-nurse", "Registered Nurse", "🩺", "healthcare", "real", "bachelors", "Coordinates bedside care, tracks vitals, administers treatments, and supports patients and families through recovery.", "Four-color retractable pen clipped to scrubs", "Fast-moving hospital wing lit through every shift"],
  ["physical-therapist", "Physical Therapist", "🏃", "healthcare", "real", "masters-or-phd", "Guides injured athletes and recovering patients through tailored strength and mobility programs.", "Goniometer angle ruler and resistance bands", "Bright rehab gym with parallel bars and mirrors"],
  ["marine-biologist", "Marine Biologist", "🐋", "healthcare", "real", "masters-or-phd", "Tracks ocean ecosystems, samples coral reef health, and tags migrating wildlife along coastal waters.", "Waterproof field slate and salt-crusted dry bag", "Coastal research pier smelling of brine and kelp"],
  ["veterinarian", "Companion Veterinarian", "🐾", "healthcare", "real", "masters-or-phd", "Diagnoses ailments, performs checkups, and calms nervous dogs, cats, and pocket pets in clinic.", "Stethoscope adorned with a tiny enamel paw pin", "Warm neighborhood clinic stocked with peanut-butter treats"],
  ["dental-hygienist", "Dental Hygienist", "🦷", "healthcare", "real", "trade-or-assoc", "Performs gentle cleanings, captures X-rays, and coaches patients on keeping gums and enamel healthy.", "Loupes glasses with a bright miniature headlamp", "Spotless sunlit dental bay with gentle playlists"],
  ["meteorologist", "Broadcast Meteorologist", "🌦️", "healthcare", "real", "bachelors", "Reads radar sweeps and atmospheric models to explain incoming storms and weekend sunshine clearly.", "Hand-drawn pressure front notes on index cards", "Studio weather wall beside glowing Doppler monitors"],
  ["pharmacist", "Community Pharmacist", "💊", "healthcare", "real", "masters-or-phd", "Verifies prescription safety, checks medication interactions, and counsels patients on dosing questions.", "Crisp white coat with a neatly clipped counting spatula", "Well-lit pharmacy counter with alphabetical shelving"],
  ["occupational-therapist", "Occupational Therapist", "🤲", "healthcare", "real", "masters-or-phd", "Helps children and adults rebuild everyday independence from handwriting to kitchen routines.", "Kit of textured sensory tools and adaptive grips", "Cheerful therapy room filled with puzzle boards"],
  ["astronomy-researcher", "Observatory Astronomer", "🔭", "healthcare", "real", "masters-or-phd", "Analyzes deep-space spectra and schedules mountain-top telescope time to map distant exoplanets.", "Red-light headlamp that preserves night vision", "High-altitude dome overlooking a crisp starry ridge"],
  ["emt-paramedic", "Paramedic", "🚑", "healthcare", "real", "trade-or-assoc", "Stabilizes patients on scene during emergencies and delivers rapid care en route to the hospital.", "Heavy-duty trauma shears and pocket penlight", "Ready-to-roll station bay with spotless rescue gear"],
  ["veterinary-assistant", "Veterinary Assistant", "🐕", "healthcare", "real", "none-or-hs", "Comforts nervous pets during exams, preps clean exam rooms, and logs weight and temperature charts.", "Slip lead looped neatly around the wrist", "Lively animal hospital lobby"],
  ["dietitian", "Registered Dietitian", "🥗", "healthcare", "real", "masters-or-phd", "Creates realistic, evidence-based nutrition plans for athletes, hospitals, and families managing allergies.", "Visual portion guide and seasonal produce chart", "Welcoming wellness clinic with sunny windows"],
  ["speech-pathologist", "Speech-Language Pathologist", "🗣️", "healthcare", "real", "masters-or-phd", "Helps kids and stroke survivors strengthen articulation, fluency, and confident communication.", "Deck of illustrated articulation picture cards", "Quiet school or clinic office lined with board games"],
  ["botanist", "Field Botanist", "🌿", "healthcare", "real", "bachelors", "Catalogs native plant habitats, monitors rare wildflowers, and advises parks on habitat restoration.", "Brass plant press and hand loupe on a cord", "Greenhouse conservatory bursting with labeled ferns"],
  ["radiologic-tech", "Radiologic Technologist", "🩻", "healthcare", "real", "trade-or-assoc", "Positions patients comfortably and captures crystal-clear diagnostic X-ray and MRI scans.", "Personalized lead-lined radiation badge", "Calm imaging suite behind a shielded control window"],
  ["geologist", "Field Geologist", "🪨", "healthcare", "real", "bachelors", "Studies rock strata, groundwater, and fault lines to guide safe construction and mineral surveys.", "Steel rock hammer and waterproof yellow field notebook", "Canyon overlook and core-sample lab"],
  ["epidemiologist", "Public Health Epidemiologist", "🦠", "healthcare", "real", "masters-or-phd", "Tracks regional health trends and designs community prevention programs based on survey data.", "Color-coded outbreak timeline binder", "Civic health department briefing room"],
  ["phlebotomist", "Clinical Phlebotomist", "🩸", "healthcare", "real", "trade-or-assoc", "Draws lab samples gently, calms needle-shy patients with easy banter, and labels vials with precision.", "Neatly stocked tray with patterned bandages", "Morning outpatient lab with friendly regulars"],
  ["optometrist", "Optometrist", "👓", "healthcare", "real", "masters-or-phd", "Tests vision clarity, checks eye health, and dials in exact lens prescriptions frame by frame.", "Pocket occluder and lens-cleaning cloth", "Sleek exam lane with illuminated Snellen charts"],
  ["wildlife-rehabilitator", "Wildlife Rehabilitator", "🦉", "healthcare", "real", "bachelors", "Cares for injured owls, turtles, and orphaned songbirds until they are strong enough to return to the wild.", "Thick leather raptor gloves and feeding chart", "Wooded sanctuary behind quiet recovery enclosures"],
  ["archaeologist", "Field Archaeologist", "🏺", "healthcare", "real", "masters-or-phd", "Excavates historical sites layer by layer, cataloging pottery shards and foundations before construction.", "Pointed mason trowel worn shiny at the edge", "Shaded dig grid beside an artifact cataloging tent"],
  ["surgeon-orthopedic", "Orthopedic Physician", "🏥", "healthcare", "real", "masters-or-phd", "Repairs complex bone fractures and joint injuries to help patients walk, lift, and play again.", "Monogrammed scrub cap and digital X-ray tablet", "High-precision surgical wing and sports clinic"],
  ["lab-animal-caretaker", "Aquarium Biologist", "🐠", "healthcare", "real", "bachelors", "Balances water chemistry, prepares custom reef diets, and monitors the health of public aquarium tanks.", "Digital salinity refractometer and rubber boots", "Behind-the-scenes catwalk above glowing blue tanks"],
  ["climate-data-analyst", "Environmental Scientist", "🌍", "healthcare", "real", "bachelors", "Tests river water, measures air particulates, and drafts practical conservation plans for towns.", "Portable water-quality meter and sample vials", "Watershed lab opening onto a trailhead"],

  // ===================== CREATIVE, MEDIA & ARTS (24) =====================
  ["film-editor", "Film & Video Editor", "🎬", "creative", "real", "bachelors", "Shapes hundreds of raw camera takes into tight pacing, emotional beats, and seamless sound transitions.", "Jog-shuttle wheel and timeline shortcut mat", "Cozy darkened edit bay with glowing color monitors"],
  ["book-illustrator", "Children's Book Illustrator", "🖌️", "creative", "real", "bachelors", "Sketches expressive characters and watercolor spreads that bring bedtime stories to life page by page.", "Tin of gouache paints and a favorite squirrel-hair brush", "Sun-drenched attic studio lined with storyboards"],
  ["podcast-producer", "Podcast Producer", "🎙️", "creative", "real", "bachelors", "Books intriguing guests, edits crisp narrative arcs, and mixes intro music so every episode hooks listeners.", "Closed-back studio headphones and pop filter", "Foam-paneled recording nook with warm desk lamps"],
  ["architect", "Residential Architect", "🏛️", "creative", "real", "masters-or-phd", "Designs daylight-filled homes and community spaces balancing beauty, local zoning, and structural math.", "Triangular brass scale ruler and tracing paper roll", "Drafting studio stacked with balsa-wood scale models"],
  ["museum-curator", "Museum Curator", "🖼️", "creative", "real", "masters-or-phd", "Researches historical collections, selects gallery themes, and writes exhibition stories that spark curiosity.", "White cotton archival gloves and gallery laser pointer", "Hushed museum vault lined with climate-controlled racks"],
  ["graphic-designer", "Brand Graphic Designer", "✏️", "creative", "real", "bachelors", "Creates logos, typography systems, and packaging that make local shops and products instantly recognizable.", "Pantone color fan deck held together by a brass screw", "Creative agency loft with pinned poster proofs"],
  ["sound-designer", "Sound Designer", "🔊", "creative", "real", "bachelors", "Builds custom soundscapes for films and video games from footsteps in gravel to starship engines.", "Handheld stereo field recorder with a fuzzy windscreen", "Mixing room surrounded by quirky noisemaking props"],
  ["copywriter", "Creative Copywriter", "✍️", "creative", "real", "bachelors", "Crafts punchy headlines, product stories, and memorable taglines that capture a brand's voice in five words.", "Pocket notebook stuffed with overheard idioms", "Buzzing agency nook near the espresso machine"],
  ["landscape-photographer", "Editorial Photographer", "📷", "creative", "real", "none-or-hs", "Chases golden-hour light and candid portraits for magazines, travel guides, and small businesses.", "Weathered camera strap and pocket lens blower", "Rolling gear trunk ready for dawn call times"],
  ["set-designer", "Theater Set Designer", "🎭", "creative", "real", "bachelors", "Turns blank stage floors into bustling cafés, stormy ships, or Victorian parlors using clever scenic illusions.", "Miniature 1:24 stage box with movable paper walls", "Backstage paint shop smelling of pine and primer"],
  ["fashion-patternmaker", "Apparel Patternmaker", "🧵", "creative", "real", "trade-or-assoc", "Drafts precision fabric templates so designer sketches drape cleanly across every size.", "Heavy tailor's shears and curved French ruler", "Tall cutting tables draped in muslin mockups"],
  ["art-restorer", "Art Conservator", "🏺", "creative", "real", "masters-or-phd", "Cleans centuries of soot from paintings and repairs delicate ceramics using reversible museum methods.", "UV inspection lamp and bamboo swab sticks", "Skylit conservation lab smelling faintly of varnish"],
  ["music-conductor", "Orchestra Arranger", "🎼", "creative", "real", "bachelors", "Adapts melodies for full brass, strings, and percussion sections for concerts and film scores.", "Soft 2B pencil and oversized manuscript paper", "Rehearsal hall echoing with tuning-fork A notes"],
  ["comic-letterer", "Comic Book Artist", "💬", "creative", "real", "none-or-hs", "Draws dynamic panel layouts, ink shadows, and hand-crafted speech bubbles for graphic novels.", "Dip pen nibs and a bottle of waterproof India ink", "Angled light-table studio filled with character sheets"],
  ["radio-host", "Morning Radio Host", "📻", "creative", "real", "bachelors", "Keeps commuters awake with local stories, trivia call-ins, and effortless transitions between songs.", "Oversized travel mug and live call-screener screen", "Glass broadcast booth glowing before sunrise"],
  ["3d-animator", "3D Character Animator", "🎞️", "creative", "real", "bachelors", "Breathes believable posture, timing, and micro-expressions into animated heroes and sidekicks.", "Small desk mirror for acting out facial expressions", "Animation bay with pose-reference sketches everywhere"],
  ["literary-agent", "Literary Agent", "📚", "creative", "real", "bachelors", "Discovers standout manuscripts, polishes book proposals, and negotiates publishing deals for authors.", "Stack of tabbed galley proofs in a canvas tote", "Book-lined office overlooking a lively avenue"],
  ["florist-designer", "Floral Event Designer", "💐", "creative", "real", "none-or-hs", "Composes sculptural bouquets and botanical arches for weddings, galleries, and neighborhood cafes.", "Sharp Japanese floral snips in a leather holster", "Cool fragrant studio lined with zinc flower buckets"],
  ["ceramic-artist", "Production Ceramicist", "🫖", "creative", "real", "none-or-hs", "Throws matched stoneware mugs, bowls, and vases on the wheel and tests custom kiln glazes.", "Wooden rib tool dusted in dried porcelain clay", "Bright kiln workshop with shelves of drying mugs"],
  ["video-colorist", "Film Colorist", "🌈", "creative", "real", "trade-or-assoc", "Balances skin tones and crafts signature cinematic moods across every shot of a movie or commercial.", "Three-trackball color grading console", "Pitch-neutral grading theater with calibrated OLED screen"],
  ["news-fact-checker", "Magazine Fact-Checker", "🔍", "creative", "real", "bachelors", "Verifies every date, quote, and statistic before press deadline so stories stay rock-solid.", "Highlighter trio and primary-source call log", "Quiet editorial desk surrounded by reference almanacs"],
  ["toy-designer", "Toy & Board Game Designer", "🎲", "creative", "real", "bachelors", "Invents clever tabletop rules, playtests wooden prototypes, and balances fun for family game nights.", "Zippered pouch of blank wooden meeples and dice", "Playful workshop covered in hand-cut game boards"],
  ["calligrapher", "Bespoke Calligrapher", "🖋️", "creative", "real", "none-or-hs", "Letters wedding invitations, awards, and historic certificates with custom-mixed metallic inks.", "Oblique walnut penholder and gold gouache pan", "Quiet sunlit desk with stacked cotton rag paper"],
  ["creative-director", "Creative Director", "💡", "creative", "real", "bachelors", "Guides visual storytelling, ad campaigns, and brand launches across designers, writers, and filmmakers.", "Leather sketchbook packed with rough campaign thumbnails", "Corner glass studio with mood-board walls"],

  // ===================== BUSINESS, LAW & EDUCATION (24) =====================
  ["high-school-teacher", "High School Teacher", "🍎", "business", "real", "bachelors", "Leads lively classroom discussions, grades projects, and mentors teenagers preparing for their next chapter.", "Dry-erase markers in five colors and a trusty lanyard", "Poster-covered classroom buzzing between bells"],
  ["librarian", "Public Librarian", "📖", "business", "real", "masters-or-phd", "Curates book collections, runs community workshops, and tracks down answers to patrons' toughest questions.", "Book-return cart and secret list of hidden gems", "High-ceilinged reading room scented with paper"],
  ["urban-planner", "Urban Planner", "🏙️", "business", "real", "masters-or-phd", "Designs safer bike lanes, walkable plazas, and transit plans by balancing resident input with city budgets.", "Folded zoning map dotted with pastel stickers", "City hall planning studio with 3D neighborhood blocks"],
  ["product-manager", "Product Manager", "🧭", "business", "real", "bachelors", "Aligns designers, engineers, and customer feedback to decide what gets built next—and what gets cut.", "Prioritization matrix filled with crisp checkboxes", "Collaborative glass huddle area"],
  ["corporate-attorney", "Intellectual Property Attorney", "⚖️", "business", "real", "masters-or-phd", "Protects inventors' patents, trademarks, and creative copyrights in negotiations and filings.", "Tabbed statute binder and fountain pen", "Quiet high-rise library with leather armchairs"],
  ["accountant-cpa", "Certified Public Accountant", "🧾", "business", "real", "bachelors", "Audits ledgers, clarifies tax rules, and helps small businesses plan cash flow without surprises.", "Ten-key desktop calculator with crisp tactile keys", "Orderly financial office peaking every spring"],
  ["event-planner", "Conference Event Planner", "🎪", "business", "real", "bachelors", "Orchestrates venues, catering, speakers, and backup plans so hundreds of guests see only smooth magic.", "Clip-on radio earpiece and minute-by-minute run sheet", "Ballroom backstage switching between setup and showtime"],
  ["college-professor", "University Professor", "🎓", "business", "real", "masters-or-phd", "Lectures on specialized research, advises thesis students, and publishes peer-reviewed studies.", "Chalk-dusted blazer and overflowing office bookshelf", "Ivy-framed campus office stacked with journals"],
  ["hr-recruiter", "Talent Recruiter", "🤝", "business", "real", "bachelors", "Spots hidden potential in resumes, coaches candidates through interviews, and helps teams hire fairly.", "Interview scorecard and neatly highlighted calendar", "Bright people-ops lounge"],
  ["nonprofit-director", "Nonprofit Program Director", "🌱", "business", "real", "bachelors", "Writes grant proposals, rallies volunteers, and turns community donations into measurable local programs.", "Thank-you card stack and volunteer roster", "Welcoming community center office"],
  ["paralegal", "Litigation Paralegal", "📁", "business", "real", "trade-or-assoc", "Organizes case exhibits, checks legal citations, and prepares timelines that keep trials moving smoothly.", "Color-tabbed case accordion folder", "Busy law firm war room"],
  ["museum-educator", "Science Museum Educator", "⚡", "business", "real", "bachelors", "Runs live liquid-nitrogen demos and hands-on exhibits that make kids gasp at physics and chemistry.", "Bright lab coat pocketed with magnets and prisms", "Echoing atrium full of interactive displays"],
  ["supply-chain-analyst", "Supply Chain Planner", "📦", "business", "real", "bachelors", "Forecasts inventory demand and reroutes freight shipments before port delays leave shelves empty.", "Global shipping-lane dashboard with live alerts", "Operations floor overlooking logistics maps"],
  ["real-estate-appraiser", "Real Estate Appraiser", "🏠", "business", "real", "trade-or-assoc", "Measures properties, inspects upgrades, and compares local sales to determine fair market value.", "Laser tape measure and weatherproof clipboard", "Touring historic bungalows and new builds daily"],
  ["interpreter", "Court & Conference Interpreter", "🌐", "business", "real", "bachelors", "Translates spoken testimony and speeches in real time across languages while preserving nuance and tone.", "Glossary notebook of tricky idioms and legal terms", "Soundproof booth overlooking an international hall"],
  ["school-counselor", "High School Counselor", "🧭", "business", "real", "masters-or-phd", "Helps students navigate college applications, trade pathways, and everyday academic stress.", "Bowl of peppermint candies and college pennant wall", "Warm, private office with two comfy chairs"],
  ["actuary", "Risk Actuary", "📐", "business", "real", "bachelors", "Uses probability and statistical tables to price insurance fairly for storms, pensions, and health plans.", "Financial calculator and neatly tabbed actuarial tables", "Quiet analytical floor with panoramic skyline views"],
  ["sports-agent", "Athletic Talent Manager", "🏆", "business", "real", "bachelors", "Negotiates endorsement deals, contract incentives, and post-career plans for pro athletes.", "Dual-SIM phone and embossed contract portfolio", "VIP stadium suites and airport lounges"],
  ["preschool-teacher", "Preschool Teacher", "🖍️", "business", "real", "trade-or-assoc", "Guides toddlers through story circles, finger painting, sharing skills, and joyful curiosity.", "Apron pockets stocked with stickers and tissues", "Colorful classroom filled with tiny chairs and art"],
  ["customer-success-mgr", "Customer Success Manager", "🌟", "business", "real", "bachelors", "Onboards new business clients, runs training workshops, and makes sure teams get real value from software.", "Client health tracker and headset mic", "Friendly remote-first home studio"],
  ["bookkeeper", "Small Business Bookkeeper", "📒", "business", "real", "trade-or-assoc", "Reconciles invoices, runs smooth payroll, and keeps local bakeries and studios financially organized.", "Neat stack of stamped receipt folders", "Sunny corner desk with dual spreadsheets"],
  ["management-consultant", "Strategy Consultant", "💼", "business", "real", "masters-or-phd", "Diagnoses tough operational puzzles for companies and delivers clear turnaround roadmaps.", "Sleek carry-on roller and slide clicker", "Client boardrooms across different cities each week"],
  ["archivist", "Historical Archivist", "📜", "business", "real", "masters-or-phd", "Preserves century-old letters, blueprints, and newspapers and digitizes them for public researchers.", "Acid-free archival folders and soft-lead pencil", "Cool vault smelling faintly of cedar and parchment"],
  ["notary-signing-agent", "Mobile Notary Agent", "✒️", "business", "real", "none-or-hs", "Meets homebuyers and families at kitchen tables to verify identities and witness key legal signings.", "Embossed brass seal and locked leather journal", "Neighborhood coffee shops and sunlit dining rooms"],

  // ===================== TRADES, OUTDOORS & AVIATION (24) =====================
  ["commercial-pilot", "Commercial Airline Pilot", "✈️", "trades", "real", "trade-or-assoc", "Checks flight plans, navigates shifting weather systems, and flies passengers smoothly between continents.", "Aviator headset and crisp leather flight logbook", "High-altitude cockpit above sunrise cloud decks"],
  ["master-electrician", "Master Electrician", "⚡", "trades", "real", "trade-or-assoc", "Wires solar panels, smart breaker boxes, and commercial lighting safely to strict building codes.", "Insulated voltage tester and heavy canvas tool belt", "Freshly framed homes and sunlit rooftop arrays"],
  ["park-ranger", "National Park Ranger", "🌲", "trades", "real", "bachelors", "Leads trailhead talks, maintains backcountry paths, and helps hikers explore wildlife areas safely.", "Wide-brimmed felt hat and topo trail map", "Timber visitor lodge beneath towering pines"],
  ["cabinetmaker", "Fine Furniture Maker", "🪵", "trades", "real", "trade-or-assoc", "Hand-cuts dovetail joints and turns raw walnut slabs into heirloom dining tables and bookshelves.", "Razor-sharp Japanese pull saw and brass marking gauge", "Sawdust-scented woodshop with hand planes on the wall"],
  ["air-traffic-controller", "Air Traffic Controller", "🗼", "trades", "real", "trade-or-assoc", "Directs takeoffs, landings, and safe airspace spacing with calm precision through busy skies.", "Noise-canceling mono headset and flight strip holder", "360-degree glass control tower overlooking runways"],
  ["arborist", "Certified Arborist", "🌳", "trades", "real", "trade-or-assoc", "Climbs mature city trees to prune storm-damaged limbs and diagnose tree health without harming the canopy.", "Braided climbing rope and lightweight saddle harness", "Sun-dappled park canopies high above the sidewalk"],
  ["solar-installer", "Solar Panel Installer", "☀️", "trades", "real", "none-or-hs", "Mounts photovoltaic arrays on rooftops, routes clean conduit, and brings homes onto renewable power.", "Impact driver and polarized safety sunglasses", "Crisp blue-sky rooftops with wide neighborhood views"],
  ["ship-captain", "Harbor Ferry Captain", "⛴️", "trades", "real", "trade-or-assoc", "Reads shifting tides, foghorns, and radar to guide commuters and sightseers safely across busy bays.", "Brass binoculars and tide-table booklet", "Elevated pilothouse smelling of salt air and coffee"],
  ["automotive-ev-tech", "EV Diagnostics Technician", "🔋", "trades", "real", "trade-or-assoc", "Diagnoses high-voltage battery packs, regenerative brakes, and motor sensors on electric vehicles.", "High-voltage insulated gloves and OBD tablet", "Spotless modern service bay humming quietly"],
  ["landscape-architect", "Landscape Designer", "🌻", "trades", "real", "bachelors", "Transforms empty lots into native pollinator gardens, shaded patios, and rain-smart parks.", "Waterproof plant-palette book and soil trowel", "Outdoor nursery beds and sketching tables"],
  ["watchmaker", "Mechanical Watchmaker", "⌚", "trades", "real", "trade-or-assoc", "Disassembles, cleans, oils, and regulates hundreds of microscopic gears inside heirloom timepieces.", "4x jeweler's loupe and non-magnetic brass tweezers", "Dust-free bench under a bright daylight lamp"],
  ["firefighter", "Municipal Firefighter", "🚒", "trades", "real", "trade-or-assoc", "Responds to structure fires, rescues stranded hikers, and teaches neighborhood fire-safety drills.", "Scuffed helmet shield and turnout gear ready by the rig", "Gleaming firehouse kitchen and apparatus bay"],
  ["bicycle-mechanic", "Master Bike Mechanic", "🚲", "trades", "real", "none-or-hs", "Trues wobbly wheels, tunes crisp gear shifts, and builds custom commuter and gravel bikes.", "Spoke tension meter and grease-free apron", "Friendly neighborhood bike shop with hanging frames"],
  ["welder-fabricator", "Architectural Welder", "🔥", "trades", "real", "trade-or-assoc", "Fabricates sleek steel staircases, custom railings, and public metal sculptures from blueprints.", "Auto-darkening helmet covered in geometric decals", "High-bay metal shop lit with bright sparks"],
  ["hvac-technician", "HVAC Climate Technician", "❄️", "trades", "real", "trade-or-assoc", "Installs efficient heat pumps and rescues sweltering homes and bakeries on the hottest summer afternoons.", "Digital manifold gauge and infrared thermometer", "Mechanical rooms and breezy rooftop units"],
  ["drone-surveyor", "Commercial Drone Pilot", "🛸", "trades", "real", "trade-or-assoc", "Flies precision aerial passes to map construction sites, inspect bridges, and photograph coastlines.", "Hard-shell flight case with six charged battery packs", "Open hilltop launchpad at golden hour"],
  ["organic-farmer", "Specialty Market Farmer", "🥕", "trades", "real", "none-or-hs", "Grows heirloom tomatoes, cut herbs, and orchard fruit for local restaurants and Saturday farm stands.", "Mud-dusted harvest knife and sun-bleached cap", "Dewy rows of raised beds at sunrise"],
  ["plumber-master", "Master Plumber", "🔧", "trades", "real", "trade-or-assoc", "Solves hidden pipe leaks, installs tankless heaters, and keeps residential water systems spotless.", "Inspection snake camera and copper tubing cutter", "Well-organized service truck and remodel sites"],
  ["train-conductor", "Scenic Rail Conductor", "🚂", "trades", "real", "none-or-hs", "Coordinates departures, punches tickets, and narrates canyon landmarks for cross-country passengers.", "Pocket brass ticket punch and synchronized watch", "Rhythmic observation car gliding past mountain rivers"],
  ["piano-tuner", "Concert Piano Technician", "🎹", "trades", "real", "trade-or-assoc", "Adjusts 230 steel strings and delicate felt hammers so grand pianos sing before every recital.", "Rosewood tuning hammer and felt temperament strip", "Empty concert hall bathed in warm stage lights"],
  ["surf-lifeguard", "Ocean Lifeguard", "🛟", "trades", "real", "none-or-hs", "Reads rip currents, alerts swimmers to shifting surf, and runs swift shoreline rescues.", "Bright rescue buoy and polarized shades", "Elevated wooden tower overlooking rolling waves"],
  ["luthier", "Guitar & Violin Luthier", "🎻", "trades", "real", "trade-or-assoc", "Carves spruce soundboards and resets necks so stringed instruments resonate with warm overtones.", "Miniature brass thumb plane and hide-glue pot", "Quiet workshop scented with cedar and rosin"],
  ["geothermal-engineer", "Renewable Energy Engineer", "🌬️", "trades", "real", "bachelors", "Designs wind-farm layouts and geothermal loops that feed clean megawatts into regional power grids.", "Hard hat and tablet loaded with wind-rose charts", "Windy highland ridge beside spinning white turbines"],
  ["postal-carrier", "Neighborhood Mail Carrier", "📬", "trades", "real", "none-or-hs", "Knows every porch dog by name while delivering letters, parcels, and holiday cards rain or shine.", "Weatherproof satchel and friendly pocket dog biscuits", "Tree-lined neighborhood blocks in crisp morning air"],

  // ===================== FOOD, TRAVEL & HOSPITALITY (24) =====================
  ["pastry-chef", "Artisan Pastry Chef", "🥐", "hospitality", "real", "trade-or-assoc", "Laminates buttery croissant dough before dawn and tempers glossy chocolate tarts for morning crowds.", "Offset icing spatula and flour-dusted apron", "Warm bakery kitchen smelling of cardamom and caramel"],
  ["coffee-roaster", "Specialty Coffee Roaster", "☕", "hospitality", "real", "none-or-hs", "Profiles green beans in cast-iron drums and runs tasting flights to dial in berry and cocoa notes.", "Silver cupping spoon and roast-curve logbook", "Industrial brick roastery rich with toasted aroma"],
  ["hotel-concierge", "Boutique Hotel Concierge", "🛎️", "hospitality", "real", "none-or-hs", "Secures last-minute theater seats, hidden neighborhood dinner tables, and seamless travel rescues.", "Embossed pocket directory of local secret spots", "Marble lobby desk buzzing with arriving travelers"],
  ["tour-guide", "Historic Walking Tour Guide", "🗺️", "hospitality", "real", "none-or-hs", "Brings centuries-old alleys, architecture, and quirky local legends alive for curious visitors.", "Compact lapel mic and laminated archival city photos", "Cobblestone plazas and sunlit riverside overlooks"],
  ["executive-chef", "Farm-to-Table Head Chef", "👨‍🍳", "hospitality", "real", "trade-or-assoc", "Designs seasonal tasting menus around morning market harvests and leads the dinner line with calm focus.", "Hand-forged chef's knife in a canvas roll", "Open hearth kitchen glowing during Friday dinner service"],
  ["chocolatier", "Bean-to-Bar Chocolatier", "🍫", "hospitality", "real", "trade-or-assoc", "Roasts single-origin cacao nibs, stone-grinds velvety batches, and paints jewel-like bonbons by hand.", "Infrared tempering thermometer and polycarbonate molds", "Cool marble confection studio"],
  ["travel-advisor", "Adventure Travel Planner", "🧳", "hospitality", "real", "bachelors", "Builds bespoke rail, national park, and culinary itineraries so travelers skip logistics stress.", "Color-coded global rail atlas", "Sunlit studio decorated with vintage travel posters"],
  ["sourdough-baker", "Sourdough Micro-Baker", "🍞", "hospitality", "real", "none-or-hs", "Nurtures a decade-old starter, scores crackling crust patterns, and sells out warm loaves by noon.", "Curved razor lame and linen proofing baskets", "Steamy brick-oven bakery at 5 a.m."],
  ["flight-attendant", "International Flight Attendant", "🛫", "hospitality", "real", "none-or-hs", "Coordinates cabin safety, calms nervous flyers, and wakes up in a different time zone every few days.", "Compact crew tote and multi-city watch", "Cabin aisles gliding from Tokyo to Lisbon"],
  ["tea-sommelier", "Tea Blender & Curator", "🍵", "hospitality", "real", "none-or-hs", "Sources mountain oolongs and herbal botanicals, blending signature loose-leaf infusions for teahouses.", "Porcelain gaiwan tasting set and brass gram scale", "Serene tasting bar lined with matte-black tea tins"],
  ["gelato-maker", "Artisan Gelato Maker", "🍨", "hospitality", "real", "none-or-hs", "Balances roasted pistachios, ripe figs, and fresh cream into dense, silky small-batch scoops.", "Wide steel gelato spade and flavor-test notebook", "Bright corner gelateria with chilled steel pozzetti"],
  ["ski-instructor", "Alpine Ski Instructor", "⛷️", "hospitality", "real", "trade-or-assoc", "Turns wobbly first-timers into confident parallel carvers on crisp morning powder runs.", "Neon ski jacket and pocket trail-map whistle", "Snowy mountain lodge deck overlooking sunlit peaks"],
  ["food-stylist", "Commercial Food Stylist", "🍓", "hospitality", "real", "trade-or-assoc", "Plates hero dishes for cookbooks and commercials so every drizzle and herb leaf looks camera-ready.", "Long culinary tweezers and misting bottle", "Photo studio with a full prep kitchen beside the strobes"],
  ["cheese-monger", "Artisan Cheesemonger", "🧀", "hospitality", "real", "none-or-hs", "Ages wheels in humidity-controlled caves and pairs nutty alpine wedges with honey and crisp apples.", "Double-handled cheese wire and tasting knife", "Bustling market counter fragrant with cave-aged rinds"],
  ["cruise-director", "Expedition Cruise Director", "🚢", "hospitality", "real", "bachelors", "Schedules glacier lectures, zodiac landings, and deck entertainment for voyages from Alaska to fjords.", "Laminated daily ship bulletin and handheld mic", "Panoramic observation lounge cruising past icebergs"],
  ["innkeeper", "Coastal Bed & Breakfast Host", "🏡", "hospitality", "real", "none-or-hs", "Bakes morning scones, curates local trail guides, and welcomes travelers into a restored historic inn.", "Brass ring of numbered room keys", "Wraparound porch overlooking a misty harbor"],
  ["barista-trainer", "Head Barista & Trainer", "🥛", "hospitality", "real", "none-or-hs", "Dials in espresso extractions, teaches silky latte art, and mentors cafe teams during morning rushes.", "Calibrated steel tamper and gooseneck pouring pitcher", "Sunny neighborhood cafe filled with vinyl music"],
  ["food-truck-owner", "Gourmet Food Truck Chef", "🌮", "hospitality", "real", "none-or-hs", "Preps bold street-food specials from a compact rolling kitchen and serves bustling lunchtime crowds.", "Chalkboard daily-specials menu and sharp tongs", "Colorful truck window parked at a sunny plaza"],
  ["wedding-coordinator", "Day-of Wedding Coordinator", "💍", "hospitality", "real", "none-or-hs", "Keeps bouquets, photographers, and ceremony cues flowing smoothly so couples stay fully in the moment.", "Emergency kit with safety pins, steamer, and mints", "Garden pavilion strung with warm fairy lights"],
  ["camp-director", "Summer Camp Director", "⛺", "hospitality", "real", "bachelors", "Plans canoe races, campfire talent shows, and counselor training for unforgettable lakeside summers.", "Woven paracord whistle and cabin schedule clipboard", "Pine-shaded dock on a glassy mountain lake"],
  ["spice-merchant", "Global Spice Blender", "🌶️", "hospitality", "real", "none-or-hs", "Grinds whole toasted seeds and dried citrus peels into bright curry, za'atar, and chili blends.", "Heavy granite mortar and handwritten ratio cards", "Warm market shop lined with glowing glass spice jars"],
  ["restaurant-gm", "Hospitality General Manager", "🍽️", "hospitality", "real", "bachelors", "Trains dining-room staff, balances food costs, and greets regulars by name through lively dinner rushes.", "Pocket leather server folio and nightly reservation tablet", "Warm-lit neighborhood bistro"],
  ["culinary-teacher", "Cooking Class Instructor", "🍳", "hospitality", "real", "trade-or-assoc", "Teaches home cooks how to roll handmade pasta, sharpen knives, and build weeknight sauces from scratch.", "Wooden tasting spoon and laminated recipe cards", "Bright teaching kitchen with eight prep stations"],
  ["national-park-lodge-mgr", "Eco-Lodge Operations Lead", "🏕️", "hospitality", "real", "bachelors", "Runs off-grid solar cabins, low-waste dining, and guided stargazing stays near wilderness preserves.", "Trail radio and sustainability audit checklist", "Cedar-beam lodge glowing softly under desert stars"],

  // ===================== UNUSUAL REAL-WORLD JOBS (24) =====================
  ["foley-artist", "Movie Foley Artist", "🥥", "quirky", "quirky", "trade-or-assoc", "Performs live footsteps on gravel, snapping celery, and fluttering leather gloves in sync with movie scenes.", "Two coconut halves and a tray of wet cornstarch", "Soundstage floor divided into snow, tile, and forest pits"],
  ["golf-ball-diver", "Golf Ball Recovery Diver", "🤿", "quirky", "quirky", "trade-or-assoc", "Scuba dives into resort water hazards to retrieve, clean, and resell thousands of sunken golf balls.", "Mesh collection bag and low-visibility dive light", "Misty dawn fairway beside a glassy course pond"],
  ["crossword-constructor", "Crossword Puzzle Constructor", "⬛", "quirky", "quirky", "bachelors", "Designs clever interlocking word grids and witty wordplay clues for national newspapers and puzzle apps.", "Custom word-score list and well-worn thesaurus", "Quiet study surrounded by coffee cups and grid drafts"],
  ["pet-food-taster", "Pet Nutrition Sensory Evaluator", "🥣", "quirky", "quirky", "bachelors", "Evaluates aroma, texture, and flavor balance of newly formulated pet foods to ensure strict quality.", "Sensory scoring clipboard and crisp palate crackers", "Bright food-science tasting booth"],
  ["iceberg-tracker", "Iceberg Drift Tracker", "🧊", "quirky", "quirky", "bachelors", "Monitors satellite radar and aerial reconnaissance to chart drifting Atlantic icebergs for ship safety.", "Annotated North Atlantic shipping-lane chart", "Maritime weather center humming with satellite feeds"],
  ["theme-park-imagineer", "Theme Park Ride Designer", "🎢", "quirky", "quirky", "bachelors", "Combines physics, storytelling, and animatronics to invent immersive dark rides and coaster drops.", "3D-printed ride vehicle model and stopwatch", "Secretive prototype hangar with miniature track loops"],
  ["volcano-seismologist", "Volcano Seismologist", "🌋", "quirky", "quirky", "masters-or-phd", "Installs seismic sensors along volcanic ridges to decode underground magma tremors and warn towns early.", "Heat-resistant boots and rugged field seismograph", "Helicopter pad outside a mountain observatory"],
  ["lego-master-builder", "Master Brick Sculptor", "🧱", "quirky", "quirky", "none-or-hs", "Engineers towering museum sculptures and life-size animals out of hundreds of thousands of interlocking bricks.", "Brick separator tool worn smooth at the tip", "Colorful warehouse lined with floor-to-ceiling part bins"],
  ["perfumer-nose", "Fragrance Perfumer (Nose)", "🌸", "quirky", "quirky", "masters-or-phd", "Blends rare botanical oils and crisp aroma molecules to compose signature scents for candles and soaps.", "Fan of labeled paper blotter strips", "Minimalist white scent organ holding 600 amber bottles"],
  ["color-namer", "Paint Color Forecaster", "🎨", "quirky", "quirky", "bachelors", "Spots global design shifts years ahead and invents evocative names for next season's paint palettes.", "Pocket spectrophotometer and fabric-swatch ring", "North-facing studio wall covered in 400 subtle whites"],
  ["penguin-research-counter", "Antarctic Wildlife Surveyor", "🐧", "quirky", "quirky", "bachelors", "Counts seabird colonies and logs sea-ice shifts during polar research seasons using field scopes and drones.", "Insulated parka with a mechanical clicker counter", "Windswept research camp beside turquoise pack ice"],
  ["board-game-sommelier", "Board Game Café Curator", "♟️", "quirky", "quirky", "none-or-hs", "Matches every table's group size and mood to the ideal tabletop game and teaches rules in three minutes flat.", "Pocket bag of spare dice and rulebook cheat cards", "Warm café with 900 stacked game boxes"],
  ["ice-cream-flavor-guru", "Ice Cream Flavor Developer", "🍦", "quirky", "quirky", "bachelors", "Tests wild combinations like roasted honey fig or toasted sesame brittle in pilot churners for national launches.", "Gold-plated tasting spoon that imparts zero metallic taste", "R&D creamery kitchen with miniature batch freezers"],
  ["professional-bird-scarer", "Airport Wildlife Biologist", "🦅", "quirky", "quirky", "bachelors", "Uses habitat planning, acoustic cues, and trained falcons to keep migratory birds safely clear of runways.", "Spotting scope and airport perimeter radio", "Grassland edge beside active international runways"],
  ["balloon-sculptor-parade", "Parade Balloon Engineer", "🎈", "quirky", "quirky", "bachelors", "Calculates helium lift, seam stress, and tether balance for five-story holiday parade balloons.", "Scale wind-tunnel model and fabric swatch book", "Cavernous hangar where giant characters take shape"],
  ["train-pusher-planner", "Subway Flow Simulation Planner", "🚇", "quirky", "quirky", "masters-or-phd", "Models crowd bottlenecks and door dwell times so rush-hour platforms move smoothly and safely.", "Digital stopwatch and station-exit heatmaps", "Transit operations lab overlooking live rail screens"],
  ["storm-chaser-documenter", "Severe Weather Field Researcher", "🌪️", "quirky", "quirky", "bachelors", "Deploys mobile Doppler trucks and barometric pods across the Plains to improve tornado warning lead times.", "Roof-mounted anemometer and lightning-alert tablet", "Reinforced research SUV parked along open prairie roads"],
  ["aquarium-scuba-cleaner", "Giant Tank Scuba Maintainer", "🦈", "quirky", "quirky", "trade-or-assoc", "Scrubs panoramic acrylic windows from inside massive reef exhibits while waving to amazed kids outside.", "Soft algae pad and underwater communication mask", "Sunbeam-filled 500,000-gallon coral reef habitat"],
  ["ethical-escape-designer", "Escape Room Puzzle Designer", "🗝️", "quirky", "quirky", "none-or-hs", "Builds hidden magnetic latches, UV riddles, and dramatic secret doors that delight teams on a 60-minute clock.", "Pocket magnet and Arduino trigger board", "Tinkering workshop stuffed with antique trunks and locks"],
  ["odor-evaluator", "Consumer Fragrance & Odor Judge", "👃", "quirky", "quirky", "none-or-hs", "Uses a trained sense of smell to verify that laundry detergents, mints, and air filters perform cleanly.", "Unscented lab coat and blind-coded glass jars", "Ultra-filtered air-controlled sensory lab"],
  ["miniature-model-maker", "Architectural Miniature Maker", "🏘️", "quirky", "quirky", "trade-or-assoc", "Crafts hyper-detailed tiny trees, lit windows, and tiny streetlamps for film miniatures and museum dioramas.", "Precision scalpel and jar of static grass flock", "Magnifier-lit studio filled with tiny worlds"],
  ["water-slide-tester", "Waterpark Attraction Tester", "🌊", "quirky", "quirky", "none-or-hs", "Measures splash speed, curve smoothness, and water flow on newly built resort slides before opening day.", "Waterproof action camera and digital speed tracker", "Sunlit tropical waterpark before the gates open"],
  ["historic-reenactor-craft", "Living History Blacksmith", "⚒️", "quirky", "quirky", "none-or-hs", "Forges colonial hinges and hand-cut nails over glowing coal while sharing 18th-century craft stories.", "Hand-forged tongs and leather smithing apron", "Open-timber heritage forge overlooking a village green"],
  ["satellite-debris-analyst", "Orbital Traffic Analyst", "🛰️", "quirky", "quirky", "masters-or-phd", "Tracks thousands of satellites and stray bolts in low-Earth orbit to coordinate safe collision-avoidance burns.", "3D orbital conjunction globe on an ultrawide display", "Quiet mission-control room running 24/7"],

  // ===================== FANTASY & SCI-FI JOBS (24) =====================
  ["dragon-cartographer", "Dragon Migration Cartographer", "🐉", "fantasy", "fantasy", "masters-or-phd", "Charts seasonal sky-routes and roosting cliffs so alpine trade caravans travel safely beneath winged herds.", "Fireproof vellum atlas and brass compass", "High cliffside watchtower ringed with wind chimes"],
  ["starship-salvage-diver", "Zero-G Starship Salvage Diver", "🚀", "fantasy", "fantasy", "trade-or-assoc", "Recovers intact navigation cores and rare alloys from retired orbital freighters floating in graveyard rings.", "Magnetic tether grapple and plasma cutter", "Pressurized salvage skiff hovering near sunlit asteroids"],
  ["potion-qa-inspector", "Guild Potion Quality Inspector", "⚗️", "fantasy", "fantasy", "bachelors", "Tests invisibility tonics and healing elixirs for shelf stability, honest labeling, and zero accidental frog side effects.", "Crystal refractometer and official wax guild stamp", "Bright apothecary standards bureau"],
  ["time-loop-auditor", "Chronicle & Time-Loop Auditor", "⏳", "fantasy", "fantasy", "masters-or-phd", "Investigates villages stuck repeating Tuesday morning and gently repairs minor calendar paradoxes.", "Pocket watch with a fourth hand that ticks sideways", "Quiet brass-and-oak temporal records archive"],
  ["arcane-librarian", "Restricted-Wing Arcane Librarian", "🔮", "fantasy", "fantasy", "masters-or-phd", "Catalogs whispering spellbooks, calms levitating scrolls, and enforces strict two-week return deadlines.", "Silver silencing bell and padded shelving gloves", "Spiral library tower lit by floating amber lanterns"],
  ["skyship-navigator", "Cloud-Sea Skyship Navigator", "⛵", "fantasy", "fantasy", "trade-or-assoc", "Reads upper-atmosphere jetstreams and floating-island beacons to steer dirigible ferries on schedule.", "Brass astrolabe and wind-current ledger", "Open-air mahogany bridge above sunlit cumulus clouds"],
  ["memory-archivist", "Bottled Memory Archivist", "🫙", "fantasy", "fantasy", "bachelors", "Labels, restores, and safeguards family heirloom memories stored in luminous crystal phials.", "Velvet-lined tray and tuning fork for playback", "Hushed gallery shimmering with soft blue glass jars"],
  ["runic-blacksmith", "Runic Clockwork Artificer", "⚙️", "fantasy", "fantasy", "trade-or-assoc", "Etches self-winding preservation runes into brass lanterns, weather vanes, and mechanical songbirds.", "Jeweler's graver and vial of luminescent ink", "Warm workshop clicking with hundreds of tiny gears"],
  ["asteroid-botanist", "Orbital Hydroponics Botanist", "🌱", "fantasy", "fantasy", "masters-or-phd", "Breeds crisp dwarf citrus and leafy greens inside rotating glass habitats miles above Mars.", "Micro-gravity misting wand and nutrient chart", "Rotating greenhouse ring overlooking a starry horizon"],
  ["dream-architect", "Lucid Dreamscape Architect", "🌙", "fantasy", "fantasy", "masters-or-phd", "Crafts calm, restorative sleep landscapes for stressed travelers and interstellar colonists in cryo-transit.", "Sketchbook of impossible Escher staircases", "Soft-lit sensory studio with floating holographic models"],
  ["mythic-vet", "Mythical Creature Veterinarian", "🦄", "fantasy", "fantasy", "masters-or-phd", "Trims overgrown griffin talons, soothes fire-sneezy hatchlings, and checks unicorn horn mineral balance.", "Asbestos-lined exam gloves and calming lavender spray", "Timber sanctuary barn with extra-tall sky doors"],
  ["portal-customs-clerk", "Interrealm Portal Customs Clerk", "🌀", "fantasy", "fantasy", "none-or-hs", "Stamps dimensional passports and makes sure travelers declare enchanted cheeses and singing pebbles.", "Heavy runic passport stamper and bell", "Busy stone archway humming with violet light"],
  ["weather-weaver", "Harbor Weather Weaver", "⛈️", "fantasy", "fantasy", "bachelors", "Negotiates gentle morning breezes for fishing fleets and redirects hailstorms safely out to sea.", "Carved driftwood wind-wand and barometer", "Stone lighthouse balcony wrapped in sea mist"],
  ["golem-mechanic", "Municipal Golem Technician", "🗿", "fantasy", "fantasy", "trade-or-assoc", "Replaces cracked clay joints and updates polite sidewalk-yielding runes on city delivery golems.", "Chisel set and fresh parchment command scrolls", "Cobblestone repair bay behind city hall"],
  ["exoplanet-scout", "Exoplanet Habitat Surveyor", "🪐", "fantasy", "fantasy", "masters-or-phd", "Tests breathable atmospheres, soil minerals, and tidal cycles on newly discovered ocean moons.", "Foldable atmospheric probe and sample satchel", "Compact rover parked under twin pastel moons"],
  ["tavern-bard-agent", "Guild Ballad & Bard Manager", "🪕", "fantasy", "fantasy", "none-or-hs", "Books traveling lute players across festival towns and makes sure heroic ballads stick to accurate facts.", "Wax-sealed tour schedule and spare lute strings", "Cozy hearthside booth in a bustling crossroads inn"],
  ["alchemical-baker", "Enchanted Hearth Baker", "🥧", "fantasy", "fantasy", "none-or-hs", "Bakes starlight cinnamon rolls that stay oven-warm for six hours and gently lift rainy-day spirits.", "Copper whisk etched with warmth sigils", "Glowing cobblestone corner bakery"],
  ["hologram-restorer", "Holodeck Story Restorer", "📽️", "fantasy", "fantasy", "bachelors", "Repairs glitching historical simulations so museum visitors can stroll cleanly through ancient plazas.", "Optical calibration prism and light stylus", "White grid chamber flickering into sunlit marble streets"],
  ["cloud-shepherd", "Highland Cloud Shepherd", "🐑", "fantasy", "fantasy", "none-or-hs", "Guides rain-heavy cumulus flocks across dry mountain terraces using tuned silver whistles.", "Crooked wind-staff and woven wool cloak", "Sunlit alpine ridge above drifting mist"],
  ["quantum-courier", "Subspace Express Courier", "⚡", "fantasy", "fantasy", "none-or-hs", "Delivers urgent blueprints and birthday cakes between orbital stations before the frosting softens.", "Phase-locked satchel and glowing route visor", "Sleek transit hub pulsing with departure chimes"],
  ["familiar-matchmaker", "Wizard Familiar Matchmaker", "🐈‍⬛", "fantasy", "fantasy", "bachelors", "Pairs apprentice mages with temperament-matched owls, foxes, or clockwork ravens for lifelong partnership.", "Compatibility tea leaves and pocket feather duster", "Sunlit conservatory alive with curious perched critters"],
  ["bioluminescent-gardener", "Undersea Dome Gardener", "🪸", "fantasy", "fantasy", "trade-or-assoc", "Cultivates glowing kelp lanterns and breathable coral orchards inside deep-ocean glass cities.", "Titanium pruning shears and waterproof light meter", "Emerald glass dome lit by swaying neon fronds"],
  ["relic-appraiser", "Enchanted Relic Appraiser", "💎", "fantasy", "fantasy", "bachelors", "Distinguishes genuine ancient star-metal compasses from clever market replicas before museum auctions.", "Aura-detecting monocle and velvet weighing pad", "Quiet velvet-draped appraisal parlor"],
  ["stardust-glassblower", "Nebula Glassblower", "🌌", "fantasy", "fantasy", "trade-or-assoc", "Captures safe luminescent nebula dust inside hand-blown observatory lenses and palace chandeliers.", "Long iron blowpipe and tinted forge goggles", "Radiant glassworks humming with violet kiln light"],
];

export const RANDOM_JOBS: readonly JobEntry[] = RAW_JOBS.map(
  ([
    id,
    title,
    emoji,
    industry,
    mode,
    education,
    summary,
    signatureProp,
    workplaceVibe,
  ]) => {
    const pay = mode === "real" ? (BLS_JOB_PAY[id] ?? null) : null;
    return {
      id,
      title,
      emoji,
      industry,
      mode,
      salaryTier: pay ? classifySalaryTier(pay.median) : null,
      pay,
      education,
      summary,
      signatureProp,
      workplaceVibe,
    };
  },
);

// Fast lookup maps
const INDUSTRY_MAP = new Map(JOB_INDUSTRIES.map((i) => [i.id, i]));
const EDUCATION_MAP = new Map(EDUCATION_LEVELS.map((e) => [e.id, e]));
const SALARY_TIER_MAP = new Map(SALARY_TIERS.map((s) => [s.id, s]));

export function getIndustryMeta(id: JobIndustryId) {
  return INDUSTRY_MAP.get(id) ?? JOB_INDUSTRIES[0];
}

export function getEducationMeta(id: EducationLevelId) {
  return EDUCATION_MAP.get(id) ?? EDUCATION_LEVELS[0];
}

export function getSalaryTierMeta(id: SalaryTierId) {
  return SALARY_TIER_MAP.get(id) ?? SALARY_TIERS[1];
}

export function formatUsd(amount: number): string {
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

/** "$135,980 / yr median" for jobs with BLS data, otherwise an honest "no pay data" label. */
export function formatJobPay(job: Pick<JobEntry, "pay" | "mode">): string {
  if (job.pay) return `${formatUsd(job.pay.median)} / yr median`;
  if (job.mode === "fantasy") return "Fictional job · no pay data";
  if (job.mode === "quirky") return "Unusual job · no official pay data";
  return "No official pay data";
}

export function formatJobPayCompact(job: Pick<JobEntry, "pay">): string {
  return job.pay ? `$${Math.round(job.pay.median / 1000)}K median` : "No pay data";
}

/** Source line shown wherever pay figures appear. */
export const JOB_PAY_SOURCE_NOTE = `Pay = US national annual median wage from the ${BLS_PAY_SOURCE.name} (${BLS_PAY_SOURCE.shortName}), ${BLS_PAY_SOURCE.period}. Unusual and fantasy jobs show no pay.`;

/** Deterministic PRNG (Mulberry32) so SSR initial state & unit tests are 100% reproducible. */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function filterJobs(filters: JobFilters): JobEntry[] {
  const q = (filters.search ?? "").trim().toLowerCase();
  return RANDOM_JOBS.filter((job) => {
    if (filters.mode !== "all" && job.mode !== filters.mode) return false;
    if (filters.industry !== "all" && job.industry !== filters.industry) return false;
    if (filters.salaryTier !== "all" && job.salaryTier !== filters.salaryTier) return false;
    if (filters.education !== "all" && job.education !== filters.education) return false;
    if (q) {
      const hay = `${job.title} ${job.summary} ${job.industry} ${job.signatureProp}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function clampBatchCount(count: number): number {
  if (!Number.isFinite(count)) return 5;
  return Math.max(1, Math.min(20, Math.round(count)));
}

export function rollJobs(
  filters: JobFilters,
  count: number,
  options: { excludeIds?: readonly string[]; seed?: number } = {},
): { jobs: JobEntry[]; poolSize: number; cycledPool: boolean } {
  const targetCount = clampBatchCount(count);
  const matching = filterJobs(filters);
  if (matching.length === 0) {
    return { jobs: [], poolSize: 0, cycledPool: false };
  }

  const rng = options.seed !== undefined ? createSeededRng(options.seed) : Math.random;
  const excludeSet = new Set(options.excludeIds ?? []);
  const fresh = matching.filter((j) => !excludeSet.has(j.id));
  const recycled = matching.filter((j) => excludeSet.has(j.id));

  const shuffle = <T,>(arr: T[]): T[] => {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  const shuffledFresh = shuffle(fresh);
  let cycledPool = false;
  let picked = shuffledFresh.slice(0, targetCount);

  if (picked.length < targetCount && recycled.length > 0) {
    cycledPool = true;
    const needed = targetCount - picked.length;
    picked = picked.concat(shuffle(recycled).slice(0, needed));
  }

  return { jobs: picked, poolSize: matching.length, cycledPool };
}

// ===================== CHARACTER MODE (WRITING DOSSIER) =====================

const EXPERIENCE_LEVELS: Record<CharacterToneId, readonly string[]> = {
  realistic: [
    "Brand-new hire still memorizing everyone's names (Month 2)",
    "Capable mid-career specialist everyone secretly relies on (Year 5)",
    "Seasoned veteran two winters away from retiring—or pivoting (Year 14)",
    "Former prodigy returning to the craft after a three-year hiatus",
  ],
  cozy: [
    "Enthusiastic apprentice with a notebook full of doodles (Year 1)",
    "Beloved neighborhood fixture who knows every regular's story (Year 7)",
    "Third-generation craftsperson keeping a quirky family tradition alive",
    "Self-taught perfectionist who stumbled into the role by happy accident",
  ],
  fantasy: [
    "Freshly sworn guild initiate carrying a slightly too-big badge",
    "Licensed Journeyman with three regional commendations",
    "Unorthodox Master whose methods baffle the high council",
    "Reluctant contractor hired for one impossible seasonal assignment",
  ],
  drama: [
    "Fast-rising prodigy promoted over a resentful mentor",
    "Quiet troubleshooter brought in whenever an assignment goes sideways",
    "Burned-out veteran holding the entire department together solo",
    "Whistleblower-in-waiting who just spotted an anomaly nobody else saw",
  ],
};

const WORK_QUIRKS: Record<CharacterToneId, readonly string[]> = {
  realistic: [
    "Never starts a shift without reorganizing their workspace to the millimeter",
    "Keeps a secret tally of the funniest customer or coworker quotes each week",
    "Hums 1990s movie themes whenever solving a tricky deadline problem",
    "Color-codes every calendar block down to lunch breaks and coffee runs",
    "Always carries a spare snack for whoever looks most stressed on shift",
  ],
  cozy: [
    "Names every tool, plant, or regular stray animal near the front door",
    "Leaves cheerful one-line doodles on the back of receipts and notes",
    "Insists every problem looks smaller after a fresh pot of peppermint tea",
    "Collects mismatched mugs from every small town they have ever visited",
    "Remembers everyone's birthday but routinely forgets where their keys are",
  ],
  fantasy: [
    "Mutters politely to enchanted equipment so it stays cooperative",
    "Keeps a pocket compass that points toward the nearest warm bakery",
    "Records every strange omen in shorthand along the margins of work logs",
    "Refuses to step onto a new job site without knocking three times on brass",
    "Trades small favors with local crows and stray alley spirits",
  ],
  drama: [
    "Always sits facing the exit and reads body language before anyone speaks",
    "Keeps a locked desk drawer containing one unanswered letter from five years ago",
    "Taps a steady two-beat rhythm whenever someone is hiding the truth",
    "Writes down every promise word-for-word and never forgets a missed deadline",
    "Works the quietest late-night hours specifically to avoid office politics",
  ],
};

const HIDDEN_CONFLICTS: Record<CharacterToneId, readonly string[]> = {
  realistic: [
    "Just got offered a dream promotion across the country—right after promising to stay local",
    "Discovered a glaring mistake in a celebrated project and has 48 hours to fix it quietly",
    "Secretly writing a memoir about the wild behind-the-scenes stories of this exact industry",
    "Trying to save enough to launch an independent studio without tipping off their current boss",
    "Forced to co-lead a flagship project with the one rival they swore never to work with again",
  ],
  cozy: [
    "The historic building housing their workspace is up for sale unless they win the town festival",
    "A mysterious anonymous regular keeps leaving riddle notes—and generous tips—every Friday",
    "Accidentally volunteered to mentor a chaotic rookie right before the busiest holiday week",
    "Trying to recreate a legendary lost recipe or technique before the town's centennial",
    "Harboring a gentle crush on the rival shopkeeper across the street",
  ],
  fantasy: [
    "A harmless-looking delivery item just whispered their childhood nickname in a crowded hall",
    "Their guild license expires at the next solstice unless they complete one unorthodox contract",
    "Accidentally bound a mischievous minor spirit to their favorite work tool",
    "Uncovered an old map hidden inside the guild ledger that contradicts official royal history",
    "Assigned to inspect a celebrated noble's workshop—and immediately spotted a forbidden shortcut",
  ],
  drama: [
    "A routine Tuesday audit revealed a missing signature that traces straight to someone they trust",
    "Has 24 hours to deliver an impossible result before an external review shuts the whole program down",
    "The newcomer joining the team is the exact person who cost them their last big break",
    "Holding proof that could save a stranger's reputation—at the cost of their own career",
    "Must collaborate with an estranged sibling after both get called onto the same high-profile case",
  ],
};

export function buildCharacterProfile(
  job: JobEntry,
  options: { characterName?: string; tone?: CharacterToneId; seed?: number } = {},
): CharacterJobProfile {
  const tone: CharacterToneId =
    options.tone ?? (job.mode === "fantasy" ? "fantasy" : job.mode === "quirky" ? "cozy" : "realistic");
  const cleanName = (options.characterName ?? "").trim().slice(0, 48) || "Your Character";
  const rng = options.seed !== undefined ? createSeededRng(options.seed) : Math.random;
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];

  const experienceLevel = pick(EXPERIENCE_LEVELS[tone]);
  const workQuirk = pick(WORK_QUIRKS[tone]);
  const hiddenConflict = pick(HIDDEN_CONFLICTS[tone]);
  const openingSpark =
    cleanName === "Your Character"
      ? `Start the scene mid-shift in a ${job.workplaceVibe.toLowerCase()}: clutching their ${job.signatureProp.toLowerCase()}, the ${job.title.toLowerCase()} realizes ${hiddenConflict.charAt(0).toLowerCase()}${hiddenConflict.slice(1)}.`
      : `${cleanName} has spent the morning in a ${job.workplaceVibe.toLowerCase()} working as a ${job.title.toLowerCase()}—until, clutching their ${job.signatureProp.toLowerCase()}, ${cleanName} realizes ${hiddenConflict.charAt(0).toLowerCase()}${hiddenConflict.slice(1)}.`;

  return {
    job,
    characterName: cleanName,
    tone,
    experienceLevel,
    workplace: job.workplaceVibe,
    signatureProp: job.signatureProp,
    workQuirk,
    hiddenConflict,
    openingSpark,
  };
}

export function formatJobListPlainText(jobs: readonly JobEntry[]): string {
  return jobs
    .map((j, idx) => {
      const ind = getIndustryMeta(j.industry).label;
      const edu = getEducationMeta(j.education).shortLabel;
      return `${idx + 1}. ${j.title} (${ind} · ${formatJobPay(j)} · ${edu})\n   ${j.summary}`;
    })
    .join("\n\n");
}

export function formatCharacterSheetPlainText(profile: CharacterJobProfile): string {
  const { job } = profile;
  const ind = getIndustryMeta(job.industry).label;
  const edu = getEducationMeta(job.education).label;
  return [
    `CHARACTER OCCUPATION DOSSIER — ${profile.characterName}`,
    `Job: ${job.title} (${ind})`,
    `US Median Pay: ${formatJobPay(job)} | Education: ${edu}`,
    `Day-to-Day: ${job.summary}`,
    `Experience: ${profile.experienceLevel}`,
    `Workplace: ${profile.workplace}`,
    `Signature Prop: ${profile.signatureProp}`,
    `Work Quirk: ${profile.workQuirk}`,
    `Story Conflict: ${profile.hiddenConflict}`,
    `Opening Prompt: ${profile.openingSpark}`,
  ].join("\n");
}

/** WCAG 2.1 relative luminance & contrast ratio helper for automated AA regression checks. */
export function contrastRatio(hexA: string, hexB: string): number {
  const parse = (hex: string) => {
    const clean = hex.replace("#", "").trim();
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
    const n = parseInt(full, 16);
    const toLin = (c: number) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * toLin((n >> 16) & 255) + 0.7152 * toLin((n >> 8) & 255) + 0.0722 * toLin(n & 255);
  };
  const l1 = parse(hexA);
  const l2 = parse(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

/** Deterministic featured examples rendered in SSR guide tables & previews. */
export const FEATURED_JOB_SHOWCASE: readonly JobEntry[] = [
  "marine-biologist",
  "foley-artist",
  "ux-designer",
  "dragon-cartographer",
  "pastry-chef",
  "commercial-pilot",
]
  .map((id) => RANDOM_JOBS.find((j) => j.id === id))
  .filter((j): j is JobEntry => Boolean(j));
