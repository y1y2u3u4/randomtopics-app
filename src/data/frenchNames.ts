export const FRENCH_GENDERS = ["Male", "Female", "Unisex"] as const;
export type FrenchGender = (typeof FRENCH_GENDERS)[number];

export const FRENCH_STYLES = ["Classic", "Modern", "Noble"] as const;
export type FrenchStyle = (typeof FRENCH_STYLES)[number];

export interface FrenchGivenName {
  name: string;
  gender: FrenchGender;
  style: FrenchStyle;
  pronunciation: string;
  meaning: string;
  note: string;
}

export interface FrenchSurname {
  surname: string;
  style: FrenchStyle;
  pronunciation: string;
  meaning: string;
  region: string;
}

export interface FrenchNameEntry {
  id: string;
  fullName: string;
  firstName: string;
  lastName: string;
  gender: FrenchGender;
  style: FrenchStyle;
  pronunciation: string;
  firstPronunciation: string;
  firstMeaning: string;
  surnameMeaning: string;
  regionNote: string;
}

export const FRENCH_GIVEN_NAMES: FrenchGivenName[] = [
  // ── Male · Classic (15) ───────────────────────────────────────────────────
  { name: "Henri", gender: "Male", style: "Classic", pronunciation: "ahn-REE", meaning: "Ruler of the household", note: "Timeless French royal and literary staple" },
  { name: "Louis", gender: "Male", style: "Classic", pronunciation: "loo-EE", meaning: "Renowned warrior", note: "Enduring French favorite across centuries" },
  { name: "Antoine", gender: "Male", style: "Classic", pronunciation: "ahn-TWAHN", meaning: "Priceless and praiseworthy", note: "Classic Parisian and Provençal choice" },
  { name: "Julien", gender: "Male", style: "Classic", pronunciation: "zhoo-LYEN", meaning: "Youthful and downy-bearded", note: "Popular from 19th-century novels to today" },
  { name: "François", gender: "Male", style: "Classic", pronunciation: "frahn-SWAH", meaning: "Free man or Frenchman", note: "Traditional given name with soft cedilla" },
  { name: "Olivier", gender: "Male", style: "Classic", pronunciation: "oh-lee-VYAY", meaning: "Olive tree, symbol of peace", note: "Rooted in medieval French epics" },
  { name: "Sébastien", gender: "Male", style: "Classic", pronunciation: "say-bahs-TYEN", meaning: "Venerable and revered", note: "Beloved late-20th-century French standard" },
  { name: "Nicolas", gender: "Male", style: "Classic", pronunciation: "nee-koh-LAH", meaning: "Victory of the people", note: "Classic pan-French everyday given name" },
  { name: "Guillaume", gender: "Male", style: "Classic", pronunciation: "gee-YOHM", meaning: "Resolute protector", note: "French form of William, rich in Norman history" },
  { name: "Benoît", gender: "Male", style: "Classic", pronunciation: "buh-NWAH", meaning: "Blessed", note: "Traditional name carrying a circumflex accent" },
  { name: "Étienne", gender: "Male", style: "Classic", pronunciation: "ay-TYEN", meaning: "Crown or garland", note: "French form of Stephen, poetic and scholarly" },
  { name: "Laurent", gender: "Male", style: "Classic", pronunciation: "loh-RAHN", meaning: "Crowned with laurel", note: "Refined mid-century French classic" },
  { name: "Rémi", gender: "Male", style: "Classic", pronunciation: "ray-MEE", meaning: "Oarsman", note: "Associated with Reims and classic French cinema" },
  { name: "Mathieu", gender: "Male", style: "Classic", pronunciation: "mah-TYUH", meaning: "Gift of God", note: "Warm everyday French counterpart of Matthew" },
  { name: "Luc", gender: "Male", style: "Classic", pronunciation: "look", meaning: "Light-giving", note: "Crisp single-syllable French classic" },

  // ── Male · Modern (15) ────────────────────────────────────────────────────
  { name: "Léo", gender: "Male", style: "Modern", pronunciation: "lay-OH", meaning: "Lion", note: "Consistently top-ranked in contemporary France" },
  { name: "Gabriel", gender: "Male", style: "Modern", pronunciation: "gah-bree-EL", meaning: "Strength of God", note: "France's #1 modern boys' name in recent years" },
  { name: "Raphaël", gender: "Male", style: "Modern", pronunciation: "rah-fah-EL", meaning: "God has healed", note: "Melodic trema spelling favored by modern parents" },
  { name: "Lucas", gender: "Male", style: "Modern", pronunciation: "loo-KAH", meaning: "Bringer of light", note: "Silent final 's' in standard French pronunciation" },
  { name: "Maël", gender: "Male", style: "Modern", pronunciation: "mah-EL", meaning: "Prince or chief", note: "Breton gem surging nationwide in France" },
  { name: "Théo", gender: "Male", style: "Modern", pronunciation: "tay-OH", meaning: "Divine gift", note: "Short, upbeat contemporary French pick" },
  { name: "Hugo", gender: "Male", style: "Modern", pronunciation: "oo-GOH", meaning: "Bright mind and spirit", note: "Literary charm with crisp modern energy" },
  { name: "Jules", gender: "Male", style: "Modern", pronunciation: "zhool", meaning: "Youthful", note: "Vintage revival that dominates modern nurseries" },
  { name: "Enzo", gender: "Male", style: "Modern", pronunciation: "ehn-ZOH", meaning: "Ruler of the estate", note: "Breezy southern France favorite" },
  { name: "Milo", gender: "Male", style: "Modern", pronunciation: "mee-LOH", meaning: "Merciful and dear", note: "Fresh, international-friendly French hit" },
  { name: "Soren", gender: "Male", style: "Modern", pronunciation: "soh-REN", meaning: "Stern and steadfast", note: "Minimalist modern pick popular in urban France" },
  { name: "Gabin", gender: "Male", style: "Modern", pronunciation: "gah-BAN", meaning: "From Gabium", note: "Chic retro-modern nod to classic French film" },
  { name: "Nolan", gender: "Male", style: "Modern", pronunciation: "noh-LAHN", meaning: "Noble champion", note: "Contemporary Atlantic-coast favorite" },
  { name: "Tiago", gender: "Male", style: "Modern", pronunciation: "tyah-GOH", meaning: "Supplanter", note: "Modern cosmopolitan favorite across France" },
  { name: "Léon", gender: "Male", style: "Modern", pronunciation: "lay-OHN", meaning: "Bold as a lion", note: "Trendy vintage comeback in Paris and Lyon" },

  // ── Male · Noble (15) ─────────────────────────────────────────────────────
  { name: "Armand", gender: "Male", style: "Noble", pronunciation: "ahr-MAHN", meaning: "Soldier and bold protector", note: "Evokes Cardinal Richelieu and châteaux courts" },
  { name: "Gaspard", gender: "Male", style: "Noble", pronunciation: "gahs-PAHR", meaning: "Keeper of the treasure", note: "Distinguished aristocratic revival" },
  { name: "Thibault", gender: "Male", style: "Noble", pronunciation: "tee-BOH", meaning: "Bold among the people", note: "Bears the historical aura of Counts of Champagne" },
  { name: "Amaury", gender: "Male", style: "Noble", pronunciation: "ah-moh-REE", meaning: "Industrious ruler", note: "Medieval knightly lineage name" },
  { name: "Baudouin", gender: "Male", style: "Noble", pronunciation: "boh-DWAN", meaning: "Brave friend", note: "Borne by medieval French and Flemish counts" },
  { name: "Godefroy", gender: "Male", style: "Noble", pronunciation: "goh-duh-FRWAH", meaning: "Peace of God", note: "High-medieval aristocratic sound" },
  { name: "Hippolyte", gender: "Male", style: "Noble", pronunciation: "ee-poh-LEET", meaning: "Freer of horses", note: "Classical French tragedy and salon pedigree" },
  { name: "Octave", gender: "Male", style: "Noble", pronunciation: "ohk-TAHV", meaning: "Eighth-born", note: "19th-century Parisian boulevard elegance" },
  { name: "Anselme", gender: "Male", style: "Noble", pronunciation: "ahn-SELM", meaning: "Divine helmet", note: "Rare scholarly and chivalric name" },
  { name: "Stanislas", gender: "Male", style: "Noble", pronunciation: "stah-nees-LAHS", meaning: "Glorious standing", note: "Associated with Duke Stanislas of Lorraine" },
  { name: "Charles-Édouard", gender: "Male", style: "Noble", pronunciation: "sharl ay-DWAHR", meaning: "Free man and wealthy guardian", note: "Classic aristocratic hyphenated French form" },
  { name: "Vianney", gender: "Male", style: "Noble", pronunciation: "vyah-NAY", meaning: "Lively spirit", note: "Refined traditional French family name" },
  { name: "Balthazar", gender: "Male", style: "Noble", pronunciation: "bahl-tah-ZAHR", meaning: "Protector of the king", note: "Grand theatrical and literary prestige" },
  { name: "Lancelot", gender: "Male", style: "Noble", pronunciation: "lahn-suh-LOH", meaning: "Land servant or knight", note: "Arthurian romance rooted in Old French" },
  { name: "Enguerrand", gender: "Male", style: "Noble", pronunciation: "ahn-geh-RAHN", meaning: "Raven warrior", note: "Storied feudal lordly name of Picardy" },

  // ── Female · Classic (15) ─────────────────────────────────────────────────
  { name: "Claire", gender: "Female", style: "Classic", pronunciation: "klair", meaning: "Clear, bright, and luminous", note: "Effortlessly timeless French classic" },
  { name: "Sophie", gender: "Female", style: "Classic", pronunciation: "soh-FEE", meaning: "Wisdom", note: "Graceful pan-French literary favorite" },
  { name: "Céline", gender: "Female", style: "Classic", pronunciation: "say-LEEN", meaning: "Heavenly and celestial", note: "Refined classic with crisp acute accent" },
  { name: "Élise", gender: "Female", style: "Classic", pronunciation: "ay-LEEZ", meaning: "Pledged to God", note: "Understated Parisian sophistication" },
  { name: "Margaux", gender: "Female", style: "Classic", pronunciation: "mahr-GOH", meaning: "Pearl", note: "Bordeaux-inspired spelling of Margot" },
  { name: "Juliette", gender: "Female", style: "Classic", pronunciation: "zhoo-LYET", meaning: "Youthful", note: "Romantic classic loved across every generation" },
  { name: "Colette", gender: "Female", style: "Classic", pronunciation: "koh-LET", meaning: "Victory of the people", note: "Literary charm honoring novelist Colette" },
  { name: "Amélie", gender: "Female", style: "Classic", pronunciation: "ah-may-LEE", meaning: "Industrious and striving", note: "Beloved globally via Montmartre cinema" },
  { name: "Hélène", gender: "Female", style: "Classic", pronunciation: "ay-LEN", meaning: "Shining torch", note: "Classical elegance with balanced accents" },
  { name: "Valérie", gender: "Female", style: "Classic", pronunciation: "vah-lay-REE", meaning: "Strong and valiant", note: "Classic 20th-century French staple" },
  { name: "Nathalie", gender: "Female", style: "Classic", pronunciation: "nah-tah-LEE", meaning: "Born on Christmas Day", note: "Melodic French standard" },
  { name: "Sylvie", gender: "Female", style: "Classic", pronunciation: "seel-VEE", meaning: "From the forest", note: "Poetic woodland name of classic chanson" },
  { name: "Madeleine", gender: "Female", style: "Classic", pronunciation: "mahd-LEN", meaning: "Tower of strength", note: "Proustian nostalgia and timeless grace" },
  { name: "Aurélie", gender: "Female", style: "Classic", pronunciation: "oh-ray-LEE", meaning: "Golden", note: "Radiant French classic from Latin Aurelia" },
  { name: "Delphine", gender: "Female", style: "Classic", pronunciation: "del-FEEN", meaning: "Dolphin or from Delphi", note: "Artistic, floral French elegance" },

  // ── Female · Modern (15) ──────────────────────────────────────────────────
  { name: "Chloé", gender: "Female", style: "Modern", pronunciation: "kloh-AY", meaning: "Blooming green shoot", note: "Bright, breezy contemporary staple" },
  { name: "Jade", gender: "Female", style: "Modern", pronunciation: "zhahd", meaning: "Precious green gemstone", note: "Consistent top-5 modern French girls' name" },
  { name: "Léa", gender: "Female", style: "Modern", pronunciation: "lay-AH", meaning: "Delicate or lioness", note: "Short and effortlessly melodic" },
  { name: "Manon", gender: "Female", style: "Modern", pronunciation: "mah-NOHN", meaning: "Beloved and wished-for", note: "Chic Provençal favorite with literary roots" },
  { name: "Inès", gender: "Female", style: "Modern", pronunciation: "ee-NES", meaning: "Pure and gentle", note: "Sleek, cosmopolitan Parisian favorite" },
  { name: "Zoé", gender: "Female", style: "Modern", pronunciation: "zoh-AY", meaning: "Life", note: "Sparkling modern French favorite" },
  { name: "Lina", gender: "Female", style: "Modern", pronunciation: "lee-NAH", meaning: "Tender and sunlit", note: "Fluid, multicultural modern hit in France" },
  { name: "Romy", gender: "Female", style: "Modern", pronunciation: "roh-MEE", meaning: "Dew of the sea", note: "Fashion-forward retro-modern pick" },
  { name: "Agathe", gender: "Female", style: "Modern", pronunciation: "ah-GAHT", meaning: "Good and kind-hearted", note: "Crisp revival beloved in Paris and Lyon" },
  { name: "Louna", gender: "Female", style: "Modern", pronunciation: "loo-NAH", meaning: "Moonlight", note: "Soft French phonetic spelling of Luna" },
  { name: "Maëlle", gender: "Female", style: "Modern", pronunciation: "mah-EL", meaning: "Princess or chief", note: "Breton modern classic with trema elegance" },
  { name: "Capucine", gender: "Female", style: "Modern", pronunciation: "kah-poo-SEEN", meaning: "Nasturtium flower", note: "Distinctively French botanical charm" },
  { name: "Alba", gender: "Female", style: "Modern", pronunciation: "ahl-BAH", meaning: "Dawn and bright light", note: "Fast-rising modern star across France" },
  { name: "Éléna", gender: "Female", style: "Modern", pronunciation: "ay-lay-NAH", meaning: "Sunbeam", note: "Graceful modern international favorite" },
  { name: "Salomé", gender: "Female", style: "Modern", pronunciation: "sah-loh-MAY", meaning: "Peace", note: "Artistic and poetic contemporary choice" },

  // ── Female · Noble (15) ───────────────────────────────────────────────────
  { name: "Aliénor", gender: "Female", style: "Noble", pronunciation: "ah-lyay-NOHR", meaning: "Radiant light", note: "Original Occitan name of Eleanor of Aquitaine" },
  { name: "Joséphine", gender: "Female", style: "Noble", pronunciation: "zhoh-zay-FEEN", meaning: "May God add", note: "Imperial Parisian elegance" },
  { name: "Geneviève", gender: "Female", style: "Noble", pronunciation: "zhuhn-VYEV", meaning: "Woman of the clan", note: "Patron saint of Paris; aristocratic stature" },
  { name: "Séraphine", gender: "Female", style: "Noble", pronunciation: "say-rah-FEEN", meaning: "Fiery-winged angel", note: "Luminous 19th-century salon name" },
  { name: "Éléonore", gender: "Female", style: "Noble", pronunciation: "ay-lay-oh-NOHR", meaning: "Shining compassion", note: "Royal French court classic" },
  { name: "Blanche", gender: "Female", style: "Noble", pronunciation: "blahnsh", meaning: "White and pure", note: "Name of Queen Blanche of Castile" },
  { name: "Bérengère", gender: "Female", style: "Noble", pronunciation: "bay-rahn-ZHAIR", meaning: "Bear spear", note: "Medieval Provençal and Navarrese royalty" },
  { name: "Clotilde", gender: "Female", style: "Noble", pronunciation: "kloh-TEELD", meaning: "Famous in battle", note: "First Christian queen of the Franks" },
  { name: "Aurore", gender: "Female", style: "Noble", pronunciation: "oh-ROHR", meaning: "Golden dawn", note: "Birth name of literary icon George Sand" },
  { name: "Hortense", gender: "Female", style: "Noble", pronunciation: "ohr-TAHNS", meaning: "Keeper of the garden", note: "Empire-era aristocratic distinction" },
  { name: "Constance", gender: "Female", style: "Noble", pronunciation: "kohn-STAHNS", meaning: "Steadfast and loyal", note: "Refined classical virtue name" },
  { name: "Apolline", gender: "Female", style: "Noble", pronunciation: "ah-poh-LEEN", meaning: "Dedicated to Apollo, sun & arts", note: "Chic Versailles-inspired upper-class pick" },
  { name: "Olympe", gender: "Female", style: "Noble", pronunciation: "oh-LAMP", meaning: "From Mount Olympus", note: "Evokes Enlightenment pioneer Olympe de Gouges" },
  { name: "Yseult", gender: "Female", style: "Noble", pronunciation: "ee-ZULT", meaning: "Ice ruler or fair lady", note: "Old French romance form of Isolde" },
  { name: "Marguerite", gender: "Female", style: "Noble", pronunciation: "mahr-guh-REET", meaning: "Daisy and pearl", note: "Queenly Renaissance and Belle Époque favorite" },

  // ── Unisex · Classic (10) ─────────────────────────────────────────────────
  { name: "Camille", gender: "Unisex", style: "Classic", pronunciation: "kah-MEE", meaning: "Attendant at a noble ceremony", note: "France's quintessential gender-neutral classic" },
  { name: "Dominique", gender: "Unisex", style: "Classic", pronunciation: "doh-mee-NEEK", meaning: "Belonging to the Lord", note: "Widely shared by men and women across France" },
  { name: "Claude", gender: "Unisex", style: "Classic", pronunciation: "klohd", meaning: "Enclosing or steadfast", note: "Artistic classic borne by Monet and French actresses" },
  { name: "Stéphane", gender: "Unisex", style: "Classic", pronunciation: "stay-FAHN", meaning: "Crowned with laurel", note: "Used as an epicene literary name in France" },
  { name: "Frédéric", gender: "Unisex", style: "Classic", pronunciation: "fray-day-REEK", meaning: "Peaceful ruler", note: "Classic French sound shared with Frédérique" },
  { name: "Maxime", gender: "Unisex", style: "Classic", pronunciation: "mahk-SEEM", meaning: "The greatest", note: "Crisp classic increasingly embraced as unisex" },
  { name: "Alexis", gender: "Unisex", style: "Classic", pronunciation: "ah-lek-SEE", meaning: "Defender and helper", note: "Balanced, smooth French epicene choice" },
  { name: "Valéry", gender: "Unisex", style: "Classic", pronunciation: "vah-lay-REE", meaning: "Strong and valiant", note: "Poetic classic shared across genders" },
  { name: "Cyrille", gender: "Unisex", style: "Classic", pronunciation: "see-REEL", meaning: "Lordly and noble", note: "Traditional French epicene spelling" },
  { name: "Pascal", gender: "Unisex", style: "Classic", pronunciation: "pahs-KAHL", meaning: "Born at Easter", note: "Warm intellectual classic (shared with Pascale)" },

  // ── Unisex · Modern (10) ──────────────────────────────────────────────────
  { name: "Sacha", gender: "Unisex", style: "Modern", pronunciation: "sah-SHAH", meaning: "Defender of humankind", note: "Leading modern unisex favorite in France" },
  { name: "Lou", gender: "Unisex", style: "Modern", pronunciation: "loo", meaning: "Renowned light or wolf", note: "Effortless single-syllable Parisian hit" },
  { name: "Eden", gender: "Unisex", style: "Modern", pronunciation: "ay-DEN", meaning: "Place of delight", note: "Fast-rising modern French gender-neutral pick" },
  { name: "Noa", gender: "Unisex", style: "Modern", pronunciation: "noh-AH", meaning: "Motion and calm rest", note: "Minimalist contemporary favorite" },
  { name: "Charlie", gender: "Unisex", style: "Modern", pronunciation: "shahr-LEE", meaning: "Free spirit", note: "Trendy modern unisex pick across urban France" },
  { name: "Morgan", gender: "Unisex", style: "Modern", pronunciation: "mohr-GAHN", meaning: "Sea circle or sea-born", note: "Breton heritage name used for all genders" },
  { name: "Loïs", gender: "Unisex", style: "Modern", pronunciation: "loh-EES", meaning: "Most desirable or warrior", note: "Crisp modern pick with trema accent" },
  { name: "Andrea", gender: "Unisex", style: "Modern", pronunciation: "ahn-dray-AH", meaning: "Courageous", note: "Cosmopolitan unisex favorite in southern France" },
  { name: "Swann", gender: "Unisex", style: "Modern", pronunciation: "swahn", meaning: "Graceful swan", note: "Chic Proustian modern unisex gem" },
  { name: "Élie", gender: "Unisex", style: "Modern", pronunciation: "ay-LEE", meaning: "Ascended and luminous", note: "Gentle, poetic contemporary favorite" },

  // ── Unisex · Noble (10) ───────────────────────────────────────────────────
  { name: "Alix", gender: "Unisex", style: "Noble", pronunciation: "ah-LEEKS", meaning: "Of noble kind", note: "Medieval French aristocratic unisex classic" },
  { name: "Céleste", gender: "Unisex", style: "Noble", pronunciation: "say-LEST", meaning: "Heavenly and lofty", note: "Graceful noble salon name used across genders" },
  { name: "Ange", gender: "Unisex", style: "Noble", pronunciation: "ahnzh", meaning: "Messenger or angel", note: "Historic Corsican and French noble name" },
  { name: "Hyacinthe", gender: "Unisex", style: "Noble", pronunciation: "yah-SANT", meaning: "Hyacinth jewel", note: "18th-century aristocratic court favorite" },
  { name: "Vivien", gender: "Unisex", style: "Noble", pronunciation: "vee-VYEN", meaning: "Alive and spirited", note: "Chivalric Arthurian epicene heritage" },
  { name: "Philémon", gender: "Unisex", style: "Noble", pronunciation: "fee-lay-MOHN", meaning: "Affectionate friend", note: "Classical French pastoral sophistication" },
  { name: "Amour", gender: "Unisex", style: "Noble", pronunciation: "ah-MOOR", meaning: "Devoted love", note: "Rare poetic Renaissance court name" },
  { name: "Séverin", gender: "Unisex", style: "Noble", pronunciation: "say-vuh-RAN", meaning: "Earnest and dignified", note: "Old Parisian parish and aristocratic lineage" },
  { name: "Roch", gender: "Unisex", style: "Noble", pronunciation: "rohk", meaning: "Rest or steadfast rock", note: "Distinguished southern French heritage" },
  { name: "Tristan", gender: "Unisex", style: "Noble", pronunciation: "trees-TAHN", meaning: "Bold tumult", note: "Medieval romance favorite worn across styles" },
];

export const FRENCH_SURNAMES: FrenchSurname[] = [
  // ── Classic French Surnames (20) ──────────────────────────────────────────
  { surname: "Martin", style: "Classic", pronunciation: "mahr-TAN", meaning: "Devoted to Mars, bold", region: "All of France (#1 surname)" },
  { surname: "Bernard", style: "Classic", pronunciation: "bair-NAHR", meaning: "Brave as a bear", region: "Burgundy & Rhône-Alpes" },
  { surname: "Dubois", style: "Classic", pronunciation: "doo-BWAH", meaning: "Of the woods", region: "Northern & Central France" },
  { surname: "Laurent", style: "Classic", pronunciation: "loh-RAHN", meaning: "Crowned with laurel", region: "Île-de-France & Lorraine" },
  { surname: "Moreau", style: "Classic", pronunciation: "moh-ROH", meaning: "Dark-haired", region: "Loire Valley & Poitou" },
  { surname: "Lefèvre", style: "Classic", pronunciation: "luh-FEV-ruh", meaning: "Village blacksmith", region: "Normandy & Picardy" },
  { surname: "Mercier", style: "Classic", pronunciation: "mair-SYAY", meaning: "Silk and textile merchant", region: "Lyon & Auvergne" },
  { surname: "Girard", style: "Classic", pronunciation: "zhee-RAHR", meaning: "Brave spear", region: "Dauphiné & Provence" },
  { surname: "Bonnet", style: "Classic", pronunciation: "boh-NAY", meaning: "Good-hearted or cap maker", region: "Occitanie & Massif Central" },
  { surname: "Fontaine", style: "Classic", pronunciation: "fohn-TEN", meaning: "Natural village spring", region: "Normandy & Réunion" },
  { surname: "Rousseau", style: "Classic", pronunciation: "roo-SOH", meaning: "Little red-haired one", region: "Central France" },
  { surname: "Chevalier", style: "Classic", pronunciation: "shuh-vah-LYAY", meaning: "Knight or horseman", region: "Brittany & Loire" },
  { surname: "Bouchard", style: "Classic", pronunciation: "boo-SHAHR", meaning: "Strong and resolute", region: "Anjou & Quebec" },
  { surname: "Garnier", style: "Classic", pronunciation: "gahr-NYAY", meaning: "Protecting warrior", region: "Burgundy & Franche-Comté" },
  { surname: "Lemaire", style: "Classic", pronunciation: "luh-MAIR", meaning: "Town mayor or steward", region: "Hauts-de-France" },
  { surname: "Perrin", style: "Classic", pronunciation: "peh-RAN", meaning: "Little stone (Peter)", region: "Lorraine & Vosges" },
  { surname: "Marchand", style: "Classic", pronunciation: "mahr-SHAHN", meaning: "Merchant trader", region: "Champagne & Île-de-France" },
  { surname: "Blanchard", style: "Classic", pronunciation: "blahn-SHAHR", meaning: "Fair-haired", region: "Brittany & Vendée" },
  { surname: "Gauthier", style: "Classic", pronunciation: "goh-TYAY", meaning: "Army commander", region: "Burgundy & Champagne" },
  { surname: "Fournier", style: "Classic", pronunciation: "foor-NYAY", meaning: "Master oven baker", region: "Provence & Rhône" },

  // ── Modern / Contemporary French Surnames (18) ────────────────────────────
  { surname: "Delorme", style: "Modern", pronunciation: "duh-LOHRM", meaning: "Of the elm tree", region: "Lyon & Beaujolais" },
  { surname: "Beaumont", style: "Modern", pronunciation: "boh-MOHN", meaning: "Beautiful hill", region: "Normandy & Paris" },
  { surname: "Caron", style: "Modern", pronunciation: "kah-ROHN", meaning: "Cartwright or wagon builder", region: "Picardy & Nord" },
  { surname: "Vidal", style: "Modern", pronunciation: "vee-DAHL", meaning: "Full of life", region: "Languedoc & Toulouse" },
  { surname: "Renard", style: "Modern", pronunciation: "ruh-NAHR", meaning: "Clever fox", region: "Champagne & Paris" },
  { surname: "Dufour", style: "Modern", pronunciation: "doo-FOOR", meaning: "By the communal bakehouse", region: "Savoie & Nord" },
  { surname: "Picard", style: "Modern", pronunciation: "pee-KAHR", meaning: "Native of Picardy", region: "Northern France" },
  { surname: "Lacroix", style: "Modern", pronunciation: "lah-KRWAH", meaning: "By the stone cross", region: "Auvergne & Nouvelle-Aquitaine" },
  { surname: "Clément", style: "Modern", pronunciation: "klay-MAHN", meaning: "Merciful and gentle", region: "Île-de-France & Provence" },
  { surname: "Rivière", style: "Modern", pronunciation: "ree-VYAIR", meaning: "Riverside dweller", region: "Loire & Aquitaine" },
  { surname: "Fabre", style: "Modern", pronunciation: "FAHB-ruh", meaning: "Southern French smith", region: "Occitanie & Provence" },
  { surname: "Collin", style: "Modern", pronunciation: "koh-LAN", meaning: "People's victory", region: "Lorraine & Brittany" },
  { surname: "Arnaud", style: "Modern", pronunciation: "ahr-NOH", meaning: "Eagle power", region: "Provence & Alps" },
  { surname: "Valette", style: "Modern", pronunciation: "vah-LET", meaning: "Little green valley", region: "Aveyron & Auvergne" },
  { surname: "Sorel", style: "Modern", pronunciation: "soh-REL", meaning: "Reddish-gold hair", region: "Normandy & Paris" },
  { surname: "Roche", style: "Modern", pronunciation: "rohsh", meaning: "Rocky cliff", region: "Massif Central & Rhône" },
  { surname: "Ménard", style: "Modern", pronunciation: "may-NAHR", meaning: "Strong and hardy", region: "Loire & Brittany" },
  { surname: "Tanguy", style: "Modern", pronunciation: "tahn-GEE", meaning: "Fire warrior", region: "Brittany" },

  // ── Noble French Particule Surnames (18) ──────────────────────────────────
  { surname: "de Montclair", style: "Noble", pronunciation: "duh mohn-KLAIR", meaning: "Of the bright mountain", region: "Historic mountain estate" },
  { surname: "de Beaumont", style: "Noble", pronunciation: "duh boh-MOHN", meaning: "Of the fair peak", region: "Normandy & Île-de-France" },
  { surname: "de Valois", style: "Noble", pronunciation: "duh vah-LWAH", meaning: "Of the Valois valley", region: "Royal dynasty of France" },
  { surname: "de Saint-Clair", style: "Noble", pronunciation: "duh san-KLAIR", meaning: "Of the clear sanctuary", region: "Norman nobility" },
  { surname: "de la Roche", style: "Noble", pronunciation: "duh lah ROHSH", meaning: "Of the citadel rock", region: "Poitou & Burgundy" },
  { surname: "d'Aubigné", style: "Noble", pronunciation: "doh-bee-NYAY", meaning: "Of the white estate", region: "Saintonge & Loire" },
  { surname: "de Varennes", style: "Noble", pronunciation: "duh vah-REN", meaning: "Of the royal hunting preserve", region: "Champagne & Lorraine" },
  { surname: "de Courtenay", style: "Noble", pronunciation: "duh koor-tuh-NAY", meaning: "Of the short domain", region: "Capetian noble branch" },
  { surname: "de Castelnau", style: "Noble", pronunciation: "duh kahs-tel-NOH", meaning: "Of the new castle", region: "Gascony & Languedoc" },
  { surname: "du Lac", style: "Noble", pronunciation: "doo LAHK", meaning: "Of the lake", region: "Arthurian & southern estates" },
  { surname: "de Montmorency", style: "Noble", pronunciation: "duh mohn-moh-rahn-SEE", meaning: "Of the hillside manor", region: "Ancient Paris barony" },
  { surname: "de Chabannes", style: "Noble", pronunciation: "duh shah-BAHN", meaning: "Of the highland lodge", region: "Limousin & Auvergne" },
  { surname: "d'Orléans", style: "Noble", pronunciation: "dohr-lay-AHN", meaning: "Of the golden city", region: "Loire royal duchy" },
  { surname: "de Villars", style: "Noble", pronunciation: "duh vee-LAHR", meaning: "Of the country manor", region: "Lyon & Provence" },
  { surname: "de Sévigné", style: "Noble", pronunciation: "duh say-vee-NYAY", meaning: "Of the Breton domain", region: "Brittany & Paris salons" },
  { surname: "de La Fayette", style: "Noble", pronunciation: "duh lah fah-YET", meaning: "Of the little beech grove", region: "Auvergne nobility" },
  { surname: "de Bellecour", style: "Noble", pronunciation: "duh bel-KOOR", meaning: "Of the fair courtyard", region: "Lyon & Savoy" },
  { surname: "de Clairvaux", style: "Noble", pronunciation: "duh klair-VOH", meaning: "Of the clear valley", region: "Champagne & Burgundy" },
];

export interface FrenchFilterOptions {
  gender: FrenchGender | "all";
  style: FrenchStyle | "all";
  includeSurname: boolean;
}

function deterministicSurnameFor(
  given: FrenchGivenName,
  surnamePool: FrenchSurname[],
  variantIndex: number,
): FrenchSurname {
  let hash = 0;
  for (let i = 0; i < given.name.length; i++) {
    hash = (hash * 31 + given.name.charCodeAt(i)) >>> 0;
  }
  return surnamePool[(hash + variantIndex * 7) % surnamePool.length];
}

export function buildFrenchNamePool(filters: FrenchFilterOptions): FrenchNameEntry[] {
  const givenPool = FRENCH_GIVEN_NAMES.filter((g) => {
    if (filters.gender !== "all" && g.gender !== filters.gender) return false;
    if (filters.style !== "all" && g.style !== filters.style) return false;
    return true;
  });

  if (!filters.includeSurname) {
    return givenPool.map((g) => ({
      id: `fr-first-${g.name.toLowerCase()}-${g.gender.toLowerCase()}-${g.style.toLowerCase()}`,
      fullName: g.name,
      firstName: g.name,
      lastName: "",
      gender: g.gender,
      style: g.style,
      pronunciation: g.pronunciation,
      firstPronunciation: g.pronunciation,
      firstMeaning: g.meaning,
      surnameMeaning: "",
      regionNote: g.note,
    }));
  }

  const entries: FrenchNameEntry[] = [];
  for (const g of givenPool) {
    const matchingSurnames = FRENCH_SURNAMES.filter((s) => s.style === g.style);
    const pool = matchingSurnames.length > 0 ? matchingSurnames : FRENCH_SURNAMES;
    for (let v = 0; v < 3; v++) {
      const s = deterministicSurnameFor(g, pool, v);
      const fullName = `${g.name} ${s.surname}`;
      entries.push({
        id: `fr-${g.name}-${s.surname}-${g.gender}`
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-"),
        fullName,
        firstName: g.name,
        lastName: s.surname,
        gender: g.gender,
        style: g.style,
        pronunciation: `${g.pronunciation} ${s.pronunciation}`,
        firstPronunciation: g.pronunciation,
        firstMeaning: g.meaning,
        surnameMeaning: s.meaning,
        regionNote: `${g.note} · ${s.region}`,
      });
    }
  }
  return entries;
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function drawFrenchNames(
  pool: FrenchNameEntry[],
  count: number,
  usedIds: string[],
  noRepeat: boolean,
  rng: () => number = Math.random,
): { drawn: FrenchNameEntry[]; nextUsed: string[]; reshuffled: boolean } {
  if (pool.length === 0) {
    return { drawn: [], nextUsed: usedIds, reshuffled: false };
  }
  const target = Math.max(1, Math.min(10, count, pool.length));

  const pickDistinctFirstNames = (candidates: FrenchNameEntry[], n: number): FrenchNameEntry[] => {
    const shuffled = shuffleWithRng(candidates, rng);
    const picked: FrenchNameEntry[] = [];
    const seenFirst = new Set<string>();
    for (const item of shuffled) {
      if (picked.length >= n) break;
      if (!seenFirst.has(item.firstName)) {
        seenFirst.add(item.firstName);
        picked.push(item);
      }
    }
    if (picked.length < n) {
      const pickedIds = new Set(picked.map((p) => p.id));
      for (const item of shuffled) {
        if (picked.length >= n) break;
        if (!pickedIds.has(item.id)) {
          pickedIds.add(item.id);
          picked.push(item);
        }
      }
    }
    return picked;
  };

  if (!noRepeat) {
    const drawn = pickDistinctFirstNames(pool, target);
    return { drawn, nextUsed: usedIds, reshuffled: false };
  }

  const usedSet = new Set(usedIds);
  const available = pool.filter((item) => !usedSet.has(item.id));
  if (available.length >= target) {
    const drawn = pickDistinctFirstNames(available, target);
    return {
      drawn,
      nextUsed: [...usedIds, ...drawn.map((d) => d.id)],
      reshuffled: false,
    };
  }

  const firstPart = pickDistinctFirstNames(available, available.length);
  const pickedIds = new Set(firstPart.map((d) => d.id));
  const refill = pickDistinctFirstNames(
    pool.filter((item) => !pickedIds.has(item.id)),
    target - firstPart.length,
  );
  const drawn = [...firstPart, ...refill];
  const poolIdSet = new Set(pool.map((p) => p.id));
  const retainedOtherIds = usedIds.filter((id) => !poolIdSet.has(id));
  return {
    drawn,
    nextUsed: [...retainedOtherIds, ...drawn.map((d) => d.id)],
    reshuffled: true,
  };
}

export function formatFrenchNamesCopyText(items: FrenchNameEntry[]): string {
  return items
    .map((item) =>
      item.lastName
        ? `${item.fullName} [${item.pronunciation}] — ${item.firstName}: ${item.firstMeaning}; ${item.lastName}: ${item.surnameMeaning}`
        : `${item.fullName} [${item.pronunciation}] — ${item.firstMeaning}`,
    )
    .join("\n");
}
