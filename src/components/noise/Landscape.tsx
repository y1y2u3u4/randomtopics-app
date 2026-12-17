import type { Theme } from "@/data/noiseScenes";

function Night() {
  return <>
    <circle cx="151" cy="93" r="78" fill="#fff4c4" opacity=".15" />
    <circle cx="151" cy="93" r="54" fill="#fff5c8" />
    <path fill="#f8d599" d="M120 76q14-25 26-7t-26 7M163 115q20-20 23 0t-23 0" />
    {Array.from({ length: 46 }, (_, i) =>
      <path key={i} fill="white" opacity={.4 + i % 4 * .17}
        transform={`translate(${i * 137 % 997} ${i * i * 29 % 290}) scale(${.3 + i % 5 * .18})`}
        d="M0-7L2-2 6 0 2 2 0 7-2 2-6 0-2-2Z" />)}
  </>;
}

function Clouds() {
  return [[-40, 133], [407, 99], [785, 178]].map(([x, y]) =>
    <path key={x} transform={`translate(${x} ${y})`} fill="white" opacity=".42"
      d="M0 0Q0-33 42-27Q80-100 128-38Q184-52 186-12Q222-13 224 0Z" />);
}

function Pines({ snow }: { snow: boolean }) {
  return [27, 113, 173, 357, 742, 812, 939, 977].map((x, i) =>
    <g key={x} transform={`translate(${x} ${340 + i % 3 * 16}) scale(${.5 + i * 7 % 5 * .19})`}>
      <path fill={snow ? "#29627c" : "#265573"} d="M0-174L-42-94H-23L-59-36H-34L-74 7H74L34-36H59L23-94H42Z" />
      {snow && <path fill="#dcf7ff" d="M0-174L-39-100L0-119L39-100ZM-28-87L-56-41L0-60L56-41L28-87L0-71Z" />}
    </g>);
}

export function Landscape({ theme }: { theme: Theme }) {
  switch (theme) {
    case "stars": return <>
      <Night /><Clouds />
      <path fill="#7066ae" d="M0 290Q99 232 235 338T570 328T1000 272V560H0Z" />
      <path fill="#437f9b" d="M0 354Q118 256 388 369T776 344T1000 322V560H0Z" />
      <Pines snow={false} />
      <path fill="#235975" d="M0 318Q250 430 521 409T1000 341V560H0Z" />
      <path fill="#36868c" d="M0 472Q190 374 506 480T1000 423V560H0Z" />
    </>;
    case "animals": return <>
      <Clouds />
      <path fill="#80be96" d="M0 235Q90 117 315 212T639 213T1000 172V560H0Z" />
      <path fill="#b9d96c" d="M0 198Q272 274 530 217T1000 271V560H0Z" />
      {[52, 219, 767, 951].map((x, i) =>
        <g key={x} transform={`translate(${x} ${i === 0 || i === 3 ? 299 : 223}) scale(${i === 0 || i === 3 ? 1.33 : .74})`}>
          <path fill="#985f49" d="M-17 0L-9-92-46-133-5-109 7-162 11-109 58-138 11-82 17 0Z" />
          <path fill="#278267" d="M-29-91C-130-74-126-184-72-183C-77-284 65-285 61-198C149-191 118-66 29-92Q0-73-29-91" />
          <path fill="#62b855" d="M-98-145Q-97-184-59-183C-76-246 45-287 57-192Q104-196 98-144Q71-167 43-141Q1-111-46-149Z" />
          <path fill="#bee56b" d="M-45-191Q-23-254 31-213Q-14-224-45-191" />
        </g>)}
      <path fill="#6abd70" d="M0 294Q460 197 1000 328V560H0Z" />
      <path fill="#c7eeac" d="M0 370Q122 333 174 395T375 453Q487 504 215 528H0Z" />
      <path fill="#54bed0" d="M0 382Q117 345 165 404T371 463Q425 506 204 516H0Z" />
      <path fill="#bcf7e8" d="M23 420h101l-64 5M128 467h143l-89 6M19 486h85l-42 5" />
    </>;
    case "monster": return <>
      <path fill="#8257a5" d="M0 0H1000V560H0ZM146 409Q173 109 388 150Q665 44 844 392Z" fillRule="evenodd" />
      <path fill="#553f94" d="M0 0H1000V284L935 153 889 246 836 81 759 145 708 74 618 107 494 62 404 112 352 86 289 177 217 105 126 267 64 162 0 248Z" />
      <path fill="#322965" d="M0 0H1000V390L921 286 873 75 812 94 778 36 691 68 654 150 624 51 527 76 455 30 351 61 330 113 271 38 174 88 109 67 56 298 0 351Z" />
      <path fill="#51437e" d="M0 234Q246 188 483 249T1000 219V560H0Z" />
      <path fill="#7861a9" d="M0 392Q234 205 521 344T1000 309V560H0Z" />
      {[50, 370, 724, 960].map((x, i) =>
        <g key={x} transform={`translate(${x} ${i % 2 ? 371 : 310}) scale(${i % 3 ? .63 : 1})`}>
          <path fill="#43c7e1" d="M-35 0L-73-81-42-74-19-50-23-125 5-160 28-117 18-38 42-75 77-85 40 0Z" />
          <path fill="#a0fffa" d="M-23-125L5-160 0-95 28-117 3 0ZM18-38L77-85 18 0Z" />
        </g>)}
    </>;
    case "fish": return <>
      <path fill="#e2fffc" opacity=".19" d="M84 0H225L92 489H0V185ZM318 0H375L193 488H150ZM667 0H874L520 482H430ZM907 0H960L733 439Z" />
      <path fill="#186893" d="M0 240Q99 161 177 334T456 402T743 366T1000 234V560H0Z" />
      {[20, 107, 703, 921, 968].map((x, i) =>
        <path key={x} transform={`translate(${x} 497) scale(${.57 + i * 3 % 5 * .14})`} fill={i % 2 ? "#37cab0" : "#219a97"}
          d="M0 0C-93-130 30-183-55-310C63-204-39-115 10-76Q-28-185 69-232Q14-184 21-110L7 0Z" />)}
      <path fill="#e6a775" d="M0 395Q241 504 487 448T1000 415V560H0Z" />
      <path fill="#ffda95" d="M0 476Q227 389 529 470T1000 436V560H0Z" />
      {[63, 256, 884, 969].map((x, i) =>
        <path key={x} transform={`translate(${x} 499) scale(${i % 2 ? .58 : 1})`} fill="none"
          stroke={i % 2 ? "#fa8972" : "#ee6089"} strokeWidth="16" strokeLinecap="round"
          d="M0 0V-136M0-27Q53-37 52-85M0-68Q-60-65-50-126M0-94Q33-100 32-146M-40-81L-68-93" />)}
    </>;
    case "christmas": return <>
      <Night />
      <path fill="#99bbdf" d="M0 275L288 74 403 182 584 110 900 247 1000 150V560H0Z" />
      <path fill="#f0fbff" d="M175 153L288 74 361 143 305 120 277 143 251 130Z" />
      <Pines snow />
      <g transform="translate(580 152)">
        <path fill="#8e4850" d="M0 115V0L64-59 144 0V115ZM102-27V-66H126V0Z" />
        <path fill="#d27a56" d="M0 113V0L64-59V113Z" />
        <path fill="none" stroke="#fff" strokeWidth="17" strokeLinecap="round" d="M-18 9L64-63 162 7" />
        <circle cx="90" cy="50" r="79" fill="#ffbf56" opacity=".21" />
        <path fill="#ffeb88" d="M15 31H49V74H15ZM81 29H126V74H81Z" />
        <path stroke="#984f39" strokeWidth="5" d="M104 29V74M81 51H126M32 31V74M15 51H49" />
      </g>
      <path fill="#c3e4f8" d="M0 219Q231 316 563 255T1000 268V560H0Z" />
      <path fill="#f3fbff" d="M0 369Q290 255 564 357T1000 288V560H0Z" />
    </>;
    case "alarm": return <>
      <Clouds />
      <circle fill="#ffebb1" cx="114" cy="103" r="53" />
      {Array.from({ length: 14 }, (_, i) =>
        <g key={i} transform={`translate(${i * 78} ${232 + i * 73 % 120})`}>
          <path fill={i % 2 ? "#785792" : "#936294"} d="M0 0L40-47 80 0V320H0Z" />
          <path fill="#ffd881" d="M13 16H31V46H13ZM49 16H67V46H49ZM13 70H31V100H13Z" />
        </g>)}
      <g transform="translate(70 0)">
        <path fill="#443e79" d="M104 511V152H79L164 35 249 152H225V511Z" />
        <circle cx="164" cy="209" r="44" fill="#fff4be" />
        <path stroke="#443e79" strokeWidth="8" fill="none" d="M164 176V209L191 216" />
      </g>
      <path fill="#37426e" d="M0 341L155 419 325 346 447 401 603 319 804 420 923 327 1000 379V560H0Z" />
    </>;
  }
}
