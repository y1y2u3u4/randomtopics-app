export function fold(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replaceAll("ø", "o").replaceAll("ł", "l").replaceAll("æ", "ae").replaceAll("œ", "oe");
}

const blocked = new Set((
  "ass arse asshole arsehole bastard bitch bollocks bullshit crap cunt dick dickhead douche dumbass " +
  "fuck fucker fucking motherfucker shit shite shitty piss prick pussy cock cocksucker " +
  "slut whore twat wanker jerk idiot moron loser scum retard dyke fag spic chink kike"
).split(" "));

export function offensive(text: string) {
  const key = fold(text).replace(/[^\p{L}]/gu, "");
  return blocked.has(key) || /nigg(?:er|a)|faggot/.test(key);
}
