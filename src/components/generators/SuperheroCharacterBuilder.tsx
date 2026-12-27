"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ALIGNMENTS,
  ALIGNMENT_MAP,
  BUILDER_PRESETS,
  CARD_THEMES,
  CARD_THEME_LIST,
  EMBLEMS,
  INITIAL_HERO,
  ORIGIN_CATEGORIES,
  ORIGINS,
  POWER_DOMAINS,
  POWER_TIERS,
  POWER_TIER_MAP,
  POWERS,
  SUIT_PALETTES,
  decodeSuperheroShare,
  encodeSuperheroShare,
  formatSuperheroCopyText,
  generateSuperhero,
  overallPowerRating,
  rerollSingleField,
  rollStatsForPower,
  type AlignmentId,
  type BuilderPresetId,
  type CardThemeId,
  type EmblemId,
  type LockableField,
  type OriginCategoryId,
  type PowerDomainId,
  type PowerTierId,
  type SuperheroBuild,
} from "@/data/superheroBuilder";
import { NEXT_GENERATOR_RESULT_EVENT } from "@/data/nextGenerator";
import { track } from "@/lib/track";

const ROSTER_STORAGE_KEY = "rt_superhero_builder_roster_v1";
const MAX_SAVED_HEROES = 24;

interface SavedRosterEntry {
  id: string;
  savedAt: string;
  theme: CardThemeId;
  hero: SuperheroBuild;
}

const STAT_ROWS: readonly { key: keyof SuperheroBuild["stats"]; label: string; short: string; color: string }[] = [
  { key: "strength", label: "Strength", short: "STR", color: "#f43f5e" },
  { key: "speed", label: "Speed", short: "SPD", color: "#38bdf8" },
  { key: "energy", label: "Energy", short: "NRG", color: "#facc15" },
  { key: "intellect", label: "Intellect", short: "INT", color: "#a855f7" },
  { key: "durability", label: "Durability", short: "DUR", color: "#34d399" },
  { key: "stealth", label: "Stealth", short: "STL", color: "#fb923c" },
];

const EMPTY_LOCKS: Record<LockableField, boolean> = {
  identity: false,
  alignment: false,
  origin: false,
  power: false,
  weakness: false,
  suit: false,
  nemesis: false,
};

// ── Shared Emblem Paths (SVG + Canvas) ──────────────────────────────────────
function EmblemSvgGlyph({ emblem, accent, glow }: { emblem: EmblemId; accent: string; glow: string }) {
  switch (emblem) {
    case "lightning":
      return <polygon points="56,18 32,54 48,54 42,84 70,46 53,46" fill={accent} stroke={glow} strokeWidth="2.5" strokeLinejoin="round" />;
    case "star":
      return (
        <polygon
          points="50,17 59,39 83,41 64,56 70,80 50,67 30,80 36,56 17,41 41,39"
          fill={accent}
          stroke={glow}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      );
    case "shield":
      return (
        <g>
          <path d="M50 18 L76 28 V52 C76 68 64 78 50 84 C36 78 24 68 24 52 V28 Z" fill={accent} stroke={glow} strokeWidth="2.5" />
          <path d="M50 28 L64 34 V50 C64 60 57 67 50 72 C43 67 36 60 36 50 V34 Z" fill="rgba(0,0,0,0.28)" />
        </g>
      );
    case "nova":
      return (
        <g>
          <polygon
            points="50,14 57,38 82,30 62,48 84,64 58,60 50,86 42,60 16,64 38,48 18,30 43,38"
            fill={accent}
            stroke={glow}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="50" r="10" fill={glow} />
        </g>
      );
    case "wing":
      return (
        <g fill={accent} stroke={glow} strokeWidth="2" strokeLinejoin="round">
          <path d="M50 62 C36 58 22 46 16 28 C28 34 38 38 48 44 Z" />
          <path d="M50 62 C64 58 78 46 84 28 C72 34 62 38 52 44 Z" />
          <polygon points="50,24 56,52 50,76 44,52" fill={glow} />
        </g>
      );
    case "crescent":
      return (
        <g>
          <path
            d="M64 24 A28 28 0 1 0 64 76 A21 21 0 1 1 64 24 Z"
            fill={accent}
            stroke={glow}
            strokeWidth="2.2"
          />
          <polygon points="68,36 71,44 79,45 73,50 75,58 68,54 61,58 63,50 57,45 65,44" fill={glow} />
        </g>
      );
    case "vortex":
      return (
        <g fill="none" strokeLinecap="round">
          <circle cx="50" cy="50" r="28" stroke={accent} strokeWidth="5" strokeDasharray="24 12" />
          <circle cx="50" cy="50" r="18" stroke={glow} strokeWidth="4" strokeDasharray="16 10" />
          <circle cx="50" cy="50" r="7" fill={accent} />
        </g>
      );
    case "crown":
      return (
        <path
          d="M20 70 L24 34 L40 50 L50 26 L60 50 L76 34 L80 70 Z"
          fill={accent}
          stroke={glow}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      );
    case "prism":
      return (
        <g>
          <polygon points="50,16 80,50 50,84 20,50" fill={accent} stroke={glow} strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="50,29 66,50 50,71 34,50" fill="rgba(0,0,0,0.3)" stroke={glow} strokeWidth="1.5" />
        </g>
      );
    case "phoenix":
      return (
        <g fill={accent} stroke={glow} strokeWidth="2" strokeLinejoin="round">
          <path d="M50 20 C60 32 76 32 82 22 C78 44 66 56 50 80 C34 56 22 44 18 22 C24 32 40 32 50 20 Z" />
          <polygon points="50,34 57,52 50,68 43,52" fill={glow} />
        </g>
      );
  }
}

function HeroCrestPreview({ hero }: { hero: SuperheroBuild }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={116}
      height={116}
      className="h-[116px] w-[116px] shrink-0 drop-shadow-[0_10px_24px_rgba(0,0,0,0.45)]"
      role="img"
      aria-label={`${hero.codename} chest crest emblem`}
    >
      <defs>
        <linearGradient id="rtHeroSuitBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={hero.suitPrimary} />
          <stop offset="100%" stopColor={hero.suitSecondary} />
        </linearGradient>
      </defs>
      {/* Outer Shield Badge */}
      <path
        d="M50 4 L89 19 V51 C89 74 71 89 50 96 C29 89 11 74 11 51 V19 Z"
        fill="url(#rtHeroSuitBg)"
        stroke={hero.suitAccent}
        strokeWidth="3.5"
      />
      {/* Inner Rim */}
      <path
        d="M50 10 L83 23 V50 C83 69 68 83 50 89 C32 83 17 69 17 50 V23 Z"
        fill="none"
        stroke={hero.suitGlow}
        strokeOpacity="0.45"
        strokeWidth="1.4"
      />
      <EmblemSvgGlyph emblem={hero.emblem} accent={hero.suitAccent} glow={hero.suitGlow} />
    </svg>
  );
}

// ── Canvas 1080×1350 Trading Card Renderer ──────────────────────────────────
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        let tail = words.slice(i).join(" ");
        while (ctx.measureText(tail).width > maxWidth && tail.length > 4) {
          tail = `${tail.slice(0, -4).trimEnd()}…`;
        }
        lines.push(tail);
        return lines;
      }
    }
  }
  lines.push(current);
  return lines;
}

function drawCanvasCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  hero: SuperheroBuild,
) {
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  const s = size / 100;
  ctx.scale(s, s);

  const grad = ctx.createLinearGradient(10, 5, 90, 95);
  grad.addColorStop(0, hero.suitPrimary);
  grad.addColorStop(1, hero.suitSecondary);

  ctx.beginPath();
  ctx.moveTo(50, 4);
  ctx.lineTo(89, 19);
  ctx.lineTo(89, 51);
  ctx.bezierCurveTo(89, 74, 71, 89, 50, 96);
  ctx.bezierCurveTo(29, 89, 11, 74, 11, 51);
  ctx.lineTo(11, 19);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = hero.suitAccent;
  ctx.stroke();

  const drawPoly = (pts: [number, number][], fill: string, stroke?: string, lw = 2.5) => {
    ctx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  };

  switch (hero.emblem) {
    case "lightning":
      drawPoly([[56, 18], [32, 54], [48, 54], [42, 84], [70, 46], [53, 46]], hero.suitAccent, hero.suitGlow);
      break;
    case "star":
      drawPoly(
        [[50, 17], [59, 39], [83, 41], [64, 56], [70, 80], [50, 67], [30, 80], [36, 56], [17, 41], [41, 39]],
        hero.suitAccent,
        hero.suitGlow,
      );
      break;
    case "shield":
      ctx.beginPath();
      ctx.moveTo(50, 18);
      ctx.lineTo(76, 28);
      ctx.lineTo(76, 52);
      ctx.bezierCurveTo(76, 68, 64, 78, 50, 84);
      ctx.bezierCurveTo(36, 78, 24, 68, 24, 52);
      ctx.lineTo(24, 28);
      ctx.closePath();
      ctx.fillStyle = hero.suitAccent;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = hero.suitGlow;
      ctx.stroke();
      break;
    case "nova":
      drawPoly(
        [[50, 14], [57, 38], [82, 30], [62, 48], [84, 64], [58, 60], [50, 86], [42, 60], [16, 64], [38, 48], [18, 30], [43, 38]],
        hero.suitAccent,
        hero.suitGlow,
      );
      ctx.beginPath();
      ctx.arc(50, 50, 10, 0, Math.PI * 2);
      ctx.fillStyle = hero.suitGlow;
      ctx.fill();
      break;
    case "wing":
      drawPoly([[50, 62], [22, 46], [16, 28], [48, 44]], hero.suitAccent, hero.suitGlow);
      drawPoly([[50, 62], [78, 46], [84, 28], [52, 44]], hero.suitAccent, hero.suitGlow);
      drawPoly([[50, 24], [56, 52], [50, 76], [44, 52]], hero.suitGlow);
      break;
    case "crescent":
      ctx.beginPath();
      ctx.arc(50, 50, 26, 0.55, Math.PI * 2 - 0.55);
      ctx.arc(58, 50, 19, Math.PI * 2 - 0.65, 0.65, true);
      ctx.closePath();
      ctx.fillStyle = hero.suitAccent;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = hero.suitGlow;
      ctx.stroke();
      break;
    case "vortex":
      ctx.strokeStyle = hero.suitAccent;
      ctx.lineWidth = 5;
      ctx.setLineDash([20, 10]);
      ctx.beginPath();
      ctx.arc(50, 50, 27, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = hero.suitGlow;
      ctx.lineWidth = 4;
      ctx.setLineDash([14, 8]);
      ctx.beginPath();
      ctx.arc(50, 50, 17, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(50, 50, 7, 0, Math.PI * 2);
      ctx.fillStyle = hero.suitAccent;
      ctx.fill();
      break;
    case "crown":
      drawPoly([[20, 70], [24, 34], [40, 50], [50, 26], [60, 50], [76, 34], [80, 70]], hero.suitAccent, hero.suitGlow);
      break;
    case "prism":
      drawPoly([[50, 16], [80, 50], [50, 84], [20, 50]], hero.suitAccent, hero.suitGlow);
      drawPoly([[50, 30], [66, 50], [50, 70], [34, 50]], "rgba(0,0,0,0.32)", hero.suitGlow, 1.8);
      break;
    case "phoenix":
      drawPoly([[50, 20], [82, 24], [68, 56], [50, 82], [32, 56], [18, 24]], hero.suitAccent, hero.suitGlow);
      drawPoly([[50, 34], [57, 52], [50, 68], [43, 52]], hero.suitGlow);
      break;
  }

  ctx.restore();
}

function renderHeroCardPng(hero: SuperheroBuild, themeId: CardThemeId): string {
  const theme = CARD_THEMES[themeId] ?? CARD_THEMES["comic-neon"];
  const alignment = ALIGNMENT_MAP[hero.alignment];
  const tier = POWER_TIER_MAP[hero.powerTier];
  const ovr = overallPowerRating(hero.stats);

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, theme.bgTop);
  grad.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Comic halftone corner dots
  ctx.fillStyle = theme.isDark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.06)";
  for (let gx = 32; gx < W; gx += 46) {
    for (let gy = 32; gy < H; gy += 46) {
      if ((gx + gy) % 92 === 0) {
        ctx.beginPath();
        ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Outer card frame
  const cardX = 46;
  const cardY = 46;
  const cardW = W - 92;
  const cardH = H - 92;
  ctx.fillStyle = theme.cardBg;
  roundRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = theme.cardBorder;
  ctx.stroke();

  // Suit accent top stripe
  ctx.save();
  roundRect(ctx, cardX, cardY, cardW, 18, 32);
  ctx.clip();
  const stripeGrad = ctx.createLinearGradient(cardX, 0, cardX + cardW, 0);
  stripeGrad.addColorStop(0, hero.suitPrimary);
  stripeGrad.addColorStop(0.5, hero.suitAccent);
  stripeGrad.addColorStop(1, hero.suitGlow);
  ctx.fillStyle = stripeGrad;
  ctx.fillRect(cardX, cardY, cardW, 18);
  ctx.restore();

  // Top banner row
  const padX = 42;
  const innerX = cardX + padX;
  const innerW = cardW - padX * 2;

  ctx.font = "800 20px system-ui, -apple-system, sans-serif";
  const topTag = `SUPERHERO DOSSIER · ${alignment.label.toUpperCase()} · ${tier.label.toUpperCase()}`;
  const tagW = Math.min(innerW - 140, ctx.measureText(topTag).width + 38);
  ctx.fillStyle = theme.badgeBg;
  roundRect(ctx, innerX, cardY + 38, tagW, 42, 21);
  ctx.fill();
  ctx.fillStyle = theme.badgeText;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(topTag, innerX + 19, cardY + 60);

  // OVR Power Rating pill
  ctx.fillStyle = hero.suitPrimary;
  roundRect(ctx, cardX + cardW - padX - 122, cardY + 36, 122, 46, 14);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = hero.suitAccent;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.font = "800 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(`OVR ${ovr}`, cardX + cardW - padX - 61, cardY + 60);

  // Header section: Crest + Codename + Identity + Suit Swatches
  const headerY = cardY + 104;
  drawCanvasCrest(ctx, innerX + 92, headerY + 96, 178, hero);

  const textColX = innerX + 206;
  const textColW = innerW - 206;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = theme.titleText;
  ctx.font = "900 54px system-ui, -apple-system, sans-serif";
  const nameLines = wrapCanvasText(ctx, hero.codename.toUpperCase(), textColW, 2);
  nameLines.forEach((line, i) => {
    ctx.fillText(line, textColX, headerY + 6 + i * 58);
  });

  const subTop = headerY + 14 + nameLines.length * 58;
  ctx.fillStyle = theme.bodyText;
  ctx.font = "700 25px system-ui, -apple-system, sans-serif";
  ctx.fillText(`${hero.civilianName} · ${hero.dayJob}`, textColX, subTop);

  ctx.fillStyle = theme.mutedText;
  ctx.font = "600 22px system-ui, -apple-system, sans-serif";
  ctx.fillText(`Faction: ${hero.faction}`, textColX, subTop + 34);

  // Suit swatches row
  const swatchY = subTop + 72;
  const swatches = [
    { hex: hero.suitPrimary, label: "Primary" },
    { hex: hero.suitSecondary, label: "Base" },
    { hex: hero.suitAccent, label: "Accent" },
  ];
  swatches.forEach((sw, idx) => {
    const sx = textColX + idx * 176;
    ctx.fillStyle = sw.hex;
    roundRect(ctx, sx, swatchY, 34, 34, 9);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = theme.isDark ? "rgba(255,255,255,0.4)" : "rgba(15,23,42,0.35)";
    ctx.stroke();

    ctx.fillStyle = theme.bodyText;
    ctx.font = "700 18px ui-monospace, monospace";
    ctx.fillText(sw.hex.toUpperCase(), sx + 44, swatchY + 8);
  });

  // Helper for info boxes
  const drawBox = (
    x: number,
    y: number,
    w: number,
    h: number,
    kicker: string,
    headline: string,
    body: string,
    accentHex: string,
  ) => {
    ctx.fillStyle = theme.panelBg;
    roundRect(ctx, x, y, w, h, 22);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = theme.panelBorder;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = accentHex;
    ctx.font = "800 18px system-ui, -apple-system, sans-serif";
    ctx.fillText(kicker.toUpperCase(), x + 26, y + 18);

    ctx.fillStyle = theme.titleText;
    ctx.font = "800 28px system-ui, -apple-system, sans-serif";
    const headLines = wrapCanvasText(ctx, headline, w - 52, 1);
    ctx.fillText(headLines[0], x + 26, y + 46);

    ctx.fillStyle = theme.bodyText;
    ctx.font = "500 22px system-ui, -apple-system, sans-serif";
    const bodyLines = wrapCanvasText(ctx, body, w - 52, 3);
    bodyLines.forEach((line, i) => {
      ctx.fillText(line, x + 26, y + 84 + i * 30);
    });
  };

  // Primary Power Box
  const powerY = cardY + 324;
  drawBox(
    innerX,
    powerY,
    innerW,
    180,
    `Primary Power · Signature Move: ${hero.signatureMove}`,
    hero.powerName,
    hero.powerDescription,
    theme.isDark ? "#38bdf8" : "#0369a1",
  );

  // Two-column row: Origin + Weakness
  const midY = powerY + 198;
  const colGap = 20;
  const halfW = (innerW - colGap) / 2;
  drawBox(
    innerX,
    midY,
    halfW,
    194,
    "Origin Story",
    hero.originLabel,
    hero.originSummary,
    theme.isDark ? "#c084fc" : "#6d28d9",
  );
  drawBox(
    innerX + halfW + colGap,
    midY,
    halfW,
    194,
    "Fatal Weakness",
    hero.weaknessTitle,
    hero.weaknessDetail,
    theme.isDark ? "#fb7185" : "#be123c",
  );

  // Power Grid 6-Stat Box
  const gridY = midY + 212;
  const gridH = 228;
  ctx.fillStyle = theme.panelBg;
  roundRect(ctx, innerX, gridY, innerW, gridH, 22);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = theme.panelBorder;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = theme.isDark ? "#fcd34d" : "#b45309";
  ctx.font = "800 18px system-ui, -apple-system, sans-serif";
  ctx.fillText("POWER GRID · 6-AXIS RATING", innerX + 26, gridY + 18);

  ctx.fillStyle = theme.mutedText;
  ctx.font = "600 18px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "right";
  const suitLines = wrapCanvasText(ctx, `Suit: ${hero.suitStyle}`, innerW - 360, 1);
  ctx.fillText(suitLines[0], innerX + innerW - 26, gridY + 18);

  const statColW = (innerW - 76) / 2;
  STAT_ROWS.forEach((row, idx) => {
    const col = idx % 2;
    const rowIdx = Math.floor(idx / 2);
    const sx = innerX + 26 + col * (statColW + 24);
    const sy = gridY + 56 + rowIdx * 54;
    const val = hero.stats[row.key];

    ctx.textAlign = "left";
    ctx.fillStyle = theme.bodyText;
    ctx.font = "700 20px system-ui, -apple-system, sans-serif";
    ctx.fillText(row.label, sx, sy);

    ctx.textAlign = "right";
    ctx.fillStyle = theme.titleText;
    ctx.font = "800 20px ui-monospace, monospace";
    ctx.fillText(String(val), sx + statColW, sy);

    const barY = sy + 28;
    const barH = 12;
    ctx.fillStyle = theme.isDark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.12)";
    roundRect(ctx, sx, barY, statColW, barH, 6);
    ctx.fill();

    ctx.fillStyle = row.color;
    roundRect(ctx, sx, barY, Math.max(14, (statColW * val) / 100), barH, 6);
    ctx.fill();
  });

  // Arch-Nemesis & Catchphrase Box
  const nemY = gridY + gridH + 18;
  const nemH = 162;
  ctx.fillStyle = theme.panelBg;
  roundRect(ctx, innerX, nemY, innerW, nemH, 22);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = theme.panelBorder;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = theme.isDark ? "#34d399" : "#047857";
  ctx.font = "800 18px system-ui, -apple-system, sans-serif";
  ctx.fillText(`ARCH-NEMESIS: ${hero.nemesisName.toUpperCase()}`, innerX + 26, nemY + 18);

  ctx.fillStyle = theme.bodyText;
  ctx.font = "500 21px system-ui, -apple-system, sans-serif";
  const hookLines = wrapCanvasText(ctx, hero.storyHook, innerW - 52, 2);
  hookLines.forEach((line, i) => {
    ctx.fillText(line, innerX + 26, nemY + 46 + i * 28);
  });

  ctx.fillStyle = theme.titleText;
  ctx.font = "italic 700 22px Georgia, 'Times New Roman', serif";
  const quoteLines = wrapCanvasText(ctx, `“${hero.catchphrase}”`, innerW - 52, 1);
  ctx.fillText(quoteLines[0], innerX + 26, nemY + 114);

  // Watermark Footer
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = theme.mutedText;
  ctx.font = "700 21px system-ui, -apple-system, sans-serif";
  ctx.fillText("randomtopics.app/superhero-character-builder", W / 2, cardY + cardH - 34);

  return canvas.toDataURL("image/png");
}

function LockRerollButtons({
  field,
  locked,
  onToggleLock,
  onReroll,
  label,
}: {
  field: LockableField;
  locked: boolean;
  onToggleLock: (f: LockableField) => void;
  onReroll: (f: LockableField) => void;
  label: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => onToggleLock(field)}
        aria-pressed={locked}
        aria-label={locked ? `Unlock ${label}` : `Lock ${label}`}
        className={`min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors border ${
          locked
            ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
            : "border-white/10 bg-white/5 text-[var(--text-muted)] hover:border-white/25 hover:text-[var(--text-primary)]"
        }`}
      >
        {locked ? "🔒 Locked" : "🔓 Lock"}
      </button>
      <button
        type="button"
        onClick={() => onReroll(field)}
        aria-label={`Reroll ${label}`}
        className="min-h-[36px] rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-semibold text-[var(--neon-cyan)] transition-colors hover:border-[var(--neon-cyan)]/40 hover:bg-[rgba(0,229,255,0.1)]"
      >
        ↻ Reroll
      </button>
    </div>
  );
}

export default function SuperheroCharacterBuilder() {
  const [hero, setHero] = useState<SuperheroBuild>(INITIAL_HERO);
  const [locks, setLocks] = useState<Record<LockableField, boolean>>(EMPTY_LOCKS);
  const [activePreset, setActivePreset] = useState<BuilderPresetId>("random");
  const [cardTheme, setCardTheme] = useState<CardThemeId>("comic-neon");
  const [roster, setRoster] = useState<SavedRosterEntry[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [sharedLoaded, setSharedLoaded] = useState<boolean>(false);
  const [editingIdentity, setEditingIdentity] = useState<boolean>(false);

  const lockedCount = useMemo(
    () => Object.values(locks).filter(Boolean).length,
    [locks],
  );
  const ovr = useMemo(() => overallPowerRating(hero.stats), [hero.stats]);
  const alignmentMeta = ALIGNMENT_MAP[hero.alignment];
  const tierMeta = POWER_TIER_MAP[hero.powerTier];

  const notifyStatus = useCallback((msg: string) => {
    setStatusMessage(msg);
  }, []);

  // Auto-clear status toast
  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(""), 2800);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  // Load saved roster & optional ?hero= share link on client mount
  useEffect(() => {
    let active = true;
    let savedRoster: SavedRosterEntry[] | null = null;
    try {
      const raw = window.localStorage.getItem(ROSTER_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedRosterEntry[];
        if (Array.isArray(parsed)) savedRoster = parsed.slice(0, MAX_SAVED_HEROES);
      }
    } catch {
      // ignore storage errors
    }

    let decoded: ReturnType<typeof decodeSuperheroShare> = null;
    try {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("hero");
      if (code) decoded = decodeSuperheroShare(code);
    } catch {
      // ignore invalid URL params
    }

    queueMicrotask(() => {
      if (!active) return;
      if (savedRoster) setRoster(savedRoster);
      if (decoded) {
        setHero(decoded.hero);
        setCardTheme(decoded.theme);
        setSharedLoaded(true);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const persistRoster = useCallback((next: SavedRosterEntry[]) => {
    setRoster(next);
    try {
      window.localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const emitGenerateSignal = useCallback((source: string) => {
    track("generate_success", {
      tool: "superhero-character-builder",
      source,
    });
    window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT));
  }, []);

  const handleRandomizeAll = useCallback(
    (presetOverride?: BuilderPresetId) => {
      const preset = presetOverride ?? activePreset;
      setHero((cur) =>
        generateSuperhero({
          preset,
          current: cur,
          locks,
        }),
      );
      setSharedLoaded(false);
      emitGenerateSignal(preset);
    },
    [activePreset, locks, emitGenerateSignal],
  );

  const handleSelectPreset = useCallback(
    (presetId: BuilderPresetId) => {
      setActivePreset(presetId);
      setHero((cur) =>
        generateSuperhero({
          preset: presetId,
          current: cur,
          locks,
        }),
      );
      setSharedLoaded(false);
      emitGenerateSignal(`preset:${presetId}`);
    },
    [locks, emitGenerateSignal],
  );

  const handleToggleLock = useCallback((field: LockableField) => {
    setLocks((prev) => ({ ...prev, [field]: !prev[field] }));
  }, []);

  const handleUnlockAll = useCallback(() => {
    setLocks(EMPTY_LOCKS);
    notifyStatus("All fields unlocked");
  }, [notifyStatus]);

  const handleRerollField = useCallback(
    (field: LockableField) => {
      setHero((cur) => rerollSingleField(cur, field));
      setSharedLoaded(false);
      emitGenerateSignal(`reroll:${field}`);
    },
    [emitGenerateSignal],
  );

  // Keyboard shortcut: press R when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        handleRandomizeAll();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleRandomizeAll]);

  const handleAlignmentPick = useCallback((alignment: AlignmentId) => {
    const meta = ALIGNMENT_MAP[alignment];
    setHero((cur) => ({
      ...cur,
      alignment,
      faction: meta.factions[0],
    }));
  }, []);

  const handleOriginCategoryPick = useCallback((category: OriginCategoryId) => {
    const pool = ORIGINS.filter((o) => o.category === category);
    const chosen = pool[Math.floor(Math.random() * pool.length)] ?? ORIGINS[0];
    setHero((cur) => ({
      ...cur,
      originCategory: category,
      originLabel: chosen.label,
      originSummary: chosen.summary,
    }));
  }, []);

  const handlePowerDomainPick = useCallback((domain: PowerDomainId) => {
    const pool = POWERS.filter((p) => p.domain === domain);
    const chosen = pool[Math.floor(Math.random() * pool.length)] ?? POWERS[0];
    setHero((cur) => ({
      ...cur,
      powerDomain: domain,
      powerName: chosen.name,
      powerDescription: chosen.description,
      signatureMove: chosen.signatureMove,
      stats: rollStatsForPower(chosen, cur.powerTier, Math.random),
    }));
  }, []);

  const handlePowerTierPick = useCallback((tier: PowerTierId) => {
    setHero((cur) => {
      const matched = POWERS.find((p) => p.name === cur.powerName) ?? POWERS[0];
      return {
        ...cur,
        powerTier: tier,
        stats: rollStatsForPower(matched, tier, Math.random),
      };
    });
  }, []);

  const handleExportPng = useCallback(() => {
    const dataUrl = renderHeroCardPng(hero, cardTheme);
    if (!dataUrl) {
      notifyStatus("Canvas export unavailable in this browser.");
      return;
    }
    const slug = hero.codename
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "superhero";
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `${slug}-character-card.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    track("share_click", { tool: "superhero-character-builder", method: "png_download", theme: cardTheme });
    notifyStatus(`Downloaded ${slug}-character-card.png`);
  }, [hero, cardTheme, notifyStatus]);

  const handleCopySheet = useCallback(async () => {
    const text = formatSuperheroCopyText(hero);
    try {
      await navigator.clipboard.writeText(text);
      track("copy_result", { tool: "superhero-character-builder", format: "sheet" });
      notifyStatus("Hero character sheet copied!");
    } catch {
      notifyStatus("Copy failed — select text manually.");
    }
  }, [hero, notifyStatus]);

  const handleCopyShareLink = useCallback(async () => {
    const code = encodeSuperheroShare(hero, cardTheme);
    const url = `${window.location.origin}/superhero-character-builder?hero=${code}`;
    try {
      await navigator.clipboard.writeText(url);
      track("share_click", { tool: "superhero-character-builder", method: "share_link" });
      notifyStatus("Shareable hero link copied!");
    } catch {
      notifyStatus("Could not copy share link.");
    }
  }, [hero, cardTheme, notifyStatus]);

  const handleSaveToRoster = useCallback(() => {
    const entry: SavedRosterEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      savedAt: new Date().toISOString().slice(0, 10),
      theme: cardTheme,
      hero,
    };
    const deduped = roster.filter(
      (r) => !(r.hero.codename === hero.codename && r.hero.powerName === hero.powerName),
    );
    persistRoster([entry, ...deduped].slice(0, MAX_SAVED_HEROES));
    notifyStatus(`Saved ${hero.codename} to your local roster`);
  }, [hero, cardTheme, roster, persistRoster, notifyStatus]);

  const handleDeleteSaved = useCallback(
    (id: string) => {
      persistRoster(roster.filter((r) => r.id !== id));
    },
    [roster, persistRoster],
  );

  return (
    <section aria-label="Superhero Character Builder" className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
      {/* Preset Bar */}
      <div className="glass-card p-4 sm:p-6 space-y-4">
        {sharedLoaded && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs text-[var(--text-primary)]">
            <span>🔗 Viewing a shared superhero build — lock what you like and reroll the rest to remix.</span>
            <button
              type="button"
              onClick={() => setSharedLoaded(false)}
              className="font-semibold text-[var(--neon-cyan)] hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Quick hero archetype presets">
          {BUILDER_PRESETS.map((p) => {
            const active = activePreset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPreset(p.id)}
                aria-pressed={active}
                className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all border ${
                  active
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)] shadow-[0_0_16px_rgba(0,229,255,0.18)]"
                    : "border-white/10 bg-white/[0.04] text-[var(--text-secondary)] hover:border-white/25 hover:text-[var(--text-primary)]"
                }`}
              >
                <span aria-hidden="true" className="mr-1.5">{p.emoji}</span>
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Main Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleRandomizeAll()}
            className="min-h-[48px] flex-1 sm:flex-none rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-6 py-3 text-sm sm:text-base font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 transition-transform hover:scale-[1.01] active:scale-[0.99]"
          >
            🎲 {lockedCount > 0 ? `Randomize Unlocked (${7 - lockedCount})` : "Randomize Hero"}
          </button>

          <button
            type="button"
            onClick={handleExportPng}
            className="min-h-[48px] rounded-xl border border-amber-400/45 bg-amber-500/15 px-4 py-2.5 text-sm font-bold text-amber-200 transition-colors hover:bg-amber-500/25"
          >
            🖼️ Export PNG Card
          </button>

          <button
            type="button"
            onClick={handleCopySheet}
            className="min-h-[44px] rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:border-white/30"
          >
            📋 Copy Sheet
          </button>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="min-h-[44px] rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:border-white/30"
          >
            🔗 Share Link
          </button>

          <button
            type="button"
            onClick={handleSaveToRoster}
            className="min-h-[44px] rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-2 text-xs sm:text-sm font-semibold text-emerald-200 hover:bg-emerald-500/20"
          >
            ⭐ Save
          </button>

          {lockedCount > 0 && (
            <button
              type="button"
              onClick={handleUnlockAll}
              className="min-h-[44px] rounded-xl border border-white/10 bg-transparent px-3 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Unlock All ({lockedCount})
            </button>
          )}
        </div>

        {/* Fixed-height status bar to avoid CLS */}
        <div className="min-h-[22px] flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span role="status" aria-live="polite" className={statusMessage ? "text-[var(--neon-cyan)] font-medium" : ""}>
            {statusMessage || "Tip: Lock any favorite section below, or press R on desktop to reroll unlocked traits."}
          </span>
          <span className="hidden sm:inline font-mono">100% browser-local · 0 AI</span>
        </div>

        {/* Hero Dossier Header Card */}
        <div
          className="rounded-2xl border p-4 sm:p-6 transition-colors"
          style={{
            borderColor: `${hero.suitAccent}55`,
            background: `linear-gradient(135deg, ${hero.suitPrimary}30 0%, rgba(15,23,42,0.82) 55%, ${hero.suitSecondary}70 100%)`,
          }}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="flex items-center gap-4 sm:block">
              <HeroCrestPreview hero={hero} />
              <div className="sm:hidden">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold"
                  style={{ backgroundColor: `${alignmentMeta.badgeColor}24`, color: alignmentMeta.badgeColor }}
                >
                  {alignmentMeta.emoji} {alignmentMeta.label}
                </span>
                <p className="mt-1 text-xs font-mono text-[var(--text-muted)]">
                  {tierMeta.label} · OVR {ovr}
                </p>
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-2.5 w-full">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="hidden sm:flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold"
                    style={{ backgroundColor: `${alignmentMeta.badgeColor}24`, color: alignmentMeta.badgeColor }}
                  >
                    {alignmentMeta.emoji} {alignmentMeta.label}
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">
                    {tierMeta.label}
                  </span>
                  <span className="rounded-full border border-white/15 bg-black/30 px-3 py-1 text-xs font-mono font-bold text-[var(--text-primary)]">
                    OVR {ovr}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditingIdentity((v) => !v)}
                    className="min-h-[36px] rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    {editingIdentity ? "Done Editing" : "✏️ Edit Name"}
                  </button>
                  <LockRerollButtons
                    field="identity"
                    locked={locks.identity}
                    onToggleLock={handleToggleLock}
                    onReroll={handleRerollField}
                    label="Identity"
                  />
                </div>
              </div>

              {editingIdentity ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                  <label className="block">
                    <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Codename</span>
                    <input
                      type="text"
                      maxLength={60}
                      value={hero.codename}
                      onChange={(e) => setHero((c) => ({ ...c, codename: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-white/20 bg-slate-950/75 px-3 py-1.5 text-sm font-bold text-white focus:border-[var(--neon-cyan)] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Secret Identity</span>
                    <input
                      type="text"
                      maxLength={60}
                      value={hero.civilianName}
                      onChange={(e) => setHero((c) => ({ ...c, civilianName: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-white/20 bg-slate-950/75 px-3 py-1.5 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Day Job</span>
                    <input
                      type="text"
                      maxLength={80}
                      value={hero.dayJob}
                      onChange={(e) => setHero((c) => ({ ...c, dayJob: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-white/20 bg-slate-950/75 px-3 py-1.5 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
                    />
                  </label>
                </div>
              ) : (
                <div>
                  <h2
                    className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] break-words"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {hero.codename}
                  </h2>
                  <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                    <strong className="text-[var(--text-primary)]">{hero.civilianName}</strong> · {hero.dayJob}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Faction: <span className="text-[var(--text-secondary)] font-medium">{hero.faction}</span>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Builder Trait Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 1. Primary Power & Tier */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--neon-cyan)]">Primary Power &amp; Scale</p>
                <h3 className="text-lg font-extrabold text-[var(--text-primary)]">{hero.powerName}</h3>
              </div>
              <LockRerollButtons
                field="power"
                locked={locks.power}
                onToggleLock={handleToggleLock}
                onReroll={handleRerollField}
                label="Power"
              />
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{hero.powerDescription}</p>
            <p className="text-xs text-[var(--text-muted)]">
              Signature Move:{" "}
              <span className="font-bold text-amber-300">{hero.signatureMove}</span>
            </p>

            {/* Power Domain & Tier Pills */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {POWER_DOMAINS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => handlePowerDomainPick(d.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold border transition-colors ${
                    hero.powerDomain === d.id
                      ? "border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)]"
                      : "border-white/10 bg-white/[0.03] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {d.emoji} {d.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] mr-1">Power Scale:</span>
              {POWER_TIERS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handlePowerTierPick(t.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold border transition-colors ${
                    hero.powerTier === t.id
                      ? "border-indigo-400/70 bg-indigo-500/20 text-indigo-100"
                      : "border-white/10 bg-white/[0.03] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* 6-Axis Power Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-white/10">
              {STAT_ROWS.map((row) => {
                const value = hero.stats[row.key];
                return (
                  <div key={row.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--text-secondary)] font-medium">{row.label}</span>
                      <span className="font-mono font-bold text-[var(--text-primary)]">{value}</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${value}%`, backgroundColor: row.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Fatal Weakness */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-widest text-rose-400">Fatal Weakness</p>
              <LockRerollButtons
                field="weakness"
                locked={locks.weakness}
                onToggleLock={handleToggleLock}
                onReroll={handleRerollField}
                label="Weakness"
              />
            </div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">{hero.weaknessTitle}</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{hero.weaknessDetail}</p>
          </div>

          {/* 3. Alignment & Faction */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">Alignment &amp; Faction</p>
              <LockRerollButtons
                field="alignment"
                locked={locks.alignment}
                onToggleLock={handleToggleLock}
                onReroll={handleRerollField}
                label="Alignment"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ALIGNMENTS.map((al) => (
                <button
                  key={al.id}
                  type="button"
                  onClick={() => handleAlignmentPick(al.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold border transition-colors ${
                    hero.alignment === al.id
                      ? "border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)]"
                      : "border-white/10 bg-white/[0.03] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {al.emoji} {al.label}
                </button>
              ))}
            </div>
            <p className="text-sm text-[var(--text-primary)] font-semibold">{hero.faction}</p>
            <p className="text-xs text-[var(--text-muted)]">{alignmentMeta.moralCode}</p>
          </div>

          {/* 4. Origin Story */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-widest text-purple-300">Origin Story</p>
              <LockRerollButtons
                field="origin"
                locked={locks.origin}
                onToggleLock={handleToggleLock}
                onReroll={handleRerollField}
                label="Origin"
              />
            </div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">{hero.originLabel}</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{hero.originSummary}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {ORIGIN_CATEGORIES.map((oc) => (
                <button
                  key={oc.id}
                  type="button"
                  onClick={() => handleOriginCategoryPick(oc.id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold border transition-colors ${
                    hero.originCategory === oc.id
                      ? "border-purple-400/60 bg-purple-500/20 text-purple-100"
                      : "border-white/10 bg-white/[0.03] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {oc.emoji} {oc.label}
                </button>
              ))}
            </div>
          </div>

          {/* 5. Arch-Nemesis & Catchphrase */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">Arch-Nemesis &amp; Hook</p>
              <LockRerollButtons
                field="nemesis"
                locked={locks.nemesis}
                onToggleLock={handleToggleLock}
                onReroll={handleRerollField}
                label="Nemesis"
              />
            </div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">{hero.nemesisName}</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{hero.storyHook}</p>
            <p className="text-xs italic text-[var(--text-primary)] border-l-2 border-emerald-400/60 pl-2.5">
              “{hero.catchphrase}”
            </p>
          </div>

          {/* 6. Suit Color Palette, Emblem & Gear */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--neon-cyan)]">Suit Palette, Emblem &amp; Gear</p>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{hero.suitPaletteName}</h3>
              </div>
              <LockRerollButtons
                field="suit"
                locked={locks.suit}
                onToggleLock={handleToggleLock}
                onReroll={handleRerollField}
                label="Suit"
              />
            </div>

            <p className="text-sm text-[var(--text-secondary)]">{hero.suitStyle}</p>

            {/* Custom Color Pickers */}
            <div className="flex flex-wrap items-center gap-3">
              {[
                { key: "suitPrimary" as const, label: "Primary" },
                { key: "suitSecondary" as const, label: "Secondary" },
                { key: "suitAccent" as const, label: "Accent" },
                { key: "suitGlow" as const, label: "Glow" },
              ].map((c) => (
                <label
                  key={c.key}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/25 px-2.5 py-1.5 text-xs text-[var(--text-secondary)] cursor-pointer"
                >
                  <input
                    type="color"
                    value={hero[c.key]}
                    onChange={(e) =>
                      setHero((cur) => ({
                        ...cur,
                        suitPaletteId: "custom",
                        suitPaletteName: "Custom Suit Palette",
                        [c.key]: e.target.value,
                      }))
                    }
                    className="h-5 w-5 rounded border-0 bg-transparent cursor-pointer"
                    aria-label={`${c.label} suit color`}
                  />
                  <span>{c.label}</span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)] uppercase">{hero[c.key]}</span>
                </label>
              ))}
            </div>

            {/* Curated Suit Palettes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SUIT_PALETTES.slice(0, 8).map((pal) => {
                const selected = hero.suitPaletteId === pal.id;
                return (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() =>
                      setHero((cur) => ({
                        ...cur,
                        suitPaletteId: pal.id,
                        suitPaletteName: pal.name,
                        suitPrimary: pal.primary,
                        suitSecondary: pal.secondary,
                        suitAccent: pal.accent,
                        suitGlow: pal.glow,
                      }))
                    }
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.1)] text-[var(--text-primary)]"
                        : "border-white/10 bg-white/[0.02] text-[var(--text-muted)] hover:border-white/25 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span className="flex shrink-0 -space-x-1">
                      <span className="h-4 w-4 rounded-full border border-white/30" style={{ backgroundColor: pal.primary }} />
                      <span className="h-4 w-4 rounded-full border border-white/30" style={{ backgroundColor: pal.accent }} />
                    </span>
                    <span className="truncate font-medium">{pal.name.split("&")[0].trim()}</span>
                  </button>
                );
              })}
            </div>

            {/* Chest Emblem Picker */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] mr-1">Chest Emblem:</span>
              {EMBLEMS.map((em) => (
                <button
                  key={em.id}
                  type="button"
                  onClick={() => setHero((cur) => ({ ...cur, emblem: em.id }))}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold border transition-colors ${
                    hero.emblem === em.id
                      ? "border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)]"
                      : "border-white/10 bg-white/[0.03] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {em.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* PNG Trading Card Theme Picker & Export Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/25 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">PNG Card Style:</span>
            {CARD_THEME_LIST.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCardTheme(t.id)}
                aria-pressed={cardTheme === t.id}
                className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-semibold border transition-colors ${
                  cardTheme === t.id
                    ? "border-amber-400/70 bg-amber-500/20 text-amber-100"
                    : "border-white/10 bg-white/5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleExportPng}
            className="min-h-[40px] rounded-lg bg-amber-400 px-4 py-2 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-amber-300 transition-colors"
          >
            Download 1080×1350 PNG Card
          </button>
        </div>

        {/* Local Saved Roster */}
        {roster.length > 0 && (
          <div className="pt-2 border-t border-white/10 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                Saved Superhero Roster ({roster.length}/{MAX_SAVED_HEROES})
              </h3>
              <button
                type="button"
                onClick={() => persistRoster([])}
                className="text-xs text-[var(--text-muted)] hover:text-rose-300"
              >
                Clear roster
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {roster.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setHero(entry.hero);
                      setCardTheme(entry.theme);
                      notifyStatus(`Loaded ${entry.hero.codename}`);
                    }}
                    className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                  >
                    <span className="flex shrink-0 -space-x-1">
                      <span
                        className="h-5 w-5 rounded-full border border-white/30"
                        style={{ backgroundColor: entry.hero.suitPrimary }}
                      />
                      <span
                        className="h-5 w-5 rounded-full border border-white/30"
                        style={{ backgroundColor: entry.hero.suitAccent }}
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-bold text-[var(--text-primary)]">
                        {entry.hero.codename}
                      </span>
                      <span className="block truncate text-[11px] text-[var(--text-muted)]">
                        {entry.hero.powerName} · OVR {overallPowerRating(entry.hero.stats)}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSaved(entry.id)}
                    aria-label={`Remove ${entry.hero.codename} from saved roster`}
                    className="rounded-md px-2 py-1 text-xs text-[var(--text-muted)] hover:text-rose-300"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
