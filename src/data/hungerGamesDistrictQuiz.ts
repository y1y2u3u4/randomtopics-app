export const profiles = [
  "Your eye for fine detail turns a polished buckle into a signal mirror, and your easy charm gets an ally to watch for the flash.",
  "Steady under pressure, you read the weight of a stone wall and pick the one arch that will hold through a rockfall.",
  "You’re curious enough to trace a broken circuit and turn a discarded radio into a trip alarm before nightfall.",
  "Patient with shifting currents, you knot a drift net that catches dinner while you keep watch from the bank.",
  "You instinctively budget energy, timing the arena’s rolling blackouts to slip across floodlit ground unseen.",
  "Restless and quick to adapt, you map the supply train’s stops and find a shortcut to the next drop.",
  "You trust your hands and read the grain of fallen timber, splitting dry kindling even after a downpour.",
  "You quietly look after people, stitching torn packs into a sling so an injured ally can keep moving.",
  "Your methodical streak pays off when you spot damp grain and separate it before the whole food cache spoils.",
  "Calm around frightened animals, you read a herd’s sudden change of direction and lead your team out of its path.",
  "You notice small changes in the orchard, finding fruit left high in the canopy to share with a hungry ally.",
  "Stubborn in the best way, you follow a faint draft through a collapsed mine to find a second way out.",
  "You plan for failure, drilling a silent evacuation route so your allies can regroup when the arena cuts communications.",
] as const;

type Choice = [label: string, primary: number, secondary: number];
export const questions: { prompt: string; choices: Choice[] }[] = [
  {
    prompt: "Your team has ten minutes before dark. What do you take on?",
    choices: [
      ["Check for loose rock above camp", 2, 12],
      ["Hang food out of reach", 11, 7],
      ["Set a meeting point in case we scatter", 13, 6],
      ["Rig a noise alarm from scrap", 3, 5],
      ["Mend the biggest hole in the tent", 8, 4],
    ],
  },
  {
    prompt: "A rival offers a trade. What do you look at first?",
    choices: [
      ["The wear on the supposedly new clasp", 1, 8],
      ["How many meals the deal buys us", 9, 5],
      ["Whether their hands are shaking", 10, 1],
      ["Which way they came in", 6, 13],
      ["Whether the knots will hold when wet", 4, 2],
    ],
  },
  {
    prompt: "Which sound would make you stop walking?",
    choices: [
      ["A hollow echo under my boots", 12, 2],
      ["A steady hum dropping in pitch", 5, 3],
      ["One sharp crack high in a tree", 7, 11],
      ["Hooves suddenly picking up speed", 10, 6],
      ["Water moving behind a dry bank", 4, 12],
    ],
  },
  {
    prompt: "Someone new joins your crew. How do you help them settle in?",
    choices: [
      ["Give them a small job we can do together", 8, 10],
      ["Explain the signals everyone uses", 13, 3],
      ["Save them a seat and tell a good story", 1, 10],
      ["Walk them through the food stores", 9, 11],
    ],
  },
  {
    prompt: "A bridge is out. What would you try first?",
    choices: [
      ["Scout upstream for another crossing", 6, 4],
      ["Test a fallen trunk for rot", 7, 2],
      ["Look for a maintenance tunnel", 12, 6],
      ["Inspect the winch that lifts the span", 3, 7],
      ["Follow the tracks of grazing animals", 10, 11],
    ],
  },
  {
    prompt: "What mistake bothers you most after a close call?",
    choices: [
      ["We burned through our spare batteries", 5, 9],
      ["I missed a change in the wind", 11, 4],
      ["Nobody knew who was in charge", 2, 13],
      ["I let a rival see me panic", 1, 12],
      ["We left a frayed strap unchecked", 8, 7],
    ],
  },
  {
    prompt: "You get one afternoon with a mentor. What do you practice?",
    choices: [
      ["Landing a boat without a splash", 4, 6],
      ["Getting a team out in total darkness", 13, 12],
      ["Stretching a cup of grain over two days", 9, 5],
      ["Making a decoy look convincing", 1, 8],
      ["Telling similar leaves apart", 11, 9],
    ],
  },
  {
    prompt: "Your best plan just failed. What gets you moving again?",
    choices: [
      ["Finding the exact step that went wrong", 3, 13],
      ["Doing one hard task with my hands", 7, 8],
      ["Taking a new route before doubt sets in", 6, 1],
      ["Waiting for my breathing to slow", 12, 10],
    ],
  },
  {
    prompt: "A storm has split the camp. What do friends trust you with?",
    choices: [
      ["Bracing the shelter against gusts", 2, 7],
      ["Keeping the last lamp going", 5, 3],
      ["Calming the most frightened person", 10, 1],
      ["Rescuing supplies from rising water", 4, 9],
      ["Turning the spare tarp into raincoats", 8, 11],
    ],
  },
  {
    prompt: "You suspect the arena repeats a pattern. How do you check?",
    choices: [
      ["Log the interval between power cuts", 5, 13],
      ["Mark each safe path on a map", 6, 3],
      ["Compare tracks around a fruit tree", 11, 10],
      ["Count how long each food drop lasts", 9, 4],
      ["Test one theory with a tiny model", 3, 1],
    ],
  },
  {
    prompt: "At dawn, there’s one last job before you leave. Which is yours?",
    choices: [
      ["Cover our tracks with cut branches", 7, 8],
      ["Check the weakest support one last time", 2, 5],
      ["Count heads and confirm the backup plan", 13, 9],
      ["Go back for the person still packing", 12, 2],
    ],
  },
];

export function scoreDistrict(answers: readonly number[]) {
  if (answers.length !== questions.length) throw new RangeError("Incomplete quiz");
  const points = profiles.map(() => 0);
  const primaryPicks = points.slice();
  const order = new Set<number>();
  questions.forEach(({ choices }, i) => {
    const choice = choices[answers[i]];
    if (!choice) throw new RangeError("Invalid answer");
    const [, first, second] = choice;
    points[first - 1] += 2;
    points[second - 1]++;
    primaryPicks[first - 1]++;
    order.add(first);
    order.add(second);
  });
  return [...order].sort((a, b) =>
    points[b - 1] - points[a - 1] || primaryPicks[b - 1] - primaryPicks[a - 1]
  )[0];
}
