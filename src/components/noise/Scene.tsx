import { memo, type CSSProperties } from "react";
import { scenes, type Theme } from "@/data/noiseScenes";
import { Landscape } from "./Landscape";
import "./scene.css";

const colors = ["#ffae56", "#fff0c5", "#e59aff", "#7af3dc", "#b8ef70", "#ff957e", "#97dfff", "#d6beff", "#ffce69", "#ffeb80"];
const greens = ["#52dfb9", "#9ade78", "#64c9d6", "#50b88e", "#9ee6a6"];

function Foreground({ theme }: { theme: Theme }) {
  return <>
    <path fill={{ stars: "#1a5368", animals: "#268961", monster: "#40356f", fish: "#dd996f", christmas: "#aad4ef", alarm: "#262d5d" }[theme]}
      d="M0 461Q148 542 404 510T807 514Q933 502 1000 450V560H0Z" />
    {Array.from({ length: 14 }, (_, i) => {
      const x = i * 76;
      const transform = `translate(${x} ${524 + i * 37 % 34}) scale(${.55 + i % 4 * .2})`;
      switch (theme) {
        case "monster": return <g key={i} transform={`${transform} scale(.7)`}>
          <circle cy="-40" r="47" fill="#77ffff" opacity=".12" />
          <path fill="#c0fff5" d="M-11 0L-6-45H6L11 0Z" />
          <path fill={i % 2 ? "#fe81cc" : "#69f7ef"} d="M-35-33Q0-104 35-33Q0-22-35-33" />
          <path fill="white" d="M-10-51h9v8h-9ZM8-43h6v6H8Z" />
        </g>;
        case "fish": return <path key={i} transform={transform} fill="#ffe5b8" d="M-13 0Q0-19 13 0ZM18 4q5-8 10 0Z" />;
        case "christmas": return <path key={i} transform={transform} fill="#e9fbff" d="M-47 10Q-6-32 47 10Z" />;
        case "alarm": return <path key={i} transform={transform} fill="#ffca72" d="M-8 0V-27Q0-38 8-27V0Z" />;
        default: return <path key={i} transform={transform} fill={theme === "animals" ? "#86d760" : "#41a59a"}
          d="M-14 0L-28-35-8-14-3-51 5-11 28-34 14 0Z" />;
      }
    })}
  </>;
}

function Atmosphere({ theme }: { theme: Theme }) {
  const snow = theme === "christmas";
  const water = theme === "fish";
  const lights = theme === "stars";
  return <svg viewBox="0 0 1000 560" preserveAspectRatio="none" className="absolute inset-0 size-full z-[92]">
    <g className="noise-weather" fill={water ? "#175364" : snow ? "#d4efff" : "#cfdbf8"}>
      <path opacity=".36" d="M0 258Q220 136 559 295T1000 190V560H0Z" />
      <path opacity=".49" d="M0 330Q166 416 516 329T1000 344V560H0Z" />
      <path opacity=".27" d="M0 396Q331 302 710 424T1000 353V560H0Z" />
    </g>
    {(water || snow || lights) && Array.from({ length: 6 }, (_, group) =>
      <g key={group} className={snow ? "noise-snow" : "noise-drift"} style={{ animationDelay: delay(group) }}>
        {Array.from({ length: snow ? 11 : 3 }, (_, index) => {
          const i = group + index * 6;
          return <circle key={i} cx={i * 239 % 1000} cy={lights ? 360 + i * 73 % 200 : i * 83 % 560}
            r={water ? 4 + i % 9 : 2 + i % 4} stroke={lights ? "#ffec634d" : "#ffffff99"}
            strokeWidth={lights ? 11 : 2} fill={water ? "none" : lights ? "#fff696" : "white"} />;
        })}
      </g>)}
  </svg>;
}

// Stable pseudo-random phases keep server and client animation timing in sync.
function delay(i: number) {
  return `-${(i * 137 + i * i * 37) % 521 / 100}s`;
}

type Props = { theme: Theme; count: number; preview: boolean; loud: boolean };

export default memo(function Scene({ theme, count, preview, loud }: Props) {
  const { anchors, characters, sky } = scenes[theme];
  return (
    <div aria-hidden="true" data-theme={theme} className={`noise-scene${loud ? " is-loud" : ""}`}
      style={{ background: `linear-gradient(${sky.join(",")})` }}>
      <svg viewBox="0 0 1000 560" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <Landscape theme={theme} />
      </svg>
      {characters.slice(0, preview ? characters.length : count).map(([name, shape, detail], i) => {
        const [x, y, scale] = anchors[i];
        const style = {
          left: x + "%", top: y + "%", width: `min(${14 * scale}cqw, ${24 * scale}cqh)`,
          zIndex: y, "--phase": delay(i + 1),
        } as CSSProperties;
        return (
          <div key={name} data-character={name} className="noise-friend" style={style}>
            <div className="noise-arrival">
              <svg viewBox="0 0 100 100" className="noise-idle" fill={theme === "christmas" ? greens[i % greens.length] : colors[i]}
                stroke="#19264a" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
                {theme === "christmas" && <path fill="#ba784a" d="M43 70H57V96H43Z" />}
                {theme === "alarm" && <path fill="#ffd787" d="M40 21a10 10 0 1 1 20 0ZM40 77a10 10 0 1 0 20 0Z" />}
                <path d={shape} />
                <path d={detail} fill="#fff7d6" stroke="none" />
                <path d="M29 59h5M66 59h5" stroke="#f56776" strokeWidth="5" opacity=".65" />
                <g className="noise-eyes" fill="#19264a" stroke="none">
                  <circle cx="38" cy="51" r="4" /><circle cx="62" cy="51" r="4" />
                </g>
                <path d="M44 61Q50 68 56 61" fill="none" />
              </svg>
            </div>
          </div>
        );
      })}
      <svg viewBox="0 0 1000 560" preserveAspectRatio="none" className="absolute inset-0 size-full z-[90]">
        <Foreground theme={theme} />
      </svg>
      <Atmosphere theme={theme} />
    </div>
  );
});
