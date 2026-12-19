// Build share cards (1200×630 JPEG) and page hero banners (WebP) for the
// random generator pages. Backgrounds are ChatGPT-made illustrations with an
// empty left side; all text is rendered here in HTML (never drawn by the
// image model) and captured with headless Chrome.
//
// Usage: node scripts/og/render-generator-og.mjs <dir with rt-og-<id>.png> [id ...]
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "../..");
const [srcDir, ...only] = process.argv.slice(2);
if (!srcDir) throw new Error("usage: render-generator-og.mjs <source dir> [id ...]");
const data = (f) => JSON.parse(readFileSync(join(root, "src/data/generators", f), "utf8"));
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const animals = data("animals.json"), lastNames = data("lastNames.json"), words = data("wordsEn.json"), wordsEs = data("wordsEs.json");
const dnd = data("dndNames.json"), viking = data("vikingNames.json"), chars = data("characterNames.json"), traits = data("characterTraits.json");
const gnome = data("gnomeNames.json"), foods = data("foods.json"), jp = data("japaneseNames.json"), team = data("teamWords.json");
const by = (list, key, value) => list.find((x) => x[key] === value) ?? list[0];

// Example chips use real entries from the banks so the card shows actual output.
const CARDS = [
  { id: "team", slug: "random-team-generator", title: "Random Team & Group Generator", line: "Fair, balanced teams in one click", chips: ["Team 1 · Ava, Diego, Finn", "Team 2 · Ben, Chloe, Hiro", `${team.adjectives[0].en} ${team.nouns[0].en}`] },
  { id: "team", slug: "es-generador-de-equipos-aleatorios", lang: "es", title: "Generador de Equipos y Grupos Aleatorios", line: "Equipos justos y equilibrados en un clic", chips: ["Equipo 1 · Ana, Diego, Félix", "Equipo 2 · Bruno, Carla, Hugo", `${team.nouns[0].es} ${team.adjectives[0].es[team.nouns[0].g]}`] },
  { id: "animal", slug: "random-animal-generator", title: "Random Animal Generator", line: "383 animals with pictures & fun facts", chips: ["axolotl", "red-fox", "narwhal"].map((id) => by(animals, "id", id).en) },
  { id: "animal", slug: "es-generador-de-animales-aleatorios", lang: "es", title: "Generador de Animales Aleatorios", line: "383 animales con dibujo y dato curioso", chips: ["axolotl", "red-fox", "narwhal"].map((id) => by(animals, "id", id).es) },
  { id: "lastname", slug: "last-name-generator", title: "Last Name Generator", line: "Real surnames from 22 cultures, with meanings", chips: [["Murphy", "Irish"], ["Tanaka", "Japanese"], ["Rossi", "Italian"]].map(([n, o]) => `${by(lastNames, "name", n).name} · ${o}`) },
  { id: "lastname", slug: "es-generador-de-apellidos", lang: "es", title: "Generador de Apellidos", line: "Apellidos reales de 22 culturas, con significado", chips: [["Murphy", "Irlandés"], ["Tanaka", "Japonés"], ["Rossi", "Italiano"]].map(([n, o]) => `${n} · ${o}`) },
  { id: "dnd", slug: "dnd-name-generator", title: "D&D Name Generator", line: "Fantasy names by race & gender", chips: ["elf", "dwarf", "tiefling"].map((r) => { const f = dnd.first.find((x) => x.race === r); const fam = dnd.family.find((x) => x.race === r); return `${f.name} ${fam.name}`; }) },
  { id: "viking", slug: "viking-name-generator", title: "Viking Name Generator", line: "Old Norse names, patronymics & bynames", chips: [`${by(viking.names, "ascii", "Bjorn").ascii} Haraldsson ${viking.bynames[0].text}`, `${by(viking.names, "ascii", "Sigrid").ascii} Haraldsdottir`, `${by(viking.names, "ascii", "Ragnar").ascii} ${viking.bynames.find((b) => b.text.startsWith("the")).text}`] },
  { id: "charactername", slug: "character-name-generator", title: "Character Name Generator", line: "Names for fantasy, sci-fi, modern & historical stories", chips: ["fantasy", "scifi", "modern"].map((g, i) => { const f = chars.first.filter((x) => x.genres.includes(g) && x.genres.length === 1); const l = chars.last.filter((x) => x.genres.includes(g) && x.genres.length === 1); return `${f[i * 3 % f.length].name} ${l[i * 2 % l.length].name}`; }) },
  { id: "character", slug: "random-character-generator", title: "Random Character Generator", line: "Name, personality, motivation & a secret", chips: [traits.occupation[0], traits.personality[0], [...traits.secret].sort((a, b) => a.length - b.length)[0]] },
  { id: "gnome", slug: "gnome-name-generator", title: "Gnome Name Generator", line: "Gnome names, nicknames & clan names", chips: [0, 1, 2].map((i) => `${gnome.first[i * 7].name} "${gnome.nicknames[i * 5].name}" ${gnome.clans[i * 3].name}`) },
  { id: "food", slug: "random-food-generator", title: "Random Food Generator", line: "What should I eat today? 391 real dishes", chips: ["pad-thai", "shakshuka", "chicken-adobo"].map((id) => by(foods, "id", id).name) },
  { id: "letter", slug: "random-letter-generator", title: "Random Letter Generator", line: "Pick a letter A–Z, no repeats", chips: ["K · Kilo", "M · Mike", "S · Sierra"] },
  { id: "word", slug: "random-word-generator", title: "Random Word Generator", line: "Nouns, verbs & adjectives by difficulty", chips: ["lighthouse", "giraffe", "ephemeral"].map((w) => by(words, "w", w).w) },
  { id: "word", slug: "es-generador-de-palabras-aleatorias", lang: "es", title: "Generador de Palabras Aleatorias", line: "Sustantivos, verbos y adjetivos por dificultad", chips: ["mariposa", "paraguas", "efímero"].map((w) => by(wordsEs, "w", w).w) },
  { id: "japanese", slug: "japanese-name-generator", title: "Japanese Name Generator", line: "Kanji, kana, romaji & meanings", chips: [["Haruto", "Tanaka"], ["Yui", "Sato"], ["Ren", "Kurosawa"]].map(([g, f]) => { const gg = jp.given.find((x) => x.romaji === g) ?? jp.given[0]; const ff = jp.family.find((x) => x.romaji === f) ?? jp.family[0]; return `${ff.kanji}${gg.kanji} · ${gg.romaji} ${ff.romaji}`; }) },
  { id: "color", slug: "random-color-generator", title: "Random Color Generator", line: "HEX, RGB & HSL palettes — lock & copy", chips: ["#F98743", "#39ABBC", "#AADE68"], swatches: true },
  // My 9 pages: no illustration, a code-drawn 3×3 mosaic (real covers are not site art).
  { id: "my9", slug: "my-9-albums", title: "My 9 Albums", line: "Your 3×3 album grid — free, no watermark", chips: ["Search any album", "Tap 9 covers", "Download PNG"], mosaic: true },
  { id: "games-that-shaped-me", slug: "games-that-shaped-me", title: "Games That Shaped Me", line: "Your 3×3 favorite games grid — free", chips: ["Console, PC & retro", "Tap 9 covers", "Download PNG"], heading: ["Games That", "Shaped Me"] },
  { id: "my9", slug: "my-9-movies", title: "My 9 Movies", line: "Your 3×3 favorite movies grid — free", chips: ["Search any film", "Tap 9 posters", "Square or story PNG"], mosaic: true },
  { id: "my9", slug: "my-9-books", title: "My 9 Books", line: "Your 3×3 favorite books grid — free", chips: ["Search any book", "Tap 9 covers", "Square or story PNG"], mosaic: true },
  { id: "my9", slug: "my-9-anime", title: "My 9 Anime", line: "Your 3×3 favorite anime grid — free", chips: ["Series & films", "Tap 9 posters", "Download PNG"], mosaic: true },
  { id: "my9", slug: "my-9-songs", title: "My 9 Songs", line: "Your 3×3 favorite songs grid — free", chips: ["Search any track", "Tap 9 songs", "Square or story PNG"], mosaic: true },
  { id: "my9", slug: "my-9-artists", title: "My 9 Artists", line: "Your 3×3 favorite artists grid — free", chips: ["Singers, bands, rappers", "Tap 9 photos", "Download PNG"], mosaic: true },
  { id: "my9", slug: "my-9-shows", title: "My 9 Shows", line: "Your 3×3 favorite TV shows grid — free", chips: ["Search any series", "Tap 9 posters", "Square or story PNG"], mosaic: true },
  { id: "my9", slug: "my-9-manga", title: "My 9 Manga", line: "Your 3×3 favorite manga grid — free", chips: ["Manga & manhwa", "Tap 9 covers", "Download PNG"], mosaic: true },
  { id: "my9", slug: "my-9-characters", title: "My 9 Characters", line: "Your 3×3 favorite characters grid — free", chips: ["Anime & manga characters", "Tap 9 pictures", "Download PNG"], mosaic: true },
  { id: "my9", slug: "my-9-grid", title: "My 9 Grid Maker", line: "Any 9 pictures in one 3×3 image", chips: ["Movies, books, foods…", "Stays in your browser", "No watermark"], mosaic: true },
  // Citation generators: a code-drawn reference-list card (real example entries).
  { id: "cite", slug: "apa-citation-generator", title: "APA Citation Generator", line: "APA 7 references & a full reference page", chips: ["Paste many DOIs at once", "(Desmond, 2012, p. 95)", "Download for Word"],
    paper: ["Desmond, M. (2012). Eviction and the reproduction of urban poverty. <i>American Journal of Sociology, 118</i>(1), 88–133.", "Innocente, N., &amp; Baker, J. (2018). The sociology teaching fellowship. <i>Teaching Sociology, 46</i>(4), 335–345."] },
  { id: "movie", slug: "random-movie-generator", title: "Random Movie Generator", line: "What should I watch? Pick by genre & decade", chips: ["705 movies, 1950–2025", "3 similar picks", "Netflix & Apple originals"],
    paper: ["<b>Klaus</b> (2019) · animation · 96 min", "<b>Harold and Maude</b> (1971) · comedy · 91 min", "<b>The Hurt Locker</b> (2008) · war · 131 min", "<b>Independence Day</b> (1996) · sci-fi · 145 min", "<b>All About Eve</b> (1950) · drama · 138 min"], paperTitle: "Tonight's picks" },
  { id: "wutang", slug: "wu-tang-name-generator", title: "Wu-Tang Name Generator", line: "What's your Wu-Tang name? Same name, same result", chips: ["Type your name", "Random mode", "Share card PNG"],
    paper: ["Alex → <b>Patient Tiger</b>", "Maria → <b>Eastern Griffin</b>", "Jordan → <b>Deadly Storyteller</b>", "Sam → <b>Mythic Baker</b>", "Priya → <b>Lurking Codebreaker</b>"], paperTitle: "Wu-Tang names" },
  { id: "cite", slug: "asa-citation-generator", title: "ASA Citation Generator", line: "ASA 7th edition — from a DOI, ISBN or URL", chips: ["References list", "(Desmond 2012:95)", "Copy with italics"],
    paper: ["Desmond, Matthew. 2012. “Eviction and the Reproduction of Urban Poverty.” <i>American Journal of Sociology</i> 118(1):88–133.", "Innocente, Nathan, and Jayne Baker. 2018. “The Sociology Teaching Fellowship.” <i>Teaching Sociology</i> 46(4):335–345."] },
  { id: "cite", slug: "acs-citation-generator", title: "ACS Citation Generator", line: "Numbered ACS references & bibliography", chips: ["Bold year, italic volume", "Superscript numbers", "DOI lookup"],
    paper: ["(1) Marucho, M.; Kelley, C. T.; Pettitt, B. M. Solutions of the Optimized Closure Integral Equation Theory. <i>J. Chem. Theory Comput.</i> <b>2008</b>, <i>4</i> (3), 385–396.", "(2) Chen, Z. Graphical Representation of Hückel Molecular Orbitals. <i>J. Chem. Educ.</i> <b>2020</b>, <i>97</i> (2), 448–456."] },
  { id: "cite", slug: "chicago-citation-generator", title: "Chicago Citation Generator", line: "18th edition — notes, bibliography, author-date", chips: ["Footnotes & short notes", "Bibliography", "Author-date"],
    paper: ["Desmond, Matthew. <i>Evicted: Poverty and Profit in the American City</i>. Crown, 2016.", "Desmond, Matthew. “Eviction and the Reproduction of Urban Poverty.” <i>American Journal of Sociology</i> 118, no. 1 (2012): 88–133."] },
  { id: "vancouver", slug: "vancouver-citation-generator", title: "Vancouver Citation Generator", line: "ICMJE / NLM references from a PMID or DOI", chips: ["PMID & DOI autofill", "Numbered reference list", "Six authors, then et al."],
    paper: ["Halpern SD, Ubel PA, Caplan AL. Solid-organ transplantation in HIV-infected patients. N Engl J Med. 2002 Jul 25;347(4):284-7.", "World Health Organization. Diabetes [Internet]. Geneva: World Health Organization; 2024 Nov 14 [cited 2026 Oct 28]. Available from: https://www.who.int/news-room/fact-sheets/detail/diabetes"], paperTitle: "References" },
  // Random generator matrix batch 1 (2026-10-28): code-drawn cards, no illustration needed.
  { id: "g1", slug: "wheel-of-names", title: "Wheel of Names", line: "Spin a wheel of your own names", chips: ["Paste your names", "Remove the winner", "Shareable link"],
    paper: ["Ava", "Ben", "<b>✓ Chloe</b>", "Diego", "Emma", "Finn"], paperTitle: "Winner" },
  { id: "g1", slug: "random-number-generator", title: "Random Number Generator", line: "Any range, one tap", chips: ["1–100 presets", "Dice and coin ranges", "Up to 1,000"],
    paper: ["<b>47</b>", "3", "92", "18", "66", "5"], paperTitle: "Numbers" },
  { id: "g1", slug: "random-name-generator", title: "Random Name Generator", line: "680 first names, 24 nationalities", chips: ["Gender filter", "Origin filter", "Classic or modern"],
    paper: ["Sofia Rossi", "Kenji Sato", "<b>Amara Okafor</b>", "Lars Nilsson", "Priya Nair"], paperTitle: "Names" },
  { id: "g1", slug: "fantasy-name-generator", title: "Fantasy Name Generator", line: "Elves, dwarves, orcs and more", chips: ["14 races", "First or full names", "Copy in one tap"],
    paper: ["Aelindra Moonwhisper", "<b>Thorin Ironvale</b>", "Grukk Bonecleaver", "Pip Brambletoe"], paperTitle: "Names" },
  { id: "g1", slug: "random-country-generator", title: "Random Country Generator", line: "195 real countries with flags", chips: ["Filter by continent", "Filter by size", "Capital shown"],
    paper: ["🇯🇵 <b>Japan</b> · Tokyo", "🇧🇷 Brazil · Brasília", "🇰🇪 Kenya · Nairobi", "🇳🇴 Norway · Oslo"], paperTitle: "Country" },
  { id: "g1", slug: "flip-a-coin", title: "Flip a Coin", line: "Heads or tails, 1 to 10 coins", chips: ["Fair 50/50", "Streak counter", "Heads and tails totals"],
    paper: ["<b>Heads</b>", "Tails", "Heads", "Heads", "Tails"], paperTitle: "Flips" },
  { id: "toss", slug: "toss-a-coin", title: "Toss a Coin", line: "Call it, best of 3 to 7, cricket toss", chips: ["Call heads or tails", "Best of 3, 5 or 7", "All-time stats"],
    paper: ["You called <b>Heads</b>", "Coin: <b>Heads</b> — you win the toss", "Bat or bowl?", "Series: Heads 2 – 1 Tails"], paperTitle: "Toss" },
  { id: "headstails", slug: "heads-or-tails", title: "Heads or Tails", line: "Flip, keep score, see your streaks", chips: ["Best-of-N series", "Streak counter", "Copy your result"],
    paper: ["<b>Heads</b>", "Tails", "Heads", "Tails", "<b>Heads</b> wins best of 5, 3–2"], paperTitle: "Flips" },
  { id: "picker", slug: "picker-wheel", title: "Picker Wheel", line: "Pick a name or a choice — lists saved in your browser", chips: ["Saved lists", "Remove the winner", "Shareable link"],
    paper: ["Pizza", "Tacos", "✓ <b>Sushi</b>", "Burgers", "Curry"], paperTitle: "Winner" },
  { id: "picker", slug: "food-wheel", title: "Food Wheel", line: "Spin to decide what to eat tonight", chips: ["12 starter dishes", "Your own list", "Weights and no repeats"], paper: ["Pizza", "Tacos", "✓ <b>Ramen</b>", "Curry", "Dumplings"], paperTitle: "Winner" },
  { id: "picker", slug: "name-wheel", title: "Name Wheel", line: "Paste names, spin, share the link", chips: ["Paste or import CSV", "Weights", "Spin history"], paper: ["Alex", "Blake", "✓ <b>Casey</b>", "Dana", "Ellis"], paperTitle: "Winner" },
  { id: "picker", slug: "spin-the-wheel-custom", title: "Spin the Wheel Custom", line: "Your entries, your odds, your wheel", chips: ["Import CSV or TXT", "Per-entry weights", "Share by link"], paper: ["Movie night", "Board games", "✓ <b>Karaoke</b>", "Picnic", "Walk"], paperTitle: "Winner" },
  { id: "picker", slug: "random-wheel", title: "Random Wheel", line: "A fair random spin: numbers or anything", chips: ["1 to 12 to start", "Edit to any list", "No repeats option"], paper: ["3", "7", "✓ <b>11</b>", "4", "9"], paperTitle: "Winner" },
  { id: "picker", slug: "classroom-name-picker-wheel", title: "Classroom Name Picker Wheel", line: "Call on students fairly, one turn each", chips: ["No repeats by default", "Import a class roll", "Saved in your browser"], paper: ["Student 1", "Student 2", "✓ <b>Student 3</b>", "Student 4", "Student 5"], paperTitle: "Winner" },
  { id: "picker", slug: "raffle-wheel", title: "Raffle Wheel", line: "Draw giveaway winners, one prize per spin", chips: ["No repeat winners", "Extra tickets via weights", "Shareable entry list"], paper: ["Ticket 101", "Ticket 102", "✓ <b>Ticket 107</b>", "Ticket 104", "Ticket 109"], paperTitle: "Winner" },
  { id: "g1", slug: "dice-roller", title: "Dice Roller", line: "d4 to d100, with modifiers", chips: ["1 to 10 dice", "Modifier +/-", "Roll history"],
    paper: ["2d6+3 = <b>14</b>", "1d20 = 17", "3d8 = 13", "1d100 = 62"], paperTitle: "Rolls" },
  { id: "bingo", slug: "bingo-card-generator", title: "Bingo Card Generator", line: "Printable templates, Christmas to 1–75", chips: ["🎄 Christmas bingo", "100 unique cards", "Print 1, 2 or 4 per page"] },
  { id: "g1", slug: "yes-or-no-wheel", title: "Yes or No Wheel", line: "Spin for yes, no or maybe", chips: ["Yes / No", "Yes / No / Maybe", "Running tally"],
    paper: ["Should I go? → <b>Yes</b>", "Order dessert? → Maybe", "Text them? → No"], paperTitle: "Answers" },
  { id: "g1", slug: "random-city-generator", title: "Random City Generator", line: "339 real cities in 176 countries", chips: ["Filter by continent", "Capitals only", "Pick by country"],
    paper: ["<b>Lisbon</b> · Portugal", "Osaka · Japan", "Cusco · Peru", "Perth · Australia"], paperTitle: "Cities" },
  { id: "g1", slug: "random-sentence-generator", title: "Random Sentence Generator", line: "Everyday, funny, story and questions", chips: ["21 templates", "Over 500,000 results", "Share a link"],
    paper: ["The sleepy dragon <b>borrowed my umbrella</b>.", "Where did you park the boat?", "Rain tapped on the lighthouse."], paperTitle: "Sentences" },
  { id: "g1", slug: "random-noun-generator", title: "Random Noun Generator", line: "789 nouns by level and letter", chips: ["Level filter", "Length filter", "Starting letter"],
    paper: ["<b>lantern</b>", "bridge", "pepper", "ladder", "glacier"], paperTitle: "Nouns" },
  { id: "g1", slug: "random-emoji-generator", title: "Random Emoji Generator", line: "794 emoji, tap to copy", chips: ["8 categories", "1 to 20 at once", "No repeats"],
    paper: ["🦊 🍜 🚀", "🎸 🌵 🧁", "🐙 🏔️ 🎈"], paperTitle: "Emoji" },
  { id: "adoptme", slug: "adopt-me-font-generator", title: "Adopt Me Font Generator", line: "Preppy & bubble fonts to copy — plus a bubble PNG", chips: ["17 copy & paste styles", "Cute frames ʚ ɞ", "Transparent PNG"],
    paper: ["ʚ α∂σρт мє ɞ", "Ⓢⓗⓐⓓⓞⓦ Ⓓⓡⓐⓖⓞⓝ", "₊˚⊹♡ ꜰʀᴏꜱᴛ ꜰᴜʀʏ ♡⊹˚₊", "𝓜𝓮𝓰𝓪 𝓝𝓮𝓸𝓷", "🐾 𝒸𝓊𝓉𝒾ℯ 𝓅𝒾ℯ 🐾"], paperTitle: "Copy & paste" },
  // 2026-12-12 Chinese / Korean name generators (paper cards, no background art).
  { id: "names", slug: "chinese-name-generator", title: "Chinese Name Generator", line: "Your name in Chinese, with pinyin & meaning", chips: ["Same name, same result", "Hear it read aloud", "Tan → 陈 surname table"],
    paper: ["<b>陈丽娜</b> · Chén Lìnà", "林嘉文 · Lín Jiāwén", "王思雅 · Wáng Sīyǎ", "黄博远 · Huáng Bóyuǎn"], paperTitle: "Chinese names" },
  { id: "names", slug: "korean-name-generator", title: "Korean Name Generator", line: "Hangul, romanization & meanings", chips: ["Type your name", "Filter by meaning", "Hear it read aloud"],
    paper: ["<b>김민준</b> · Kim Min-jun", "이서연 · Lee Seo-yeon", "박지우 · Park Ji-woo", "최하은 · Choi Ha-eun"], paperTitle: "Korean names" },
  // 2026-12-01 date ideas cluster (paper cards, no background art).
  { id: "dates", slug: "date-ideas-generator", title: "Date Ideas Generator", line: "111 date ideas by budget, with a plan to send", chips: ["Free to splurge", "Couple · double · group", "Date idea of the day"],
    paper: ["<b>Golden-hour walk</b> — Free · Outdoors", "<b>Blind taste test</b> — Under $20 · At home", "<b>Pottery class</b> — $90+ · Indoors", "<b>Mini golf</b> — About $25 · Outdoors", "<b>Stargazing picnic</b> — Free · Outdoors"], paperTitle: "Admit two" },
  { id: "dates", slug: "double-date-ideas", title: "Double Date Ideas", line: "Couples vs couples, with the plan split", chips: ["90 ideas", "Cheap & at home", "Couple A / Couple B jobs"],
    paper: ["<b>Couples cook-off</b> — blind tasting", "<b>Escape room</b> — one hour, four brains", "<b>Bowling with dares</b>", "<b>Game show night</b> — at home", "<b>Progressive dinner</b> — 3 courses, 2 homes"], paperTitle: "Admit four" },
  { id: "dates", slug: "group-date-ideas", title: "Group Date Ideas", line: "For adults & teens — everyone gets a job", chips: ["Adults or teens", "Cheap group dates", "Split the plan"],
    paper: ["<b>City scavenger hunt</b> — Free", "<b>Murder mystery dinner</b> — at home", "<b>Laser tag</b> — teams", "<b>Themed potluck</b> — Under $20", "<b>Cabin weekend</b> — split the cost"], paperTitle: "Admit the crew" },
  { id: "dates", slug: "cheap-date-ideas", title: "Cheap Date Ideas", line: "Free & under $20, with a plan", chips: ["19 free dates", "Under $10 / $20", "At home or out"],
    paper: ["<b>Stargazing picnic</b> — Free", "<b>Blanket fort movie night</b> — Free", "<b>Farmers market challenge</b> — $20", "<b>Library book swap</b> — Free", "<b>Breakfast for dinner</b> — Under $10"], paperTitle: "Under $20" },
  { id: "dates", slug: "date-night-generator", title: "Date Night Generator", line: "Roll the plan, the food and a twist", chips: ["Night in or out", "Lock & re-roll", "Send the plan"],
    paper: ["🎟️ <b>The plan</b> — Blanket fort movie night", "🍝 <b>The food</b> — Build-your-own taco bar", "✨ <b>The twist</b> — Phones in a drawer all night", "💸 Rough cost: Under $20"], paperTitle: "Tonight" },
  // 2026-12-02 Friends Wrapped.
  { id: "wrapped", slug: "friends-wrapped", title: "Friends Wrapped Ideas", line: "What to put on every slide", chips: ["11 slide categories", "16 awards for your friends", "20 questions for the group chat"],
    paper: ["🎉 <b>112</b> hangouts · <b>18.4K</b> messages", "🛋️ <b>Group Therapist</b> — Priya", "👻 <b>Group Chat Ghost</b> — Sam", "🎧 Song of the year — <b>APT.</b>", "🐸 We are <b>The Meme Economy</b>"], paperTitle: "Apartment 4B · 2026 Wrapped" },
  // 2026-12-04 holiday generators.
  { id: "paladin-name-generator", slug: "paladin-name-generator", title: "Paladin Name Generator", line: "Oath, order, motto and lore", chips: ["Devotion · Human", "Guardian · Dwarf", "Oathbreaker · Tiefling"], heading: ["Paladin Name", "Generator"] },
  { id: "dnd-character-generator", slug: "dnd-character-generator", title: "D&D Character Generator", line: "Level-1 sheets and parties of four", chips: ["4d6 drop lowest", "Standard array", "27-point buy"], heading: ["D&D Character", "Generator"] },
  { id: "random-string-generator", slug: "random-string-generator", title: "Random String Generator", line: "Browser-generated tokens, UUIDs and passwords", chips: ["Hex", "UUID v4", "API keys"], heading: ["Random String", "Generator"] },
  { id: "pixel-font-generator", slug: "pixel-font-generator", title: "Pixel Font Generator", line: "Original bitmap PNGs and blocky Unicode text", chips: ["Classic 5×7", "Tiny 3×5", "Transparent PNG"], heading: ["Pixel Font", "Generator"] },
  { id: "small-caps-generator", slug: "small-caps-generator", title: "Small Caps Generator", line: "Case-aware Unicode small caps", chips: ["Small Caps", "Title Small Caps", "Tiny Superscript"], heading: ["Small Caps", "Generator"] },
  { id: "xmas", slug: "christmas-name-generator", title: "Christmas Name Generator", line: "Funny names, codenames & reindeer", chips: ["4 name styles", "Secret Santa gift-tag names", "Birth-month name chart"],
    paper: ["😂 <b>Figgy Snowpants</b>", "🕵️ <b>Agent Tinsel</b>", "🧁 Twinkle Starbright", "🦌 Pinecone Frostantler", "🎁 Duchess Snowglobe"], paperTitle: "Christmas names" },
  { id: "nyr", slug: "new-years-resolution-generator", title: "New Year's Resolution Generator", line: "Random resolutions with a first step", chips: ["7 areas of life", "First step for January", "Funny meme resolutions"],
    paper: ["💪 <b>Walk 8,000 steps a day</b>", "💰 Build a $1,000 emergency fund", "📚 Read 12 books this year", "🧘 Keep your phone out of the bedroom", "😂 Procrastinate tomorrow"], paperTitle: "2027 resolutions" },
  { id: "pick", slug: "number-randomizer", title: "Number Randomizer", line: "Random numbers in any range", chips: ["1–100 in one tap", "No repeats", "Up to 1,000 at once"], mosaic: true },
  { id: "pick", slug: "random-name-picker", title: "Random Name Picker", line: "Draw names from a hat — no repeats", chips: ["Paste a class list", "Pick 1 or 10", "Random order"],
    paper: ["Ava", "Ben", "<b>✓ Chloe</b>", "Diego", "Emma", "Finn"], paperTitle: "Picked" },
  { id: "marvel", slug: "random-marvel-character-generator", title: "Random Marvel Character Generator", line: "Heroes, villains, a wheel & a daily guess", chips: ["Spider-Man · Hero · 1962", "Doctor Doom · Villain · 1962", "Deadpool · Anti-hero · 1991"] },
  { id: "tarkov", slug: "tarkov-random-weapon-generator", title: "Tarkov Random Weapon Generator", line: "178 weapons, ammo, maps & raid challenges", chips: ["M4A1 · 5.56x45mm M855A1", "Mosin Sniper · Woods", "Hip-fire only"] },
  { id: "book", slug: "book-idea-generator", title: "Book Idea Generator", line: "Title, logline, conflict & twist", chips: ["Fantasy · The Hollow Crown", "Mystery · Blackwater Manor", "Sci-fi · The Quiet Signal"] },
  { id: "h3", slug: "minimax-h3-prompt-generator", title: "MiniMax H3 Prompt Generator", line: "Hailuo 3 video prompts, shot by shot", chips: ["Camera: slow dolly-in", "0–3s · 3–7s · 7–10s beats", "Dialogue + SFX + music"] },
  { id: "decide", slug: "decision-maker", title: "Decision Maker", line: "Wheel, draw lots or yes / no — you pick the options", chips: ["🎡 Pizza · Tacos · Sushi", "🥢 No-repeat lots", "🪙 Yes or no"] },
  { id: "meta", slug: "ai-metadata-remover", title: "AI Metadata Remover", line: "Strip EXIF, GPS, C2PA & prompts — no upload", chips: ["JPG · PNG · WebP", "Batch + ZIP", "Lossless"],
    paper: ["📍 GPS location — <s>40.44610, -79.98222</s>", "📷 Camera model — <s>EOS R5</s>", "🤖 Stable Diffusion parameters — <s>prompt, seed…</s>", "🔏 Content Credentials (C2PA) — <s>removed</s>", "<b>✓ Clean copy · image unchanged</b>"], paperTitle: "Found in the file" },
  { id: "western", slug: "western-baby-name-generator", title: "Western Baby Name Generator", line: "Cowboy, country & Yellowstone-style names", chips: ["Boy · Girl · Neutral", "5 styles", "Every name with meaning"],
    paper: ["<b>Waylon</b> — land by the road", "<b>Clementine</b> — merciful", "<b>Wyatt</b> — brave in war", "<b>Laramie</b> — after the Wyoming city", "<b>Sage</b> — sagebrush of the plains"], paperTitle: "Western names" },
  // Classroom pages (2026-10-16): a code-drawn question card, real bank entries.
  { id: "kids", slug: "this-or-that-kids", title: "This or That for Kids", line: "115 kid-friendly choices · grades K–6", chips: ["Pick a side of the room", "Projector mode", "Free, no sign-up"],
    paper: ["⬅ <b>Pizza</b> or <b>Tacos</b> ➡", "⬅ <b>Recess</b> or <b>Lunch</b> ➡", "⬅ <b>Dinosaurs</b> or <b>Dragons</b> ➡", "⬅ <b>Slide</b> or <b>Swings</b> ➡", "⬅ <b>Sunny day</b> or <b>Snowy day</b> ➡"], paperTitle: "This or that?" },
  { id: "kids", slug: "would-you-rather-kids", title: "Would You Rather for Kids", line: "100 clean, silly questions · grades K–6", chips: ["Projector mode", "1-page printable", "Free, no sign-up"],
    paper: ["…have a pet dragon the size of a cat or a cat the size of a dragon?", "…sneeze glitter or cry maple syrup?", "…go to school on a boat or in a hot air balloon?", "…eat broccoli-flavored ice cream or ice-cream-flavored broccoli?"], paperTitle: "Would you rather…" },
  { id: "kids", slug: "get-to-know-you-questions-for-students", title: "Get to Know You Questions for Students", line: "120 questions for K–5, 6–8 and 9–12", chips: ["First day of school", "Projector mode", "Printable lists"],
    paper: ["<b>K–5</b> · What would you name a pet dragon?", "<b>6–8</b> · If you could start a club at school, what would it be?", "<b>9–12</b> · What is a skill you have that does not show up on a report card?", "<b>All</b> · What is one thing you want your teacher to know about you?"], paperTitle: "Get to know you" },
  { id: "kids", slug: "morning-meeting-questions", title: "Morning Meeting Questions", line: "A new meeting every school day · K–6", chips: ["Same question all day", "Projector mode", "Free, no sign-up"],
    paper: ["<b>1 · Greeting</b> — High-five hello", "<b>2 · Sharing</b> — What is something that made you smile this week?", "<b>3 · Activity</b> — Four corners", "<b>4 · Message</b> — Good morning, friends! Today is…"], paperTitle: "Today's morning meeting" },
  { id: "kids", slug: "riddles-for-kids", title: "Riddles for Kids", line: "211 riddles with answers · easy to hard", chips: ["Tap to reveal", "Riddle race mode", "Printable"],
    paper: ["I have keys but I can't open any locks. What am I? <b>A piano</b>", "I get wetter the more I dry. What am I? <b>A towel</b>", "What has hands but can't clap? <b>A clock</b>", "What kind of key opens a banana? <b>A mon-key</b>"], paperTitle: "Riddles" },
  { id: "kids", slug: "classroom-timer", title: "Classroom Timer", line: "Full-screen countdown + classroom routines", chips: ["Think–pair–share", "Brain breaks", "Free, no sign-up"],
    paper: ["<b>💬 Think</b> — 1:00", "<b>👫 Pair</b> — 2:00", "<b>📣 Share</b> — 1:00", "<b>✏️ Quick write</b> — 5:00", "<b>🤸 Brain break</b> — 1:00"], paperTitle: "Today's routine" },
  { id: "kids", slug: "random-group-generator", title: "Random Group Generator", line: "Fair groups with together / apart rules", chips: ["Keep together · apart", "Group roles", "Board view + print"],
    paper: ["<b>Group 1</b> — Ava, Ben, Isla, Omar", "<b>Group 2</b> — Diego, Grace, Kai, Priya", "<b>Group 3</b> — Emma, Finn, Luna, Quinn", "<b>Group 4</b> — Chloe, Hiro, Mateo, Rosa", "🔗 Ava + Ben together · Kai ≠ Luna"], paperTitle: "Our groups" },
  { id: "map", slug: "fantasy-map-maker", title: "Fantasy Map Maker", line: "Random fantasy worlds — download PNG", chips: ["Continent", "Islands", "Parchment"] },
];

const MOSAIC_COLORS = ["#F7C9B6", "#BFE3DA", "#F6E3A6", "#D5CCF2", "#F4B9C8", "#BCD7F2", "#CDE8B9", "#F9D7A8", "#E3D0C2"];
const escape = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Text-only tool cards can be rasterized directly without a browser process.
function vectorCard(card) {
  const samples = card.chips.map((sample, i) => {
    const y = 238 + i * 76;
    return `<rect x="748" y="${y - 37}" width="352" height="61" rx="11" fill="#e8e2ff"/>
      <text x="768" y="${y}" font-size="22" font-weight="600">${escape(sample)}</text>`;
  }).join("");
  return Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <rect width="1200" height="630" fill="#f3efe6"/>
    <rect x="710" y="132" width="428" height="366" rx="30" fill="#fffdf8"/>
    <g font-family="Helvetica, Arial, sans-serif" fill="#1f2433">
      <text x="64" y="192" font-size="23" font-weight="700" fill="#6653ba">RandomTopics.app</text>
      <text x="64" y="284" font-size="64" font-weight="800">${escape(card.heading[0])}</text>
      <text x="64" y="354" font-size="64" font-weight="800">${escape(card.heading[1])}</text>
      <text x="66" y="422" font-size="24">${escape(card.line)}</text>
      ${samples}
    </g>
  </svg>`);
}

function cardHtml(card, bgPath) {
  const chips = card.chips.map((c) => card.swatches
    ? `<li><i style="background:${c}"></i>${escape(c)}</li>`
    : `<li>${escape(c)}</li>`).join("");
  return `<!doctype html><html lang="${card.lang ?? "en"}"><head><meta charset="utf-8"><style>
  *{margin:0;box-sizing:border-box} body{width:1200px;height:630px;overflow:hidden;font-family:"Avenir Next","Hiragino Sans","Helvetica Neue",Arial,sans-serif;background:#F3EFE6}
  .bg{position:absolute;inset:0;background:url("file://${bgPath}") right center/auto 100% no-repeat}
  .fade{position:absolute;inset:0;background:linear-gradient(90deg,#F3EFE6 0%,#F3EFE6 34%,rgba(243,239,230,0.85) 48%,rgba(243,239,230,0) 64%)}
  .text{position:absolute;left:64px;top:0;bottom:0;width:${card.paper ? 560 : 600}px;display:flex;flex-direction:column;justify-content:center;color:#1f2433}
  .brand{font-size:24px;font-weight:700;letter-spacing:.02em;color:#6b5bd2;margin-bottom:22px}
  h1{font-size:${card.title.length > 30 ? 52 : 62}px;line-height:1.05;font-weight:800;letter-spacing:-.01em}
  p{font-size:28px;line-height:1.3;margin-top:18px;color:#454b5c}
  ul{list-style:none;padding:0;display:flex;flex-direction:column;gap:12px;margin-top:30px}
  li{display:inline-flex;align-items:center;gap:12px;align-self:flex-start;background:#fff;border:2px solid #e3ddcf;border-radius:14px;padding:10px 18px;font-size:24px;font-weight:600;color:#2b3040;box-shadow:0 2px 0 #e3ddcf}
  li i{width:26px;height:26px;border-radius:7px;display:inline-block}
  .mosaic{position:absolute;right:64px;top:50%;transform:translateY(-50%);display:grid;grid-template-columns:repeat(3,146px);gap:14px}
  .mosaic b{height:146px;border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:64px;font-weight:800;color:rgba(31,36,51,.55);box-shadow:0 3px 0 rgba(0,0,0,.08)}
  .paper{position:absolute;right:56px;top:70px;width:470px;height:490px;background:#fffdf8;border-radius:16px;box-shadow:0 10px 30px rgba(31,36,51,.12);padding:34px 30px;font-family:Georgia,"Times New Roman",serif;color:#2b3040}
  .paper h3{font-family:Georgia,serif;font-size:24px;text-align:center;margin-bottom:20px;font-weight:700}
  .paper p{font-size:19px;line-height:1.45;margin:0 0 18px 0;padding-left:28px;text-indent:-28px;color:#2b3040}
  </style></head><body>${card.paper
    ? `<div class="paper"><h3>${card.paperTitle ?? "References"}</h3>${card.paper.map((l) => `<p>${l}</p>`).join("")}</div>`
    : card.mosaic
    ? `<div class="mosaic">${MOSAIC_COLORS.map((c, i) => `<b style="background:${c}">${i + 1}</b>`).join("")}</div>`
    : `<div class="bg"></div><div class="fade"></div>`}<div class="text">
  <div class="brand">🎲 RandomTopics.app</div><h1>${escape(card.title)}</h1><p>${escape(card.line)}</p><ul>${chips}</ul></div></body></html>`;
}

const ogDir = join(root, "public/og");
const heroDir = join(root, "public/generators/hero");
mkdirSync(ogDir, { recursive: true });
mkdirSync(heroDir, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "rt-og-"));
const profile = mkdtempSync(join(tmpdir(), "rt-og-chrome-"));

// Headless Chrome writes the screenshot but sometimes never exits, so wait for
// the file and then stop the process.
async function screenshot(html, shot) {
  const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--user-data-dir=${profile}`, "--allow-file-access-from-files",
    "--window-size=1200,630", `--screenshot=${shot}`, `file://${html}`], { stdio: "ignore" });
  const exited = new Promise((r) => chrome.on("exit", r));
  for (let i = 0; i < 300 && !existsSync(shot); i++) await new Promise((r) => setTimeout(r, 100));
  await new Promise((r) => setTimeout(r, 500));
  chrome.kill();
  await exited;
  if (!existsSync(shot)) throw new Error(`no screenshot for ${html}`);
}

for (const card of CARDS) {
  if (only.length && !only.includes(card.id)) continue;
  if (card.heading) {
    await sharp(vectorCard(card)).jpeg({ quality: 84, mozjpeg: true }).toFile(join(ogDir, `${card.slug}.jpg`));
    console.log(`og ${card.slug}.jpg`);
    continue;
  }
  const src = join(resolve(srcDir), `rt-og-${card.id}.png`);
  if (!card.mosaic && !card.paper && !existsSync(src)) { console.log(`skip ${card.slug}: no background`); continue; }
  const html = join(work, `${card.slug}.html`);
  const shot = join(work, `${card.slug}.png`);
  writeFileSync(html, cardHtml(card, src));
  await screenshot(html, shot);
  await sharp(shot).resize(1200, 630).jpeg({ quality: 84, mozjpeg: true }).toFile(join(ogDir, `${card.slug}.jpg`));
  console.log(`og ${card.slug}.jpg`);
}

// Hero banners: the illustration with its empty cream margin trimmed, at most
// 960×400, WebP. Sizes go to heroImages.json so the <img> reserves its box.
const HEROES = ["bingo", "dnd", "viking", "japanese", "gnome", "charactername", "character", "decide", "marvel", "h3", "book"];
const sizesPath = join(root, "src/data/generators/heroImages.json");
const sizes = existsSync(sizesPath) ? JSON.parse(readFileSync(sizesPath, "utf8")) : {};
for (const id of HEROES) {
  if (only.length && !only.includes(id)) continue;
  const src = join(resolve(srcDir), `rt-og-${id}.png`);
  if (!existsSync(src)) continue;
  const cream = { r: 243, g: 239, b: 230, alpha: 1 };
  // Drop the left side (kept nearly empty for the card title) before trimming.
  const meta = await sharp(src).metadata();
  const left = Math.round(meta.width * 0.38);
  const right = await sharp(src).extract({ left, top: 0, width: meta.width - left, height: meta.height }).toBuffer();
  const trimmed = await sharp(right).trim({ background: cream, threshold: 28 }).toBuffer();
  const info = await sharp(trimmed)
    .resize(960, 400, { fit: "inside" })
    .flatten({ background: cream })
    .webp({ quality: 76 })
    .toFile(join(heroDir, `${id}.webp`));
  sizes[`/generators/hero/${id}.webp`] = { width: info.width, height: info.height };
  console.log(`hero ${id}.webp ${info.width}x${info.height}`);
}
writeFileSync(sizesPath, `${JSON.stringify(sizes, null, 2)}\n`);
