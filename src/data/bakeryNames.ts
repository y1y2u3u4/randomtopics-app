export const BAKERY_STYLES = [
  "Artisan Sourdough",
  "French Patisserie",
  "Cottage Bakery",
  "Cupcake & Cake Shop",
  "Cookie & Brownie",
  "Donut & Pastry",
  "Gluten-Free & Vegan",
  "Rustic Farmstand",
  "Modern Minimalist",
  "Whimsical & Punny",
] as const;

export type BakeryStyle = (typeof BAKERY_STYLES)[number];

export const BAKERY_LENGTHS = ["Short", "Medium", "Descriptive"] as const;

export type BakeryLength = (typeof BAKERY_LENGTHS)[number];

export type BakeryFilters = {
  style: BakeryStyle | "all";
  length: BakeryLength | "all";
  includeTagline: boolean;
  keyword?: string;
};

export type BakeryNameResult = {
  id: string;
  name: string;
  tagline: string;
  style: BakeryStyle;
  length: BakeryLength;
  fullText: string;
};

type StyleLexicon = {
  nouns: readonly string[];
  adjectives: readonly string[];
  taglines: readonly string[];
};

const STYLE_LEXICONS: Record<BakeryStyle, StyleLexicon> = {
  "Artisan Sourdough": {
    nouns: ["Starter", "Crumb", "Crust", "Levain", "Boule", "Rye", "Hearth", "Wheat", "Mill", "Loom", "Batch", "Grain"],
    adjectives: ["Wild", "Slow", "Stoneground", "Golden", "Warm", "Daily", "Fermented", "Country", "Blistered", "Honest"],
    taglines: [
      "Naturally leavened loaves baked fresh before dawn.",
      "Three ingredients, slow fermentation, crisp golden crust.",
      "Small-batch heritage grain bread from our hearth to your table.",
      "Real sourdough with deep flavor and zero shortcuts.",
    ],
  },
  "French Patisserie": {
    nouns: ["Croissant", "Brioche", "Eclair", "Tart", "Macaron", "Atelier", "Salon", "Beurre", "Choux", "Gâteau", "Mille-Feuille", "Praline"],
    adjectives: ["Petit", "Doré", "Velvet", "Sucre", "Doux", "Luxe", "Claire", "Silken", "Parisian", "Chic"],
    taglines: [
      "Laminated viennoiserie and delicate tarts crafted each morning.",
      "Cultured butter, crisp pastry layers, and timeless technique.",
      "Refined French sweets made in small afternoon batches.",
      "Your neighborhood pause for espresso and flaky pastry.",
    ],
  },
  "Cottage Bakery": {
    nouns: ["Porch", "Pantry", "Apron", "Kettle", "Meadow", "Cottage", "Basket", "Oven", "Table", "Ribbon", "Tin", "Hearth"],
    adjectives: ["Honeyed", "Sunday", "Cozy", "Homestead", "Buttercup", "Sunny", "Sweet", "Handmade", "Quiet", "Warm"],
    taglines: [
      "Home-baked treats wrapped in twine for weekend pickups.",
      "From our cottage kitchen straight to your Sunday table.",
      "Seasonal micro-bakes made in small loving batches.",
      "Warm porch pickups, honest butter, and familiar comfort.",
    ],
  },
  "Cupcake & Cake Shop": {
    nouns: ["Frosting", "Layer", "Confetti", "Tier", "Buttercream", "Swirl", "Crown", "Biscuit", "Velvet", "Candle", "Sprinkle", "Crumb"],
    adjectives: ["Dreamy", "Whipped", "Fluffy", "Pretty", "Celebration", "Silky", "Sugarplum", "Golden", "Blushing", "Festive"],
    taglines: [
      "Custom celebration cakes and sky-high buttercream swirls.",
      "Soft sponges baked daily for birthdays, weddings, and treats.",
      "Pretty layers, balanced sweetness, unforgettable slices.",
      "Every milestone deserves a slice worth remembering.",
    ],
  },
  "Cookie & Brownie": {
    nouns: ["Chip", "Fudge", "Edge", "Chew", "Chunk", "Skillet", "Batch", "Crumble", "Square", "Cocoa", "Batter", "Dough"],
    adjectives: ["Gooey", "Crisp", "Melted", "Double", "Loaded", "Brown-Butter", "Midnight", "Thick", "Warm", "Rich"],
    taglines: [
      "Crisp edges, molten centers, and brown-butter magic.",
      "Late-night cookies and fudgy squares pulled warm from the tin.",
      "Crafted to be dunked, shared, and ordered by the dozen.",
      "Bold chocolate, flaky sea salt, and chewy perfection.",
    ],
  },
  "Donut & Pastry": {
    nouns: ["Glaze", "Ring", "Twirl", "Fritter", "Bun", "Roll", "Brioche", "Pocket", "Cruller", "Danishes", "Puff", "Swirl"],
    adjectives: ["Sticky", "Cloudy", "Sugared", "Fresh", "Morning", "Bright", "Maple", "Toasted", "Flaky", "Pillowy"],
    taglines: [
      "Hand-cut brioche rings glazed while still warm.",
      "Morning pastries worth waking up five minutes early for.",
      "Classic glazes, seasonal fillings, and piping hot coffee.",
      "Pillowy doughs fried and baked fresh every single hour.",
    ],
  },
  "Gluten-Free & Vegan": {
    nouns: ["Oat", "Almond", "Sprout", "Bloom", "Leaf", "Seed", "Harvest", "Pure", "Nectar", "Pantry", "Root", "Flour"],
    adjectives: ["Kind", "Wholesome", "Plant", "Clean", "Bright", "Happy", "Light", "Simple", "Gentle", "Wild"],
    taglines: [
      "100% plant-based and gluten-free bakes everyone enjoys.",
      "Allergen-friendly treats with zero compromise on texture.",
      "Real oats, stoneground nuts, and naturally vibrant flavor.",
      "Inclusive baking so every guest gets the best slice.",
    ],
  },
  "Rustic Farmstand": {
    nouns: ["Barn", "Orchard", "Field", "Silo", "Homestead", "Bramble", "Acre", "Creek", "Meadow", "Millstone", "Harvest", "Trough"],
    adjectives: ["Red-Barn", "Old", "Timber", "Apple", "Copper", "Prairie", "Willow", "Sunlit", "Stone", "Clover"],
    taglines: [
      "Seasonal fruit pies and country loaves baked with local harvests.",
      "Orchard-picked fillings folded into flaky all-butter crusts.",
      "Weekend farmstand bakes straight from regional grain mills.",
      "Honest country baking guided by what is ripe this week.",
    ],
  },
  "Modern Minimalist": {
    nouns: ["Crumb", "Loaf", "Salt", "Flour", "Form", "Table", "Grain", "Heat", "Oven", "Line", "Tone", "Press"],
    adjectives: ["Still", "Plain", "North", "Fifth", "Fine", "Pale", "Crisp", "Quiet", "Mono", "True"],
    taglines: [
      "Flour, water, salt, time—done thoughtfully.",
      "Architectural pastry and seasonal viennoiserie.",
      "Quiet design meets crisp laminated craft.",
      "A focused daily menu of bread, butter, and espresso.",
    ],
  },
  "Whimsical & Punny": {
    nouns: ["Loaf", "Dough", "Yeast", "Buns", "Knead", "Flour", "Crust", "Roll", "Batter", "Slice", "Crumb", "Tart"],
    adjectives: ["Kneadful", "Loafly", "Sweet", "Bready", "Rolling", "Happy", "Butter", "Silly", "Rising", "Cheeky"],
    taglines: [
      "You knead this—baked fresh with butter and bad puns.",
      "All you knead is love (and a warm box of pastries).",
      "Proofing that life is better with extra frosting.",
      "Fresh out of the oven and full of good humor.",
    ],
  },
};

type TemplateDef = {
  pattern: string;
  length: BakeryLength;
};

const TEMPLATES: readonly TemplateDef[] = [
  // Short (6)
  { pattern: "{Adj} {Noun}", length: "Short" },
  { pattern: "{Noun} & Co.", length: "Short" },
  { pattern: "{Noun} House", length: "Short" },
  { pattern: "{Noun} Bake", length: "Short" },
  { pattern: "{Noun} Lab", length: "Short" },
  { pattern: "The {Noun}", length: "Short" },

  // Medium (8)
  { pattern: "The {Adj} {Noun}", length: "Medium" },
  { pattern: "{Adj} {Noun} Bakery", length: "Medium" },
  { pattern: "{Adj} {Noun} Kitchen", length: "Medium" },
  { pattern: "{Adj} {Noun} Bakehouse", length: "Medium" },
  { pattern: "{Noun} & Butter", length: "Medium" },
  { pattern: "{Noun} & Flour", length: "Medium" },
  { pattern: "House of {Noun}", length: "Medium" },
  { pattern: "{Adj} {Noun} Studio", length: "Medium" },

  // Descriptive (6)
  { pattern: "The {Adj} {Noun} Bakeshop", length: "Descriptive" },
  { pattern: "{Adj} {Noun} Artisan Bakery", length: "Descriptive" },
  { pattern: "Small-Batch {Adj} {Noun} Co.", length: "Descriptive" },
  { pattern: "{Adj} {Noun} Bread & Pastry", length: "Descriptive" },
  { pattern: "The Little {Adj} {Noun} Oven", length: "Descriptive" },
  { pattern: "{Adj} {Noun} Corner Bakehouse", length: "Descriptive" },
];

export const INITIAL_BAKERY_NAMES: readonly BakeryNameResult[] = [
  {
    id: "init-bk-1",
    name: "Wild Levain Bakehouse",
    tagline: "Naturally leavened loaves baked fresh before dawn.",
    style: "Artisan Sourdough",
    length: "Medium",
    fullText: "Wild Levain Bakehouse — Naturally leavened loaves baked fresh before dawn.",
  },
  {
    id: "init-bk-2",
    name: "Petit Beurre",
    tagline: "Cultured butter, crisp pastry layers, and timeless technique.",
    style: "French Patisserie",
    length: "Short",
    fullText: "Petit Beurre — Cultured butter, crisp pastry layers, and timeless technique.",
  },
  {
    id: "init-bk-3",
    name: "The Sunday Porch Bakeshop",
    tagline: "Home-baked treats wrapped in twine for weekend pickups.",
    style: "Cottage Bakery",
    length: "Descriptive",
    fullText: "The Sunday Porch Bakeshop — Home-baked treats wrapped in twine for weekend pickups.",
  },
  {
    id: "init-bk-4",
    name: "Brown-Butter Crumb Kitchen",
    tagline: "Crisp edges, molten centers, and brown-butter magic.",
    style: "Cookie & Brownie",
    length: "Medium",
    fullText: "Brown-Butter Crumb Kitchen — Crisp edges, molten centers, and brown-butter magic.",
  },
  {
    id: "init-bk-5",
    name: "Salt & Co.",
    tagline: "Flour, water, salt, time—done thoughtfully.",
    style: "Modern Minimalist",
    length: "Short",
    fullText: "Salt & Co. — Flour, water, salt, time—done thoughtfully.",
  },
  {
    id: "init-bk-6",
    name: "Kneadful Dough Studio",
    tagline: "You knead this—baked fresh with butter and bad puns.",
    style: "Whimsical & Punny",
    length: "Medium",
    fullText: "Kneadful Dough Studio — You knead this—baked fresh with butter and bad puns.",
  },
];

function applyTemplate(pattern: string, noun: string, adj: string): string {
  return pattern.replace("{Noun}", noun).replace("{Adj}", adj);
}

/**
 * Computes the exact count of distinct bakery names achievable from
 * the curated style lexicons × templates (no invented or inflated numbers).
 */
export function getBakeryNameComboCount(): number {
  const unique = new Set<string>();
  for (const style of BAKERY_STYLES) {
    const lex = STYLE_LEXICONS[style];
    for (const tpl of TEMPLATES) {
      const hasAdj = tpl.pattern.includes("{Adj}");
      const hasNoun = tpl.pattern.includes("{Noun}");
      if (hasAdj && hasNoun) {
        for (const adj of lex.adjectives) {
          for (const noun of lex.nouns) {
            unique.add(applyTemplate(tpl.pattern, noun, adj).toLowerCase());
          }
        }
      } else if (hasNoun) {
        for (const noun of lex.nouns) {
          unique.add(applyTemplate(tpl.pattern, noun, "").toLowerCase());
        }
      } else if (hasAdj) {
        for (const adj of lex.adjectives) {
          unique.add(applyTemplate(tpl.pattern, "", adj).toLowerCase());
        }
      }
    }
  }
  return unique.size;
}

export function getBakeryTemplateCount(): number {
  return TEMPLATES.length;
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

export function generateBakeryNameBatch(
  filters: BakeryFilters,
  count: number,
  usedKeys: readonly string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: BakeryNameResult[]; nextUsed: string[] } {
  const target = Math.max(1, Math.min(12, Math.floor(count)));
  const kw = cleanKeyword(filters.keyword);

  const styles = filters.style === "all" ? BAKERY_STYLES : [filters.style];
  const templates = TEMPLATES.filter((t) => {
    return filters.length === "all" || t.length === filters.length;
  });

  const safeTemplates = templates.length > 0 ? templates : TEMPLATES;
  const usedSet = new Set(usedKeys.map((k) => k.toLowerCase()));
  const drawn: BakeryNameResult[] = [];
  const nextUsed = [...usedKeys];

  for (let i = 0; i < target; i++) {
    let picked: BakeryNameResult | null = null;

    for (let attempt = 0; attempt < 40; attempt++) {
      const style = styles[pickIndex(styles.length, rng)];
      const lex = STYLE_LEXICONS[style];
      const tpl = safeTemplates[pickIndex(safeTemplates.length, rng)];
      const noun = kw || lex.nouns[pickIndex(lex.nouns.length, rng)];
      const adj = lex.adjectives[pickIndex(lex.adjectives.length, rng)];
      const tagline = lex.taglines[pickIndex(lex.taglines.length, rng)];

      const name = applyTemplate(tpl.pattern, noun, adj);
      const key = name.toLowerCase();
      if (noRepeat && usedSet.has(key)) continue;

      picked = {
        id: `bk-${Date.now()}-${i}-${attempt}`,
        name,
        tagline,
        style,
        length: tpl.length,
        fullText: filters.includeTagline ? `${name} — ${tagline}` : name,
      };
      break;
    }

    if (!picked) {
      const style = styles[pickIndex(styles.length, rng)];
      const lex = STYLE_LEXICONS[style];
      const tpl = safeTemplates[pickIndex(safeTemplates.length, rng)];
      const noun = kw || lex.nouns[pickIndex(lex.nouns.length, rng)];
      const adj = lex.adjectives[pickIndex(lex.adjectives.length, rng)];
      const tagline = lex.taglines[pickIndex(lex.taglines.length, rng)];
      const name = applyTemplate(tpl.pattern, noun, adj);
      picked = {
        id: `bk-fb-${Date.now()}-${i}`,
        name,
        tagline,
        style,
        length: tpl.length,
        fullText: filters.includeTagline ? `${name} — ${tagline}` : name,
      };
    }

    drawn.push(picked);
    const key = picked.name.toLowerCase();
    usedSet.add(key);
    nextUsed.push(key);
  }

  return { drawn, nextUsed };
}

export function formatBakeryNameCopyText(
  items: readonly BakeryNameResult[],
  includeTagline: boolean,
): string {
  return items
    .map((b) => (includeTagline ? `${b.name} — ${b.tagline}` : b.name))
    .join("\n");
}
