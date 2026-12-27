export const materials = [
  "shoebox", "paper cup", "toilet paper roll", "LEGO", "popsicle sticks", "construction paper",
  "glitter", "gold coins/chocolate coins", "rainbow paper/streamers", "tape & string", "cereal box", "mason jar",
] as const;
export const times = ["5-min", "30-min", "weekend"] as const;
export const ages = ["3–5", "6–8", "9–12"] as const;

type Material = typeof materials[number];
type Trap = {
  name: string;
  materials: Material[];
  time: typeof times[number];
  age: typeof ages[number];
  bait: string;
  steps: string[];
};

export const traps: Trap[] = [
  {
    name: "Sticky Slipper Inn", materials: ["shoebox", "tape & string"], time: "5-min", age: "3–5",
    bait: "A tiny bed made from the lid",
    steps: ["Lay the box on its side.", "Slide the upside-down lid halfway inside like a bed.", "Fold tape into sticky-side-out loops and line the doorstep to catch little shoes."],
  },
  {
    name: "Clover Café", materials: ["paper cup", "construction paper"], time: "5-min", age: "3–5",
    bait: "Three paper clover pancakes",
    steps: ["Tear three green circles and stack them in the cup.", "Fold a strip of paper into accordion steps.", "Lean the steps against the outside so a hungry visitor can climb in but has no stairs out."],
  },
  {
    name: "Rainbow Whirlpool", materials: ["shoebox", "rainbow paper/streamers"], time: "5-min", age: "3–5",
    bait: "A bright rainbow nest",
    steps: ["Coil streamers loosely inside the open box.", "Pull one end over the rim to make a rainbow road.", "Tuck the other end under the coils so the trail disappears."],
  },
  {
    name: "Hollow Log Hideout", materials: ["toilet paper roll", "construction paper"], time: "5-min", age: "3–5",
    bait: "A crumpled paper berry",
    steps: ["Roll a paper ball big enough to plug one end of the tube.", "Tuck the berry just inside the other end.", "Fold a paper flap over the entrance so it swings shut after a visitor crawls in."],
  },
  {
    name: "Tollbooth Turnaround", materials: ["LEGO", "gold coins/chocolate coins"], time: "5-min", age: "6–8",
    bait: "One shiny toll refund",
    steps: ["Build a narrow U-shaped lane.", "Place a coin at the closed end.", "Offset two bricks at the entrance so the coin is too wide to carry back out."],
  },
  {
    name: "Gold Dust Slide", materials: ["paper cup", "glitter", "tape & string"], time: "5-min", age: "6–8",
    bait: "A sparkling landing pad",
    steps: ["Seal a pinch of glitter between two strips of tape.", "Stick the sparkly patch inside the cup at the bottom.", "Run a tape ramp up to the rim and stop there for a surprise drop."],
  },
  {
    name: "False Floor Vault", materials: ["shoebox", "construction paper", "gold coins/chocolate coins"], time: "5-min", age: "9–12",
    bait: "A coin at the far edge",
    steps: ["Fold paper lips over opposite sides of the box.", "Let their loose ends barely meet in the middle.", "Put the coin on a supported corner and test the center with a fingertip."],
  },
  {
    name: "Breakfast Express", materials: ["cereal box", "toilet paper roll"], time: "5-min", age: "6–8",
    bait: "The cereal picture on the box",
    steps: ["Lay the empty box flat with the top open.", "Fold the two side flaps inward.", "Wedge the tube between the flaps as a tunnel that drops into the box."],
  },
  {
    name: "Shamrock Post Office", materials: ["cereal box", "construction paper", "tape & string"], time: "30-min", age: "3–5",
    bait: "A miniature folded invitation",
    steps: ["Stand the box open and wrap it in paper.", "Fold a tiny letter and tape it inside the back flap.", "Fold the front flap down as a counter.", "Add a paper chute behind the counter to slide the reader inside."],
  },
  {
    name: "Picket Fence Picnic", materials: ["shoebox", "popsicle sticks", "tape & string"], time: "30-min", age: "3–5",
    bait: "A little picnic bench",
    steps: ["Use the lid as a picnic lawn.", "Tape sticks along three edges as a fence.", "Stack sticks into a bench in the middle.", "Tape a row of sticks across the last edge with one swinging gate."],
  },
  {
    name: "Wishing Well", materials: ["paper cup", "popsicle sticks", "tape & string", "gold coins/chocolate coins"], time: "30-min", age: "6–8",
    bait: "A wish coin",
    steps: ["Tape two sticks upright on opposite sides of the cup.", "Lay another stick across them.", "Hang a coin from the crossbar with a short string.", "Adjust it until the coin is just out of reach below the rim."],
  },
  {
    name: "One-Way Rainbow", materials: ["toilet paper roll", "rainbow paper/streamers", "tape & string"], time: "30-min", age: "6–8",
    bait: "A rainbow tassel",
    steps: ["Tape streamers around the tube entrance.", "Fold alternating strips inward to make soft teeth.", "Twist the remaining ends into a tassel at the far end.", "Push a paper scrap through to check which way is easier."],
  },
  {
    name: "Ladder to Nowhere", materials: ["cereal box", "popsicle sticks", "tape & string"], time: "30-min", age: "6–8",
    bait: "A lookout over the kitchen",
    steps: ["Lay two strips of tape sticky side up.", "Space sticks across them like rungs.", "Anchor the ladder to the open box.", "Tilt the last rung inward to tip the climber inside."],
  },
  {
    name: "Crystal Bank", materials: ["mason jar", "construction paper", "gold coins/chocolate coins"], time: "30-min", age: "9–12",
    bait: "A visible pile of gold",
    steps: ["Set the jar on a low, steady surface and add coins.", "Roll a paper cone with a small opening at the tip.", "Seat it point down in the mouth.", "Adjust the funnel until a coin can slide in but is hard to fish out."],
  },
  {
    name: "Tilt Bridge", materials: ["LEGO", "popsicle sticks", "shoebox", "tape & string"], time: "30-min", age: "9–12",
    bait: "A LEGO crown",
    steps: ["Build a low brick pivot beside the box rim.", "Tape several sticks into a plank.", "Balance it across the pivot with one end over the box.", "Place a crown near that end and test the tipping point with a brick."],
  },
  {
    name: "Shadow Theater", materials: ["shoebox", "construction paper", "glitter", "tape & string"], time: "30-min", age: "6–8",
    bait: "A sparkly front-row ticket",
    steps: ["Stand the box on its side as a stage.", "Tape overlapping paper curtains along the top.", "Seal glitter under tape on a paper ticket.", "Set it behind the curtains so they close around the guest."],
  },
  {
    name: "Cup Castle", materials: ["paper cup", "shoebox", "construction paper"], time: "weekend", age: "3–5",
    bait: "A folded paper throne",
    steps: ["Nest the box in its lid.", "Stand cups at the four corners as towers.", "Fold a throne for the courtyard.", "Make a paper drawbridge that folds inward.", "Try different bridge lengths with a paper visitor."],
  },
  {
    name: "Color Sorting Depot", materials: ["paper cup", "rainbow paper/streamers", "cereal box"], time: "weekend", age: "3–5",
    bait: "A missing rainbow color",
    steps: ["Sort streamers into cups by color.", "Line the cups up beside the open box.", "Hide the last color inside.", "Weave a winding trail between cups and over the edge so the collector drops in."],
  },
  {
    name: "Brick Hotel Maze", materials: ["LEGO"], time: "weekend", age: "6–8",
    bait: "A suite with a gold-colored pillow",
    steps: ["Build a lobby with two corridors.", "Make both paths lead to the same room.", "Add a bed and a bright brick pillow.", "Build a sliding wall behind the bed to close the exit.", "Challenge someone to find a way out."],
  },
  {
    name: "Lucky Laundry", materials: ["toilet paper roll", "tape & string", "construction paper", "paper cup"], time: "weekend", age: "6–8",
    bait: "A pair of tiny green socks",
    steps: ["Tape two tubes upright on a paper base.", "Stretch a short clothesline between them.", "Fold paper socks over the middle.", "Set a cup under the socks.", "Lower the line until reaching for a sock means stepping into the basket."],
  },
  {
    name: "Museum of Fool’s Gold", materials: ["mason jar", "glitter", "tape & string", "LEGO"], time: "weekend", age: "9–12",
    bait: "A glittering exhibit",
    steps: ["Seal glitter under tape on the outside of a stationary jar.", "Build a winding brick gallery around it.", "Leave a single visitor entrance.", "Fit a sliding brick door and test it without moving the jar."],
  },
  {
    name: "Double-Decker Mine", materials: ["cereal box", "shoebox", "toilet paper roll", "tape & string", "gold coins/chocolate coins"], time: "weekend", age: "9–12",
    bait: "A gold seam",
    steps: ["Lay the cereal box across half the open shoebox.", "Tape a tube on top with its exit over the gap.", "Line the lower box with coins.", "Prop up the tube entrance with folded cardboard.", "Roll a coin down to test the mine shaft."],
  },
  {
    name: "Rainbow Ferry", materials: ["popsicle sticks", "rainbow paper/streamers", "tape & string", "shoebox"], time: "weekend", age: "9–12",
    bait: "A ride to the rainbow’s end",
    steps: ["Line the box with blue streamers.", "Tape sticks into a raft.", "Run two short string rails across the box.", "Rest the raft on the rails and widen them at the far end.", "Slide the raft toward a rainbow arch until it drops."],
  },
  {
    name: "Secret Snack Carousel", materials: ["paper cup", "LEGO", "construction paper", "gold coins/chocolate coins"], time: "weekend", age: "9–12",
    bait: "A chocolate coin counter",
    steps: ["Arrange cups in a ring around a brick tower.", "Bridge the gaps with folded paper.", "Balance a coin on one bridge.", "Move the cups apart until the bridge sags.", "Test which gap sends the snack into a cup."],
  },
];

export function matchTraps(selected: readonly Material[], time = "", age = "") {
  const candidates = traps
    .filter(trap => (!time || trap.time === time) && (!age || trap.age === age))
    .map(trap => {
      const missing = trap.materials.filter(item => !selected.includes(item));
      return { trap, missing, matches: trap.materials.length - missing.length };
    });
  if (!selected.length) return candidates;
  const limit = candidates.some(item => !item.missing.length) ? 0 : 1;
  return candidates.filter(item => item.missing.length <= limit).sort((a, b) => b.matches - a.matches);
}
