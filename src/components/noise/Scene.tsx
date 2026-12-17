export const themes = {
  stars: ["Stars", "Estrellas"], animals: ["Animals", "Animales"], monster: ["Monsters", "Monstruos"],
  fish: ["Fish", "Peces"], christmas: ["Christmas", "Navidad"], alarm: ["Bells", "Campanas"],
};
export type Theme = keyof typeof themes;

const colors = ["#fbbf72", "#92e6cb", "#faa6b8", "#baabff", "#fff1aa"];

function Friend({ theme, index }: { theme: Theme; index: number }) {
  const color = colors[index % colors.length];
  const odd = index % 2;
  return (
    <svg viewBox="0 0 100 100" className="w-full" fill={color} stroke="#152842" strokeWidth="3" strokeLinejoin="round">
      {theme === "stars" && (
        <path d="M50 5Q54 4 66 32L94 36Q100 38 77 60L82 90Q80 96 50 80Q20 96 18 90L23 60Q0 38 6 36L34 32Q46 4 50 5Z" />
      )}
      {theme === "animals" && <>
        {odd ? <path d="M19 54Q5 -16 42 31H58Q95 -16 81 54Z" /> :
          <path d="M19 53L14 12L47 32H53L86 12L81 53Z" />}
        <rect x="13" y="27" width="74" height="62" rx="30" />
        <ellipse cx="50" cy="68" rx="18" ry="14" fill="#fff7dc" stroke="none" />
      </>}
      {theme === "monster" && <>
        <path d="M33 34L24 9L46 27M65 37L76 9L52 27" fill="#fff1ac" />
        <path d="M12 73Q4 26 34 29Q54 4 71 30Q96 32 88 74Q78 98 61 84Q50 95 39 84Q18 96 12 73Z" />
        <circle cx={odd ? 35 : 65} cy="52" r="12" fill="white" />
      </>}
      {theme === "fish" && <>
        <path d="M75 48L97 29V76L75 62M32 34Q43 7 68 34" />
        <ellipse cx="45" cy="55" rx="40" ry="29" />
        <path d="M72 49Q94 58 71 66" fill="#fff1ac" />
        <circle cx="12" cy="19" r="6" fill="none" stroke="#cbfaff" />
      </>}
      {theme === "christmas" && <>
        <path d="M42 72H58V94H42Z" fill="#e59757" />
        <path d="M50 13L17 49H28L7 81H93L72 49H83Z" fill={odd ? "#9ee5ac" : "#63d5bc"} />
        <path d="M50 2L56 11L67 12L59 21L60 31L50 26L40 31L41 21L33 12L44 11Z" />
      </>}
      {theme === "alarm" && <>
        <circle cx="50" cy="21" r="11" />
        <circle cx="50" cy="80" r="11" fill="#fff2be" />
        <path d="M9 80Q22 66 22 53C22 12 78 12 78 53Q78 66 91 80Z" />
      </>}
      <g fill="#152842" stroke="none">
        <circle cx="35" cy="52" r="4" /><circle cx="65" cy="52" r="4" />
      </g>
      <path d="M43 63Q50 72 57 63" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export default function Scene({ theme, count, preview }: { theme: Theme; count: number; preview: boolean }) {
  return (
    <div aria-hidden="true" className="relative isolate overflow-hidden rounded-2xl py-3 bg-gradient-to-b from-[#193459] to-[#247477]">
      <svg className="absolute inset-0 w-full h-full -z-10" viewBox="0 0 600 200" preserveAspectRatio="none">
        <path d="M0 118Q160 30 380 120T600 84V200H0Z" fill="#85eecc" opacity=".18" />
        <path d="M0 160Q110 205 330 148T600 154V200H0Z" fill={theme === "christmas" ? "#dcfafa" : "#0a4054"} />
        {[24, 88, 214, 342, 402, 550].map(x => <circle key={x} cx={x} cy={x % 73 + 10} r="2" fill="white" />)}
      </svg>
      <div className="grid grid-cols-5 max-w-[min(100%,52vh)] mx-auto">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="relative">
            <div className="absolute inset-[20%] rounded-full border border-dashed border-white/40 -z-10" />
            <div className={`motion-safe:transition-transform duration-700 ${i < count || preview ? "scale-100" : "scale-0"}`}>
              <Friend theme={theme} index={i} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
