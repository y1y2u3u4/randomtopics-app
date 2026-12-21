export const PODCAST_TOPICS = [
  "True Crime",
  "Comedy",
  "Tech & AI",
  "Business & Money",
  "Health & Wellness",
  "Sports",
  "Pop Culture",
  "History & Science",
  "Self-Improvement",
  "Storytelling",
] as const;

export type PodcastTopic = (typeof PODCAST_TOPICS)[number];

export const PODCAST_STYLES = [
  "Catchy",
  "Minimalist",
  "Clever & Punny",
  "Professional",
  "Bold & Edgy",
] as const;

export type PodcastStyle = (typeof PODCAST_STYLES)[number];

export const PODCAST_LENGTHS = ["Short", "Medium", "Descriptive"] as const;

export type PodcastLength = (typeof PODCAST_LENGTHS)[number];

export type PodcastFilters = {
  topic: PodcastTopic | "all";
  style: PodcastStyle | "all";
  length: PodcastLength | "all";
  includeTagline: boolean;
  keyword?: string;
};

export type PodcastNameResult = {
  id: string;
  title: string;
  tagline: string;
  topic: PodcastTopic;
  style: PodcastStyle;
  length: PodcastLength;
  fullText: string;
};

type TopicLexicon = {
  nouns: readonly string[];
  adjectives: readonly string[];
  taglines: readonly string[];
};

const TOPIC_LEXICONS: Record<PodcastTopic, TopicLexicon> = {
  "True Crime": {
    nouns: ["Alibi", "Evidence", "Cold Case", "Witness", "Casefile", "Verdict", "Shadow", "Dossier", "Suspect", "Crime Scene", "Trace", "Midnight"],
    adjectives: ["Silent", "Missing", "Redacted", "Dark", "Unsolved", "Buried", "Cold", "Hidden", "Shattered", "Last"],
    taglines: [
      "Unsolved mysteries examined one clue at a time.",
      "Every case leaves a quiet detail someone missed.",
      "Deep dives into cases that still haunt investigators.",
      "Real records, sharp timelines, zero sensationalism.",
    ],
  },
  Comedy: {
    nouns: ["Chaos", "Banter", "Sidequest", "Hot Takes", "Rant", "Punchline", "Detour", "Nonsense", "Group Chat", "Fiasco", "Giggle", "Mic Drop"],
    adjectives: ["Accidental", "Awkward", "Unfiltered", "Questionable", "Slightly", "Loud", "Overconfident", "Mildly", "Broke", "Chaotic"],
    taglines: [
      "Overthinking the small stuff so you don't have to.",
      "Weekly laughs from two people with zero chill.",
      "Dumb questions treated with absurd seriousness.",
      "Your favorite detour from being a responsible adult.",
    ],
  },
  "Tech & AI": {
    nouns: ["Signal", "Protocol", "Stack", "Compiler", "Prompt", "Latency", "Kernel", "Bandwidth", "Loop", "Runtime", "Node", "Circuit"],
    adjectives: ["Async", "Local", "Open", "Neural", "Shippable", "Zero-Latency", "Synthetic", "Digital", "Clean", "Next"],
    taglines: [
      "Practical breakdowns of the tools shaping software.",
      "Less hype, more benchmarks, real builder lessons.",
      "Weekly notes from the edge of code and compute.",
      "Demystifying AI, systems, and modern engineering.",
    ],
  },
  "Business & Money": {
    nouns: ["Margin", "Ledger", "Runway", "Playbook", "Equity", "Flywheel", "Bootcamp", "Capital", "Pivot", "Payout", "Yield", "Founder"],
    adjectives: ["Lean", "Smart", "Compounding", "Bootstrapped", "Sharp", "Honest", "Uncommon", "First", "Steady", "Bold"],
    taglines: [
      "No-fluff strategy for founders and operators.",
      "How smart businesses actually turn ideas into revenue.",
      "Numbers, trade-offs, and lessons from real operators.",
      "Build leverage, protect cash flow, and compound daily.",
    ],
  },
  "Health & Wellness": {
    nouns: ["Pulse", "Habit", "Reset", "Balance", "Rhythm", "Vitality", "Breath", "Motion", "Baseline", "Fuel", "Calm", "Recovery"],
    adjectives: ["Daily", "Steady", "Mindful", "Rested", "Grounded", "Active", "Gentle", "Better", "Strong", "Whole"],
    taglines: [
      "Evidence-based habits for energy, sleep, and calm.",
      "Simple routines built for real, busy schedules.",
      "Actionable health conversations minus the extremes.",
      "Feel sharper, move better, and recover smarter.",
    ],
  },
  Sports: {
    nouns: ["Overtime", "Playbook", "Box Score", "Sideline", "Huddle", "Halftime", "Lineup", "Rivalry", "Touchline", "Draft", "Press Box", "Whistle"],
    adjectives: ["Clutch", "Final", "Extra", "Hardwood", "Sunday", "Prime", "Underdog", "Raw", "Late", "Full"],
    taglines: [
      "Smart film talk, wild upsets, and weekly matchups.",
      "Stats, storylines, and postgame debates that stick.",
      "From buzzer-beaters to front-office chess moves.",
      "Every play explained by fans who watch the tape.",
    ],
  },
  "Pop Culture": {
    nouns: ["Credits", "Plot Twist", "Soundtrack", "Marquee", "Encore", "Premiere", "Fandom", "Binge", "Replay", "Spoiler", "Scene", "Vinyl"],
    adjectives: ["Nostalgic", "Iconic", "Main Character", "Obsessed", "Retro", "Cult", "Bingeable", "Late-Night", "Neon", "Viral"],
    taglines: [
      "Breaking down the movies, music, and internet moments.",
      "Deep dives into the shows everyone is texting about.",
      "Sharp commentary on TV, film, and fandom culture.",
      "No spoilers until the warning bell rings.",
    ],
  },
  "History & Science": {
    nouns: ["Footnote", "Chronicle", "Lab Note", "Atlas", "Fossil", "Epoch", "Archive", "Orbit", "Discovery", "Timeline", "Theory", "Artifact"],
    adjectives: ["Forgotten", "Curious", "Ancient", "Hidden", "Lost", "Deep", "Strange", "Measured", "First", "Timeless"],
    taglines: [
      "Surprising stories behind how the world really works.",
      "Dusty archives and fresh experiments made vivid.",
      "Big discoveries explained in clear, gripping chapters.",
      "Uncovering the footnotes history textbooks skipped.",
    ],
  },
  "Self-Improvement": {
    nouns: ["Focus", "Craft", "Clarity", "Blueprint", "Compass", "Momentum", "Chapter", "Edge", "Journal", "Standard", "Shift", "Signal"],
    adjectives: ["Quiet", "Intentional", "Focused", "Honest", "Small", "Clear", "Steady", "Fearless", "Daily", "Sharp"],
    taglines: [
      "Small weekly upgrades for work, focus, and mindset.",
      "Practical tools for building a calmer, sharper life.",
      "Honest reflections on discipline, taste, and growth.",
      "One actionable framework in every single episode.",
    ],
  },
  Storytelling: {
    nouns: ["Fable", "Campfire", "Postcard", "Chapter", "Voice", "Horizon", "Memory", "Monologue", "Passage", "Echo", "Detour", "Tale"],
    adjectives: ["Ordinary", "True", "Unfinished", "Midnight", "Quiet", "Distant", "Small-Town", "Secret", "Bright", "Spoken"],
    taglines: [
      "True stories told by the people who lived them.",
      "Intimate audio essays about love, risk, and memory.",
      "Short narrative episodes best heard with headphones.",
      "Everyday voices sharing unforgettable turning points.",
    ],
  },
};

type TemplateDef = {
  pattern: string;
  style: PodcastStyle;
  length: PodcastLength;
};

const TEMPLATES: readonly TemplateDef[] = [
  // Catchy
  { pattern: "{Noun} Club", style: "Catchy", length: "Short" },
  { pattern: "{Adj} {Noun}", style: "Catchy", length: "Short" },
  { pattern: "The {Noun} Show", style: "Catchy", length: "Medium" },
  { pattern: "Beyond the {Noun}", style: "Catchy", length: "Medium" },
  { pattern: "{Adj} {Noun} Weekly", style: "Catchy", length: "Medium" },
  { pattern: "Notes From the {Adj} {Noun}", style: "Catchy", length: "Descriptive" },
  { pattern: "Inside Every {Adj} {Noun}", style: "Catchy", length: "Descriptive" },

  // Minimalist
  { pattern: "{Noun}", style: "Minimalist", length: "Short" },
  { pattern: "On {Noun}", style: "Minimalist", length: "Short" },
  { pattern: "The {Adj} {Noun}", style: "Minimalist", length: "Medium" },
  { pattern: "Just {Noun} Today", style: "Minimalist", length: "Medium" },
  { pattern: "A Quiet Guide to {Noun}", style: "Minimalist", length: "Descriptive" },
  { pattern: "Simple Notes on {Noun} Daily", style: "Minimalist", length: "Descriptive" },

  // Clever & Punny
  { pattern: "{Noun} Check", style: "Clever & Punny", length: "Short" },
  { pattern: "No {Noun}", style: "Clever & Punny", length: "Short" },
  { pattern: "Ctrl+Alt+{Noun}", style: "Clever & Punny", length: "Short" },
  { pattern: "Hold My {Noun}", style: "Clever & Punny", length: "Medium" },
  { pattern: "Plot Twist: {Noun}", style: "Clever & Punny", length: "Medium" },
  { pattern: "Sorry About the {Noun}", style: "Clever & Punny", length: "Descriptive" },
  { pattern: "Wait, Is This About {Noun}?", style: "Clever & Punny", length: "Descriptive" },

  // Professional
  { pattern: "{Noun} Brief", style: "Professional", length: "Short" },
  { pattern: "{Noun} Review", style: "Professional", length: "Short" },
  { pattern: "The {Noun} Briefing", style: "Professional", length: "Medium" },
  { pattern: "{Adj} {Noun} Dispatch", style: "Professional", length: "Medium" },
  { pattern: "Mastering {Noun} With Real Data", style: "Professional", length: "Descriptive" },
  { pattern: "The Modern {Noun} Strategy Brief", style: "Professional", length: "Descriptive" },

  // Bold & Edgy
  { pattern: "Raw {Noun}", style: "Bold & Edgy", length: "Short" },
  { pattern: "{Noun} Uncut", style: "Bold & Edgy", length: "Short" },
  { pattern: "After Dark {Noun}", style: "Bold & Edgy", length: "Medium" },
  { pattern: "Zero Filter {Noun}", style: "Bold & Edgy", length: "Medium" },
  { pattern: "No Apologies: Raw {Noun} Talk", style: "Bold & Edgy", length: "Descriptive" },
  { pattern: "Everything They Skip About {Noun}", style: "Bold & Edgy", length: "Descriptive" },
];

export const INITIAL_PODCAST_NAMES: readonly PodcastNameResult[] = [
  {
    id: "init-pc-1",
    title: "Silent Alibi",
    tagline: "Unsolved mysteries examined one clue at a time.",
    topic: "True Crime",
    style: "Catchy",
    length: "Short",
    fullText: "Silent Alibi — Unsolved mysteries examined one clue at a time.",
  },
  {
    id: "init-pc-2",
    title: "Hold My Chaos",
    tagline: "Overthinking the small stuff so you don't have to.",
    topic: "Comedy",
    style: "Clever & Punny",
    length: "Medium",
    fullText: "Hold My Chaos — Overthinking the small stuff so you don't have to.",
  },
  {
    id: "init-pc-3",
    title: "The Signal Briefing",
    tagline: "Practical breakdowns of the tools shaping software.",
    topic: "Tech & AI",
    style: "Professional",
    length: "Medium",
    fullText: "The Signal Briefing — Practical breakdowns of the tools shaping software.",
  },
  {
    id: "init-pc-4",
    title: "Margin Brief",
    tagline: "No-fluff strategy for founders and operators.",
    topic: "Business & Money",
    style: "Professional",
    length: "Short",
    fullText: "Margin Brief — No-fluff strategy for founders and operators.",
  },
  {
    id: "init-pc-5",
    title: "On Rhythm",
    tagline: "Evidence-based habits for energy, sleep, and calm.",
    topic: "Health & Wellness",
    style: "Minimalist",
    length: "Short",
    fullText: "On Rhythm — Evidence-based habits for energy, sleep, and calm.",
  },
  {
    id: "init-pc-6",
    title: "After Dark Footnote",
    tagline: "Surprising stories behind how the world really works.",
    topic: "History & Science",
    style: "Bold & Edgy",
    length: "Medium",
    fullText: "After Dark Footnote — Surprising stories behind how the world really works.",
  },
];

export function getPodcastNameComboCount(): number {
  let total = 0;
  for (const topic of PODCAST_TOPICS) {
    const lex = TOPIC_LEXICONS[topic];
    total += TEMPLATES.length * lex.nouns.length * lex.adjectives.length;
  }
  return total;
}

function cleanKeyword(raw?: string): string {
  if (!raw) return "";
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9&' -]/g, "").slice(0, 24).trim();
  if (!cleaned) return "";
  return cleaned
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function pickIndex(len: number, rng: () => number): number {
  return Math.floor(rng() * len);
}

function applyTemplate(pattern: string, noun: string, adj: string): string {
  return pattern.replace("{Noun}", noun).replace("{Adj}", adj);
}

export function generatePodcastNameBatch(
  filters: PodcastFilters,
  count: number,
  usedKeys: readonly string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: PodcastNameResult[]; nextUsed: string[] } {
  const target = Math.max(1, Math.min(12, Math.floor(count)));
  const kw = cleanKeyword(filters.keyword);

  const topics = filters.topic === "all" ? PODCAST_TOPICS : [filters.topic];
  const templates = TEMPLATES.filter((t) => {
    const matchStyle = filters.style === "all" || t.style === filters.style;
    const matchLen = filters.length === "all" || t.length === filters.length;
    return matchStyle && matchLen;
  });

  const safeTemplates = templates.length > 0 ? templates : TEMPLATES;
  const usedSet = new Set(usedKeys.map((k) => k.toLowerCase()));
  const drawn: PodcastNameResult[] = [];
  const nextUsed = [...usedKeys];

  for (let i = 0; i < target; i++) {
    let picked: PodcastNameResult | null = null;

    for (let attempt = 0; attempt < 40; attempt++) {
      const topic = topics[pickIndex(topics.length, rng)];
      const lex = TOPIC_LEXICONS[topic];
      const tpl = safeTemplates[pickIndex(safeTemplates.length, rng)];
      const noun = kw || lex.nouns[pickIndex(lex.nouns.length, rng)];
      const adj = lex.adjectives[pickIndex(lex.adjectives.length, rng)];
      const tagline = lex.taglines[pickIndex(lex.taglines.length, rng)];

      const title = applyTemplate(tpl.pattern, noun, adj);
      const key = title.toLowerCase();
      if (noRepeat && usedSet.has(key)) continue;

      picked = {
        id: `pc-${Date.now()}-${i}-${attempt}`,
        title,
        tagline,
        topic,
        style: tpl.style,
        length: tpl.length,
        fullText: filters.includeTagline ? `${title} — ${tagline}` : title,
      };
      break;
    }

    if (!picked) {
      const topic = topics[pickIndex(topics.length, rng)];
      const lex = TOPIC_LEXICONS[topic];
      const tpl = safeTemplates[pickIndex(safeTemplates.length, rng)];
      const noun = kw || lex.nouns[pickIndex(lex.nouns.length, rng)];
      const adj = lex.adjectives[pickIndex(lex.adjectives.length, rng)];
      const tagline = lex.taglines[pickIndex(lex.taglines.length, rng)];
      const title = applyTemplate(tpl.pattern, noun, adj);
      picked = {
        id: `pc-fb-${Date.now()}-${i}`,
        title,
        tagline,
        topic,
        style: tpl.style,
        length: tpl.length,
        fullText: filters.includeTagline ? `${title} — ${tagline}` : title,
      };
    }

    drawn.push(picked);
    const key = picked.title.toLowerCase();
    usedSet.add(key);
    nextUsed.push(key);
  }

  return { drawn, nextUsed };
}

export function formatPodcastNameCopyText(
  items: readonly PodcastNameResult[],
  includeTagline: boolean,
): string {
  return items
    .map((p) => (includeTagline ? `${p.title} — ${p.tagline}` : p.title))
    .join("\n");
}
