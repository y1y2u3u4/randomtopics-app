import { parseSeed } from "@/lib/randomGenerators";
import { listGenerator } from "./core";
import { DECORATIONS, FONT_STYLES } from "./adoptMeFont";

export const BIO_PLATFORMS = [
  { id: "instagram", label: "Instagram", limit: 150 },
  { id: "tiktok", label: "TikTok", limit: 80 },
  { id: "x", label: "X", limit: 160 },
  { id: "discord", label: "Discord About Me", limit: 190 },
  { id: "pinterest", label: "Pinterest", limit: 500 },
] as const;

const templates = [
  { id: "soft", label: "Soft", symbol: "₊˚⊹♡", lines: [
    "saving the light from slow mornings | oat milk & open windows",
    "I collect skies that look like postcards | blue hour enthusiast",
    "somewhere between a sigh and a song | humming on the way home",
    "soft socks, softer deadlines | finding my own pace",
    "the kettle is my morning alarm | tea before talking",
    "reading in the patch of sun | always one more page",
    "here for the quiet parts | little moments on film",
    "my heart lives in the margins | notes to my future self",
    "out walking until the clouds turn pink | back by dusk",
    "fresh sheets and a good chorus | small joys department",
    "pressed flowers in library books | leave the petals where they fall",
    "making room for gentler days | rest counts too",
    "a slow reply and a long playlist | care in small doses",
    "I keep the dawn for myself | then the day can have me",
    "warm bread on the windowsill | help yourself to a slice",
    "tracking the moon from my kitchen | a different silver every night",
  ] },
  { id: "coquette", label: "Coquette", symbol: "ʚɞ", lines: [
    "satin ribbon around an ordinary day | blush and ballet flats",
    "lip gloss in every coat pocket | kiss the envelope",
    "late to tea in lace gloves | bring the tiny spoons",
    "pink bows on practical shoes | romantic with a bus pass",
    "keeping secrets under a pearl pin | sealed with rose wax",
    "dressed for the pastry counter | one strawberry tart please",
    "tulle skirt, muddy shortcut | I'll take the garden route",
    "receipts folded into little hearts | evidence of a good afternoon",
    "my handwriting wears ribbons too | send me a paper letter",
    "a rose in the grocery basket | the rest is for dinner",
    "collecting buttons shaped like flowers | sewing them on everything",
    "here to overdress for brunch | save me a window seat",
    "cherry perfume on vintage pages | borrowing the book forever",
    "ballerina buns and iced coffee | rehearsal starts after a sip",
    "pearls for the corner shop | glamour is a five-minute walk",
    "a bow to hold the whole day together | one loop at a time",
  ] },
  { id: "kawaii", label: "Kawaii", symbol: "꒰♡꒱", lines: [
    "tiny rice ball, big lunch plans | snack break in progress",
    "my plushies run this account | I just type for them",
    "walking under a strawberry umbrella | puddles count as plans",
    "frog stickers on the water bottle | hydration with company",
    "a little beep from my pocket pet | time for its dinner",
    "cake shaped like a cloud | I want the corner piece",
    "appointment with a sleepy cat | please arrive with treats",
    "looking for the tiniest mug | my desk has a tea shop",
    "my pencil case has ears | it listens to my homework",
    "all my keys wear charms | you can hear me coming",
    "bunny bun fresh from the oven | too cute to bite, almost",
    "peach soda and a paper crown | picnic for one",
    "rolling home like a dumpling | blanket basket awaits",
    "drawing faces on the toast | breakfast says hello",
    "pixel paws in the group chat | please pet to reply",
    "shiny stickers for boring chores | one for every completed quest",
  ] },
  { id: "y2k", label: "Y2K", symbol: "✧", lines: [
    "my flip phone knows the drama | text me after nine",
    "burned a mix for the food court | track three is for you",
    "chrome nails on the space bar | logging in late",
    "low-rise jeans, high ping | meet me in the lobby",
    "my ringtone is a guilty pleasure | call twice so I can hear it",
    "glitter gel on the guestbook | sign before you leave",
    "pixel hearts in my away message | brb at the arcade",
    "silver bag full of photo strips | mall hours are my hours",
    "dial-up mood, broadband dreams | waiting for the connection",
    "lip gloss on the CD case | side A on repeat",
    "desktop stars over a blue lagoon | pick a screensaver",
    "typing in an old chat window | wink face included",
    "tiny camera, huge flash | evidence from the photo booth",
    "butterfly clips in the joystick drawer | player two gets the purple one",
    "my homepage blinks on purpose | best viewed after midnight",
    "waiting for the last song to sync | battery at one bar",
  ] },
  { id: "dark", label: "Dark / grunge", symbol: "✦", lines: [
    "rain in the amplifier | basement set at midnight",
    "black denim, silver rain | taking the long way home",
    "a moth circles my desk lamp | neither of us sleeps",
    "boots under the kitchen table | still carrying last night's mud",
    "writing on the back of the setlist | ink over distortion",
    "the moon owes me bus fare | missed the last one again",
    "I collect chipped black mugs | every crack has a story",
    "band practice through thin walls | bring earplugs and a coat",
    "my flowers look better dried | they're staying on the sill",
    "needle drops when the room goes quiet | turn up the bass",
    "charcoal smudges on my sleeve | unfinished sketch club",
    "burnt toast before the dawn shift | coffee like a warning",
    "platform nine in a power cut | leaving by the service stairs",
    "my jacket has a patch for every city | some I only dreamed of",
    "candle wax on the windowsill | keeping watch on the rain",
    "tape hiss is my lullaby | flip it over when I fall asleep",
  ] },
  { id: "cottagecore", label: "Cottagecore", symbol: "✿", lines: [
    "sourdough cooling by an open door | mind the cat",
    "a basket for berries and small finds | leave enough for the birds",
    "rain on the bean leaves | no watering today",
    "mending pockets with green thread | room for more seeds",
    "a jar of buttons, a jar of jam | do check the label",
    "the bees got to the lavender first | I'll wait my turn",
    "cider apples in my apron | meet me by the gate",
    "trading rhubarb for a good story | knock at the back door",
    "wearing the sweater I finally finished | count the crooked stitches",
    "moss on the path to the shed | tread lightly",
    "toast with whatever the garden gave | breakfast changes by the week",
    "blackberries stained my notebook | a recipe in purple ink",
    "the weather lives on my clothesline | sheets are giving a forecast",
    "handwritten labels on the spice tins | most are right",
    "oak leaves in the bicycle basket | left them there on purpose",
    "counting swallows over the hayfield | they never wait for me",
  ] },
  { id: "preppy", label: "Preppy", symbol: "⋆｡°✩", lines: [
    "tennis whites and peach iced tea | court at four",
    "planner full, tote bag fuller | color-coded for a reason",
    "sweater over my shoulders | sun came out after class",
    "green ink on cream stationery | meet me after the bell",
    "checked skirt and a good pen | ready for the first page",
    "polo collar, beach hair | summer term is over",
    "packing for a weekend by the harbor | two books and a striped shirt",
    "studying at the bakery window | bonus points for a croissant",
    "painted nails match the highlighters | notes in four colors",
    "loafers on the library steps | saved you the seat beside me",
    "my tote says alumni, my schedule says otherwise | see you at the library",
    "rowing before breakfast | tea tastes better on the dock",
    "matching socks at the driving range | aim is still in progress",
    "white sneakers on freshly cut grass | I'll clean them tomorrow",
    "checking the calendar in a coffee queue | see you Thursday",
    "a crisp notebook for every semester | first page stays neat",
  ] },
  { id: "minimal", label: "Minimal", symbol: "·", lines: [
    "daylight and black coffee | here most mornings",
    "working with what I have | leaving space for more",
    "take a breath | then press send",
    "outside for a while | back after the rain",
    "one good line a day | the rest is revision",
    "room for a little quiet | door is open",
    "photos when the light is right | otherwise I walk",
    "a shelf, a desk, a window | enough for today",
    "fewer tabs, longer walks | trying this out",
    "home before the streetlights | usually",
    "currently reading slowly | no finish date",
    "here to pay attention | mostly to the small things",
    "coffee, then another page | morning routine",
    "dates in the margin | letting the years add up",
    "learning when to stop | keeping a little in reserve",
    "on foot when possible | taking the side streets",
  ] },
] as const;

export const BIO_VIBES = templates.map(({ id, label }) => ({ id, label }));
export const BIOS = templates.flatMap(({ id, symbol, lines }) =>
  lines.map((line, index) => {
    const [main, extra] = line.split(" | ");
    return { id: `${id}-${index + 1}`, vibe: id, main: `${symbol} ${main}`, extra: index % 4 === 0 ? `{name} · ${extra}` : extra };
  }),
);

const bios = listGenerator({
  items: BIOS,
  key: (bio) => bio.id,
  facets: { vibe: (bio) => [bio.vibe] },
  toResult: (bio) => ({ key: bio.id, title: bio.main, detail: bio.extra }),
});

export const BIO_FONTS = FONT_STYLES.filter(({ id }) =>
  ["bubble", "small-caps", "tiny", "script", "cursive", "double", "gothic", "wide"].includes(id),
);
export const countBioCharacters = (text: string) => Array.from(text).length;
export const cleanBioName = (name: string) => Array.from(name.replace(/\s+/g, " ").trim()).slice(0, 24).join("");

type Bio = { main: string; extra: string };
export function formatBio(bio: Bio, limit: number, name = "") {
  const safeName = cleanBioName(name);
  const extra = bio.extra.replace("{name} · ", () => safeName ? `${safeName} · ` : "");
  const full = `${bio.main}\n${extra}`;
  return countBioCharacters(full) <= limit ? full : bio.main;
}

export function generateBios(vibe: string, limit: number, name: string, used: string[], seed: number) {
  const { results, used: nextUsed } = bios.generate({ vibe: [vibe] }, 6, used, seed);
  return {
    results: results.map(({ key, title, detail = "" }) => ({ id: key, text: formatBio({ main: title, extra: detail }, limit, name) })),
    used: nextUsed,
  };
}

export function readBioShare(search: string) {
  const params = new URLSearchParams(search);
  return {
    vibe: BIO_VIBES.find(({ id }) => id === params.get("vibe"))?.id ?? "soft",
    platform: BIO_PLATFORMS.find(({ id }) => id === params.get("type"))?.id ?? "instagram",
    mode: params.get("mode") === "decorate" ? "decorate" as const : "generate" as const,
    frame: DECORATIONS.find(({ id }) => id === params.get("style"))?.id ?? "none",
    seed: parseSeed(params.get("seed")) ?? 1,
  };
}

export function bioShareSearch(settings: ReturnType<typeof readBioShare>) {
  return new URLSearchParams({ vibe: settings.vibe, type: settings.platform, mode: settings.mode, style: settings.frame, seed: String(settings.seed) }).toString();
}
