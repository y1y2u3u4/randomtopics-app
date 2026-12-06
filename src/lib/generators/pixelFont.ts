// Original glyphs. Each digit encodes one row, most significant bit on the left.
const tiny: Record<string, string> = {
  A:"25755", B:"65656", C:"34443", D:"65556", E:"74647", F:"74644", G:"34553", H:"55755", I:"72227",
  J:"31152", K:"55655", L:"44447", M:"57755", N:"57555", O:"25552", P:"65644", Q:"25573", R:"65655",
  S:"34216", T:"72222", U:"55557", V:"55552", W:"55775", X:"55255", Y:"55222", Z:"71247",
  a:"03175", b:"46556", c:"03443", d:"13553", e:"02743", f:"32622", g:"03531", h:"46555", i:"02022",
  j:"01016", k:"45655", l:"62223", m:"07755", n:"06555", o:"02552", p:"06564", q:"03537", r:"06544",
  s:"03616", t:"27223", u:"05553", v:"05552", w:"05577", x:"05225", y:"05531", z:"07127",
  "0":"25752", "1":"26227", "2":"25127", "3":"61216", "4":"55711", "5":"74616", "6":"34652", "7":"71244",
  "8":"25252", "9":"25316", " ":"00000", ".":"00002", ",":"00024", "!":"22202", "?":"61202", ":":"02020",
  ";":"02024", "-":"00700", "_":"00007", "+":"02720", "=":"07070", "/":"11244", "\\":"44211", "'":"22000",
  '"':"55000", "(":"24442", ")":"21112", "[":"64446", "]":"31113", "#":"57575", "&":"25253", "@":"25743",
  "%":"51245", "*":"05250", "<":"12421", ">":"42124", "|":"22222",
};

const classic: Record<string, string> = {
  A:"0e11111f111111", B:"1e111e1111111e", C:"0f10101010100f", D:"1c12111111121c", E:"1f10101e10101f",
  F:"1f10101e101010", G:"0e11101711110f", H:"1111111f111111", I:"1f04040404041f", J:"0702020212120c",
  K:"11121418141211", L:"1010101010101f", M:"111b1515111111", N:"11191915131311", O:"0e11111111110e",
  P:"1e11111e101010", Q:"0e11111115120d", R:"1e11111e141211", S:"0f10100e01011e", T:"1f040404040404",
  U:"1111111111110e", V:"11111111110a04", W:"11111115151b11", X:"11110a040a1111", Y:"11110a04040404",
  Z:"1f01020408101f",
  a:"00000e011f110f", b:"10101e1111111e", c:"00000f1010100f", d:"01010f1111110f", e:"00000e111f100f",
  f:"0609081e080808", g:"00000f11110f01", h:"10101e11111111", i:"04000c0404040e", j:"0200060202021c",
  k:"10101214181412", l:"0c040404040407", m:"00001a15151111", n:"00001e11111111", o:"00000e1111110e",
  p:"00001e11111e10", q:"00000f11110f03", r:"00001619101010", s:"00000f100e011e", t:"08081e08080906",
  u:"0000111111130d", v:"00001111110a04", w:"0000111115150a", x:"0000110a040a11", y:"00001111110f01",
  z:"00001f0204081f",
  "0":"0e11131519110e", "1":"040c040404040e", "2":"0e11010204081f", "3":"1e01010601111e",
  "4":"02060a121f0202", "5":"1f101e0101110e", "6":"0608101e11110e", "7":"1f010204080808",
  "8":"0e11110e11110e", "9":"0e11110f01020c", " ":"00000000000000", ".":"00000000000c0c", ",":"00000000000604",
  "!":"04040404040004", "?":"0e110204040004", ":":"00040400040400", ";":"00040400060604",
  "-":"0000001f000000", "_":"0000000000001f", "+":"0004041f040400", "=":"00001f001f0000",
  "/":"01010204081010", "\\":"10100804020101", "'":"04040800000000", '"':"0a0a1400000000", "(":"02040808080402",
  ")":"08040202020408", "[":"0e08080808080e", "]":"0e02020202020e", "#":"0a0a1f0a1f0a0a", "&":"0c12140a15120d",
  "@":"0e11171517100e", "%":"19190204081313", "*":"000a041f040a00", "<":"01020408040201", ">":"10080402040810",
  "|":"04040404040404",
};

function rows(font: Record<string, string>, width: number, digits: number) {
  return Object.fromEntries(Object.entries(font).map(([char, encoded]) => [
    char, (encoded.match(new RegExp(`.{${digits}}`, "g")) ?? [])
      .map((row) => Number.parseInt(row, 16).toString(2).padStart(width, "0")),
  ]));
}

export const PIXEL_FONTS = {
  classic: { label: "Classic 5×7", width: 5, height: 7, glyphs: rows(classic, 5, 2), box: ["11111","10001","10001","10001","10001","10001","11111"] },
  tiny: { label: "Tiny 3×5", width: 3, height: 5, glyphs: rows(tiny, 3, 1), box: ["111","101","101","101","111"] },
} as const;
export type PixelFont = keyof typeof PIXEL_FONTS;
export const PALETTES = [
  { name: "Handheld green", fg: "#183818", bg: "#c4d889" },
  { name: "Arcade", fg: "#72f4ff", bg: "#29164f" },
  { name: "Mono", fg: "#ffffff", bg: "#181818" },
  { name: "Sunset", fg: "#ffc16b", bg: "#471c44" },
];
export type PixelOptions = {
  font: PixelFont; scale: number; spacing: number; fg: string; bg: string; transparent: boolean;
  outline: boolean; shadow: boolean; frame: boolean;
};
export const PIXEL_PRESETS = [
  { label: "Damage number", text: "CRIT +24!", font: "tiny", scale: 8, fg: "#ffca68", bg: "#29164f", transparent: true, frame: false, outline: true, shadow: false },
  { label: "Dialogue box", text: "You found a key.\nWill you use it?", font: "tiny", scale: 5, ...PALETTES[0], transparent: false, frame: true, outline: false, shadow: false },
  { label: "Title banner", text: "MOON ARCADE", font: "classic", scale: 8, ...PALETTES[1], transparent: false, frame: false, outline: false, shadow: true },
] as const;

export const pixelGlyph = (font: PixelFont, char: string) => PIXEL_FONTS[font].glyphs[char] ?? PIXEL_FONTS[font].box;

export function pixelLayout(text: string, o: PixelOptions) {
  const font = PIXEL_FONTS[o.font];
  const lines = text.replace(/\r\n?/g, "\n").split("\n").map((line) => Array.from(line));
  const edge = o.frame ? 3 : Number(o.outline);
  const tail = o.frame ? 3 : Number(o.outline || o.shadow);
  const widths = lines.map((line) => line.length * font.width + Math.max(0, line.length - 1) * o.spacing);
  const width = Math.max(1, ...widths) + edge + tail;
  const height = lines.length * font.height + (lines.length - 1) * 2 + edge + tail;
  const pixels: [number, number][] = [];
  lines.forEach((line, j) => line.forEach((char, i) => {
    pixelGlyph(o.font, char).forEach((row, y) => Array.from(row).forEach((bit, x) => {
      if (bit === "1") pixels.push([edge + i * (font.width + o.spacing) + x, edge + j * (font.height + 2) + y]);
    }));
  }));
  return { width: width * o.scale, height: height * o.scale, pixels };
}

export function drawPixelText(canvas: HTMLCanvasElement, text: string, options: PixelOptions) {
  const { width, height, pixels } = pixelLayout(text, options);
  const { scale, fg, bg, transparent, outline, shadow, frame } = options;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  if (!transparent) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
  }
  if (frame) {
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, width, scale);
    ctx.fillRect(0, height - scale, width, scale);
    ctx.fillRect(0, 0, scale, height);
    ctx.fillRect(width - scale, 0, scale, height);
  }
  if (shadow) {
    ctx.fillStyle = "#00000088";
    pixels.forEach(([x, y]) => ctx.fillRect((x + 1) * scale, (y + 1) * scale, scale, scale));
  }
  if (outline) {
    ctx.fillStyle = "#111111";
    pixels.forEach(([x, y]) => ctx.fillRect((x - 1) * scale, (y - 1) * scale, 3 * scale, 3 * scale));
  }
  ctx.fillStyle = fg;
  pixels.forEach(([x, y]) => ctx.fillRect(x * scale, y * scale, scale, scale));
}
