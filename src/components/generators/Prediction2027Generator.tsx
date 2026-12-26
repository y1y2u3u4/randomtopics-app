"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ALL_PREDICTIONS,
  CARD_THEMES,
  CARD_THEME_LIST,
  CATEGORY_FILTERS,
  CATEGORY_META,
  createSeededRng,
  daysUntilEndOf2027,
  decodePredictionCapsule,
  drawPredictions,
  encodePredictionCapsule,
  formatPredictionsCopyText,
  pickReplacementPrediction,
  type PredictionCardThemeId,
  type PredictionCategoryFilter,
  type PredictionCategoryId,
  type PredictionCount,
  type PredictionItem,
} from "@/data/predictions2027";
import { NEXT_GENERATOR_RESULT_EVENT } from "@/data/nextGenerator";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_2027_predictions_v1";
const COUNT_OPTIONS: { value: PredictionCount; label: string; sub: string }[] = [
  { value: 1, label: "Single Draw", sub: "1 fortune" },
  { value: 3, label: "Top 3", sub: "3 picks" },
  { value: 5, label: "My 5 List", sub: "5 picks" },
  { value: 10, label: "Full 10", sub: "10 picks" },
];

interface SavedCapsuleState {
  title: string;
  owner: string;
  category: PredictionCategoryFilter;
  count: PredictionCount;
  theme: PredictionCardThemeId;
  items: PredictionItem[];
  sealedAt: string | null;
}

const INITIAL_ITEMS: PredictionItem[] = drawPredictions(
  "mixed",
  5,
  [],
  createSeededRng(20270101),
);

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
        // Fit remaining words into final line with ellipsis if needed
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

function renderPredictionCardPng(opts: {
  title: string;
  owner: string;
  category: PredictionCategoryFilter;
  themeId: PredictionCardThemeId;
  items: PredictionItem[];
  sealedAt: string | null;
}): string {
  const theme = CARD_THEMES[opts.themeId] ?? CARD_THEMES["midnight-gold"];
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

  // Subtle decorative stars/dots
  ctx.fillStyle = theme.isDark ? "rgba(255,255,255,0.08)" : "rgba(180,83,42,0.08)";
  for (let i = 0; i < 42; i++) {
    const sx = (i * 173 + 47) % W;
    const sy = (i * 251 + 61) % H;
    const sr = i % 3 === 0 ? 3.5 : 2;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer frame
  const cardX = 52;
  const cardY = 56;
  const cardW = W - 104;
  const cardH = H - 112;

  ctx.fillStyle = theme.cardBg;
  roundRect(ctx, cardX, cardY, cardW, cardH, 34);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = theme.cardBorder;
  ctx.stroke();

  // Top pill badge
  const badgeText = opts.sealedAt
    ? "2027 TIME CAPSULE · SEALED"
    : `2027 PREDICTIONS · ${CATEGORY_META[opts.category].label.toUpperCase()}`;
  ctx.font = "700 22px system-ui, -apple-system, sans-serif";
  const badgeW = Math.min(cardW - 80, ctx.measureText(badgeText).width + 48);
  ctx.fillStyle = theme.badgeBg;
  roundRect(ctx, W / 2 - badgeW / 2, cardY + 38, badgeW, 46, 23);
  ctx.fill();
  ctx.fillStyle = theme.badgeText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, W / 2, cardY + 62);

  // Title
  const titleText = opts.title.trim() || "My 2027 Predictions";
  ctx.fillStyle = theme.titleText;
  ctx.font = "800 50px system-ui, -apple-system, sans-serif";
  const titleLines = wrapCanvasText(ctx, titleText, cardW - 96, 2);
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, cardY + 136 + idx * 56);
  });

  // Subtitle / owner / seal date
  const subY = cardY + 136 + (titleLines.length - 1) * 56 + 48;
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = theme.mutedText;
  const metaParts: string[] = [];
  if (opts.owner.trim()) metaParts.push(`by ${opts.owner.trim()}`);
  if (opts.sealedAt) metaParts.push(`Locked ${opts.sealedAt.slice(0, 10)} · Open Dec 31, 2027`);
  else metaParts.push(`${opts.items.length} ${opts.items.length === 1 ? "prediction" : "predictions"} for 2027`);
  ctx.fillText(metaParts.join(" · "), W / 2, subY);

  // Content area
  const listTop = subY + 42;
  const footerReserve = 104;
  const availH = cardY + cardH - footerReserve - listTop;
  const padX = 44;
  const rowW = cardW - padX * 2;
  const count = opts.items.length;

  if (count === 1) {
    // Dramatic single fortune layout
    const item = opts.items[0];
    const boxH = Math.min(620, availH - 20);
    const boxY = listTop + (availH - boxH) / 2;
    ctx.fillStyle = theme.rowBg;
    roundRect(ctx, cardX + padX, boxY, rowW, boxH, 28);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = theme.rowBorder;
    ctx.stroke();

    // Category tag inside card
    const catMeta = CATEGORY_META[item.category];
    ctx.font = "700 24px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = theme.accent;
    ctx.textAlign = "center";
    ctx.fillText(`${catMeta.emoji} ${catMeta.label.toUpperCase()}`, W / 2, boxY + 68);

    // Big prediction quote
    ctx.fillStyle = theme.bodyText;
    ctx.font = "700 42px Georgia, 'Times New Roman', serif";
    const lines = wrapCanvasText(ctx, `“${item.text}”`, rowW - 88, 6);
    const lineH = 58;
    const totalH = lines.length * lineH;
    const startY = boxY + boxH / 2 - totalH / 2 + 24;
    lines.forEach((line, li) => {
      ctx.fillText(line, W / 2, startY + li * lineH);
    });
  } else {
    // Multi-item list layout (3, 5, or 10 items)
    const gap = count >= 10 ? 12 : count >= 5 ? 18 : 24;
    const rowH = Math.floor((availH - gap * (count - 1)) / count);
    const fontSize = count >= 10 ? 22 : count >= 5 ? 27 : 31;
    const lineH = Math.round(fontSize * 1.28);
    const maxLines = count >= 10 ? 2 : count >= 5 ? 3 : 4;

    opts.items.forEach((item, idx) => {
      const rx = cardX + padX;
      const ry = listTop + idx * (rowH + gap);

      ctx.fillStyle = theme.rowBg;
      roundRect(ctx, rx, ry, rowW, rowH, count >= 10 ? 14 : 20);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = theme.rowBorder;
      ctx.stroke();

      // Number circle
      const circleR = count >= 10 ? 20 : 24;
      const cx = rx + 22 + circleR;
      const cy = ry + rowH / 2;
      ctx.fillStyle = theme.badgeBg;
      ctx.beginPath();
      ctx.arc(cx, cy, circleR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = theme.badgeText;
      ctx.font = `800 ${count >= 10 ? 20 : 22}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(idx + 1), cx, cy + 1);

      // Prediction text
      const textX = cx + circleR + 22;
      const textMaxW = rowW - (textX - rx) - 26;
      ctx.fillStyle = theme.bodyText;
      ctx.font = `600 ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";

      const lines = wrapCanvasText(ctx, item.text, textMaxW, maxLines);
      const totalH = lines.length * lineH;
      const startY = ry + rowH / 2 - totalH / 2 + lineH / 2;
      lines.forEach((line, li) => {
        ctx.fillText(line, textX, startY + li * lineH);
      });
    });
  }

  // Divider line above watermark
  ctx.strokeStyle = theme.rowBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + padX, cardY + cardH - 86);
  ctx.lineTo(cardX + cardW - padX, cardY + cardH - 86);
  ctx.stroke();

  // Prominent back-to-site watermark
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 22px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = theme.accent;
  ctx.fillText("randomtopics.app/2027-prediction-generator", W / 2, cardY + cardH - 54);
  ctx.font = "500 18px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = theme.mutedText;
  ctx.fillText("Make & seal your free 2027 Prediction Card", W / 2, cardY + cardH - 26);

  return canvas.toDataURL("image/png");
}

function getEffectiveCategory(filter: PredictionCategoryFilter): PredictionCategoryId {
  return filter === "mixed" ? "personal" : filter;
}

export default function Prediction2027Generator() {
  const [title, setTitle] = useState("My 2027 Predictions");
  const [owner, setOwner] = useState("");
  const [category, setCategory] = useState<PredictionCategoryFilter>("mixed");
  const [count, setCount] = useState<PredictionCount>(5);
  const [themeId, setThemeId] = useState<PredictionCardThemeId>("midnight-gold");
  const [items, setItems] = useState<PredictionItem[]>(INITIAL_ITEMS);
  const [sealedAt, setSealedAt] = useState<string | null>(null);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [customDraft, setCustomDraft] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [sharedView, setSharedView] = useState<{
    title: string;
    owner?: string;
    category: PredictionCategoryFilter;
    theme: PredictionCardThemeId;
    sealedAt: string | null;
    items: PredictionItem[];
  } | null>(null);
  const [daysLeft, setDaysLeft] = useState<number | null>(null);
  const hydratedRef = useRef(false);

  const flashStatus = useCallback((msg: string) => {
    setStatusMessage(msg);
  }, []);

  useEffect(() => {
    if (!statusMessage) return;
    const t = setTimeout(() => setStatusMessage(null), 2800);
    return () => clearTimeout(t);
  }, [statusMessage]);

  // Hydrate countdown, shared hash link, or saved localStorage capsule
  useEffect(() => {
    let active = true;
    const computedDays = daysUntilEndOf2027(new Date());
    const hash = window.location.hash;
    const match = hash.match(/capsule=([A-Za-z0-9_-]+)/);
    const decoded = match ? decodePredictionCapsule(match[1]) : null;

    let saved: Partial<SavedCapsuleState> | null = null;
    if (!decoded) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) saved = JSON.parse(raw) as Partial<SavedCapsuleState>;
      } catch {
        // Ignore storage errors in private browsing
      }
    }

    queueMicrotask(() => {
      if (!active) return;
      setDaysLeft(computedDays);
      if (decoded) {
        setSharedView({
          title: decoded.t,
          owner: decoded.o,
          category: decoded.c,
          theme: decoded.th,
          sealedAt: decoded.s ?? null,
          items: decoded.p.map((entry, idx) => ({
            id: `shared-${idx}`,
            category: entry.cat,
            text: entry.text,
          })),
        });
      } else if (saved && Array.isArray(saved.items) && saved.items.length > 0) {
        if (typeof saved.title === "string") setTitle(saved.title);
        if (typeof saved.owner === "string") setOwner(saved.owner);
        if (saved.category && saved.category in CATEGORY_META) setCategory(saved.category);
        if (saved.count === 1 || saved.count === 3 || saved.count === 5 || saved.count === 10) {
          setCount(saved.count);
        }
        if (saved.theme && saved.theme in CARD_THEMES) setThemeId(saved.theme);
        setItems(saved.items.slice(0, 10));
        setSealedAt(typeof saved.sealedAt === "string" ? saved.sealedAt : null);
      }
      hydratedRef.current = true;
    });

    return () => {
      active = false;
    };
  }, []);

  // Auto-save changes to localStorage
  useEffect(() => {
    if (!hydratedRef.current || sharedView) return;
    try {
      const payload: SavedCapsuleState = {
        title,
        owner,
        category,
        count,
        theme: themeId,
        items,
        sealedAt,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [title, owner, category, count, themeId, items, sealedAt, sharedView]);

  const notifyResult = useCallback((actionCount: number, cat: PredictionCategoryFilter) => {
    track("generate_success", {
      tool_type: "2027_prediction_generator",
      generator_category: cat,
      generations: actionCount,
    });
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(NEXT_GENERATOR_RESULT_EVENT));
    }
  }, []);

  const handleRoll = useCallback(
    (nextCategory: PredictionCategoryFilter = category, nextCount: PredictionCount = count) => {
      if (sealedAt) return;
      setEditingIdx(null);
      setPreviewUrl(null);

      setItems((prev) => {
        const kept = prev.filter((item) => item.pinned).slice(0, nextCount);
        const need = nextCount - kept.length;
        if (need <= 0) return kept;
        const exclude = [...prev.map((x) => x.text), ...kept.map((x) => x.text)];
        const fresh = drawPredictions(nextCategory, need as PredictionCount, exclude);
        // Handle exact slice if drawPredictions returns more or fewer
        const extra =
          fresh.length >= need
            ? fresh.slice(0, need)
            : drawPredictions(nextCategory, 10, kept.map((x) => x.text)).slice(0, need);
        return [...kept, ...extra];
      });
      notifyResult(nextCount, nextCategory);
    },
    [category, count, sealedAt, notifyResult],
  );

  const handleCategoryChange = (nextCat: PredictionCategoryFilter) => {
    setCategory(nextCat);
    if (!sealedAt) {
      handleRoll(nextCat, count);
    }
  };

  const handleCountChange = (nextCount: PredictionCount) => {
    setCount(nextCount);
    if (sealedAt) return;
    setEditingIdx(null);
    setPreviewUrl(null);
    setItems((prev) => {
      if (prev.length === nextCount) return prev;
      if (prev.length > nextCount) {
        const pinned = prev.filter((x) => x.pinned);
        const unpinned = prev.filter((x) => !x.pinned);
        return [...pinned, ...unpinned].slice(0, nextCount);
      }
      const need = nextCount - prev.length;
      const fresh = drawPredictions(category, 10, prev.map((x) => x.text)).slice(0, need);
      return [...prev, ...fresh];
    });
    notifyResult(nextCount, category);
  };

  const handleRerollOne = (idx: number) => {
    if (sealedAt) return;
    setEditingIdx(null);
    setPreviewUrl(null);
    setItems((prev) => {
      const replacement = pickReplacementPrediction(
        prev.map((x) => x.text),
        category,
      );
      return prev.map((item, i) => (i === idx ? { ...replacement, pinned: false } : item));
    });
    notifyResult(1, category);
  };

  const handleTogglePin = (idx: number) => {
    if (sealedAt) return;
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, pinned: !item.pinned } : item)),
    );
  };

  const handleStartEdit = (idx: number) => {
    if (sealedAt) return;
    setEditingIdx(idx);
    setEditDraft(items[idx]?.text ?? "");
  };

  const handleSaveEdit = (idx: number) => {
    const cleaned = editDraft.trim().slice(0, 200);
    if (!cleaned) return;
    setItems((prev) =>
      prev.map((item, i) =>
        i === idx ? { ...item, text: cleaned, isCustom: true, pinned: true } : item,
      ),
    );
    setEditingIdx(null);
    setPreviewUrl(null);
    flashStatus("Prediction updated & pinned");
  };

  const handleAddCustom = () => {
    if (sealedAt) return;
    const cleaned = customDraft.trim().slice(0, 200);
    if (!cleaned) return;
    const newItem: PredictionItem = {
      id: `custom-${Date.now()}`,
      category: getEffectiveCategory(category),
      text: cleaned,
      isCustom: true,
      pinned: true,
    };
    setItems((prev) => {
      if (prev.length < 10) {
        const next = [newItem, ...prev];
        if (next.length > count) {
          const nextBucket: PredictionCount = next.length <= 3 ? 3 : next.length <= 5 ? 5 : 10;
          setCount(nextBucket);
        }
        return next.slice(0, 10);
      }
      return [newItem, ...prev.slice(0, 9)];
    });
    setCustomDraft("");
    setPreviewUrl(null);
    flashStatus("Added your custom 2027 prediction");
  };

  const handleAddSingleToList = () => {
    if (sealedAt) return;
    const current = items[0];
    if (!current) return;
    const pinnedFirst: PredictionItem = { ...current, pinned: true };
    const extra = drawPredictions(category, 5, [current.text]).slice(0, 4);
    setCount(5);
    setItems([pinnedFirst, ...extra]);
    setPreviewUrl(null);
    flashStatus("Pinned to your 5-item 2027 list");
  };

  const handleToggleSeal = () => {
    if (sealedAt) {
      setSealedAt(null);
      setPreviewUrl(null);
      flashStatus("Time capsule unsealed — you can edit again");
      return;
    }
    setEditingIdx(null);
    const nowIso = new Date().toISOString();
    setSealedAt(nowIso);
    setPreviewUrl(null);
    track("share_result", {
      tool_type: "2027_prediction_generator",
      share_method: "seal_time_capsule",
    });
    flashStatus("2027 Time Capsule sealed & saved in this browser");
  };

  const handleCopyText = async () => {
    const activeItems = sharedView ? sharedView.items : items;
    const activeTitle = sharedView ? sharedView.title : title;
    const activeOwner = sharedView ? (sharedView.owner ?? "") : owner;
    const activeSeal = sharedView ? sharedView.sealedAt : sealedAt;
    const text = formatPredictionsCopyText({
      title: activeTitle,
      owner: activeOwner,
      items: activeItems.map((x) => x.text),
      sealedAt: activeSeal,
    });
    try {
      await navigator.clipboard.writeText(text);
      track("copy_result", {
        tool_type: "2027_prediction_generator",
        share_method: "copy_text",
      });
      flashStatus("Copied 2027 predictions to clipboard");
    } catch {
      flashStatus("Copy failed — select and copy manually");
    }
  };

  const handleCopyShareLink = async () => {
    const activeItems = sharedView ? sharedView.items : items;
    const activeTitle = sharedView ? sharedView.title : title;
    const activeOwner = sharedView ? (sharedView.owner ?? "") : owner;
    const activeCat = sharedView ? sharedView.category : category;
    const activeTheme = sharedView ? sharedView.theme : themeId;
    const activeSeal = sharedView ? sharedView.sealedAt : sealedAt;
    const code = encodePredictionCapsule({
      title: activeTitle,
      owner: activeOwner,
      category: activeCat,
      theme: activeTheme,
      sealedAt: activeSeal,
      items: activeItems,
    });
    const url = `${window.location.origin}/2027-prediction-generator#capsule=${code}`;
    try {
      await navigator.clipboard.writeText(url);
      track("share_result", {
        tool_type: "2027_prediction_generator",
        share_method: "copy_link",
      });
      flashStatus("Share link copied! Send it to friends or group chat");
    } catch {
      flashStatus("Could not access clipboard");
    }
  };

  const handleDownloadPng = () => {
    const activeItems = sharedView ? sharedView.items : items;
    const activeTitle = sharedView ? sharedView.title : title;
    const activeOwner = sharedView ? (sharedView.owner ?? "") : owner;
    const activeCat = sharedView ? sharedView.category : category;
    const activeTheme = sharedView ? sharedView.theme : themeId;
    const activeSeal = sharedView ? sharedView.sealedAt : sealedAt;
    const dataUrl = renderPredictionCardPng({
      title: activeTitle,
      owner: activeOwner,
      category: activeCat,
      themeId: activeTheme,
      items: activeItems,
      sealedAt: activeSeal,
    });
    if (!dataUrl) return;
    setPreviewUrl(dataUrl);
    const link = document.createElement("a");
    link.href = dataUrl;
    const slug = (activeTitle || "my-2027-predictions")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "my-2027-predictions";
    link.download = `${slug}.png`;
    link.click();
    track("share_result", {
      tool_type: "2027_prediction_generator",
      share_method: "download_png",
    });
    flashStatus("Downloaded 1080×1350 PNG prediction card");
  };

  const handleMakeOwnFromShared = () => {
    setSharedView(null);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", "/2027-prediction-generator");
    }
    flashStatus("Started your own 2027 prediction card");
  };

  const activeItems = sharedView ? sharedView.items : items;
  const activeTitle = sharedView ? sharedView.title : title;
  const activeOwner = sharedView ? (sharedView.owner ?? "") : owner;
  const activeSeal = sharedView ? sharedView.sealedAt : sealedAt;
  const isLocked = Boolean(sharedView || sealedAt);
  const pinnedCount = useMemo(() => items.filter((x) => x.pinned).length, [items]);

  return (
    <section
      aria-label="2027 Prediction Generator interactive tool"
      className="max-w-3xl mx-auto px-4 sm:px-6 pb-8"
    >
      {/* Shared friend capsule banner */}
      {sharedView && (
        <div className="mb-4 rounded-2xl border border-[#00E5FF]/50 bg-[#0D1A2B] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#F8FAFC]">
              🔮 Viewing {sharedView.owner ? `${sharedView.owner}'s` : "a friend's"} 2027 Prediction Capsule
            </p>
            <p className="text-xs sm:text-sm text-[#CBD5E1] mt-0.5">
              Read-only snapshot. Roll your own 2027 predictions, edit them, and send your card back.
            </p>
          </div>
          <button
            type="button"
            onClick={handleMakeOwnFromShared}
            className="shrink-0 min-h-10 rounded-xl bg-[#00E5FF] px-4 py-2 text-sm font-bold text-[#08080F] hover:bg-[#5CF0FF] transition-colors cursor-pointer"
          >
            Make My Own 2027 Card →
          </button>
        </div>
      )}

      {/* Main interactive stage */}
      <div className="rounded-3xl border border-white/15 bg-[#0E1022] p-4 sm:p-6 shadow-2xl">
        {/* Controls (hidden in read-only shared view) */}
        {!sharedView && (
          <div className="space-y-4 pb-5 border-b border-white/10">
            {/* Mode / Count selector */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#CBD5E1] mb-2">
                1. Pick format (Single fortune or 2027 List)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="group" aria-label="Prediction count">
                {COUNT_OPTIONS.map((opt) => {
                  const active = count === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={Boolean(sealedAt)}
                      onClick={() => handleCountChange(opt.value)}
                      aria-pressed={active}
                      className={`min-h-11 rounded-xl px-3 py-2 text-left border transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                        active
                          ? "border-[#00E5FF] bg-[#00E5FF]/15 text-[#F8FAFC]"
                          : "border-white/12 bg-[#161933] text-[#CBD5E1] hover:border-white/30 hover:text-[#F8FAFC]"
                      }`}
                    >
                      <span className="block text-sm font-bold leading-tight">{opt.label}</span>
                      <span className="block text-xs text-[#CBD5E1] mt-0.5">{opt.sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category filter pills */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#CBD5E1] mb-2">
                2. Choose category ({ALL_PREDICTIONS.length} hand-crafted 2027 predictions)
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Prediction category">
                {CATEGORY_FILTERS.map((catId) => {
                  const meta = CATEGORY_META[catId];
                  const active = category === catId;
                  return (
                    <button
                      key={catId}
                      type="button"
                      disabled={Boolean(sealedAt)}
                      onClick={() => handleCategoryChange(catId)}
                      aria-pressed={active}
                      className={`min-h-10 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold border transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                        active
                          ? "border-[#F5C451] bg-[#F5C451] text-[#0B1026]"
                          : "border-white/15 bg-[#161933] text-[#E2E8F0] hover:border-[#00E5FF]/60 hover:text-white"
                      }`}
                    >
                      <span aria-hidden="true">{meta.emoji}</span>
                      <span>{meta.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary generate + seal row */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={Boolean(sealedAt)}
                onClick={() => handleRoll(category, count)}
                className="flex-1 sm:flex-none min-h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-[#F5C451] hover:bg-[#FAD675] px-5 py-2.5 text-sm sm:text-base font-extrabold text-[#0B1026] shadow-lg transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <span aria-hidden="true">🔮</span>
                <span>
                  {count === 1
                    ? "Draw New 2027 Prediction"
                    : pinnedCount > 0
                      ? `Reroll Unlocked (${count - pinnedCount})`
                      : `Generate ${count} Predictions`}
                </span>
              </button>

              <button
                type="button"
                onClick={handleToggleSeal}
                className={`min-h-12 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold border transition-all cursor-pointer ${
                  sealedAt
                    ? "border-[#F5C451] bg-[#F5C451] text-[#0B1026] hover:bg-[#FAD675]"
                    : "border-[#00E5FF]/60 bg-[#0B2233] text-[#E0FAFF] hover:bg-[#103048]"
                }`}
              >
                <span aria-hidden="true">{sealedAt ? "🔓" : "🔒"}</span>
                <span>{sealedAt ? "Unseal to Edit" : "Lock Time Capsule"}</span>
              </button>
            </div>
          </div>
        )}

        {/* Capsule Header & Metadata */}
        <div className="pt-5 pb-4">
          {activeSeal && (
            <div className="mb-4 rounded-xl border border-[#F5C451]/60 bg-[#261E0D] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#FDE68A]">
                <span aria-hidden="true">🔒</span>
                <span>
                  Time Capsule Sealed on {activeSeal.slice(0, 10)} · Reopen Dec 31, 2027
                </span>
              </div>
              {daysLeft !== null && (
                <span className="rounded-full bg-[#F5C451] px-2.5 py-0.5 text-xs font-extrabold text-[#0B1026]">
                  {daysLeft} days to Dec 31, 2027
                </span>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="pred-card-title"
                className="block text-xs font-semibold text-[#CBD5E1] mb-1"
              >
                Card Title
              </label>
              <input
                id="pred-card-title"
                type="text"
                maxLength={64}
                disabled={isLocked}
                value={activeTitle}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="My 2027 Predictions"
                className="w-full min-h-10 rounded-xl border border-white/15 bg-[#161933] px-3 py-2 text-sm font-semibold text-[#F8FAFC] placeholder:text-[#94A3B8] focus:border-[#00E5FF] focus:outline-none disabled:opacity-75"
              />
            </div>
            <div>
              <label
                htmlFor="pred-card-owner"
                className="block text-xs font-semibold text-[#CBD5E1] mb-1"
              >
                Your Name or Group (optional)
              </label>
              <input
                id="pred-card-owner"
                type="text"
                maxLength={40}
                disabled={isLocked}
                value={activeOwner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="e.g. Alex or NYE Crew"
                className="w-full min-h-10 rounded-xl border border-white/15 bg-[#161933] px-3 py-2 text-sm font-semibold text-[#F8FAFC] placeholder:text-[#94A3B8] focus:border-[#00E5FF] focus:outline-none disabled:opacity-75"
              />
            </div>
          </div>
        </div>

        {/* Single Draw OR Multi-Item List Display */}
        {activeItems.length === 1 ? (
          <div className="rounded-2xl border border-[#F5C451]/45 bg-gradient-to-b from-[#161B3A] to-[#11142B] p-5 sm:p-7 text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F5C451]/15 border border-[#F5C451]/40 px-3 py-1 text-xs font-bold text-[#FDE68A] mb-4">
              <span aria-hidden="true">{CATEGORY_META[activeItems[0].category].emoji}</span>
              <span>{CATEGORY_META[activeItems[0].category].label}</span>
              {activeItems[0].pinned && <span>· Pinned</span>}
            </div>

            {editingIdx === 0 ? (
              <div className="space-y-2.5 text-left">
                <textarea
                  rows={3}
                  maxLength={200}
                  value={editDraft}
                  onChange={(e) => setEditDraft(e.target.value)}
                  aria-label="Edit prediction text"
                  className="w-full rounded-xl border border-[#00E5FF] bg-[#0B0D1C] p-3 text-base text-[#F8FAFC] focus:outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingIdx(null)}
                    className="min-h-9 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold text-[#E2E8F0] hover:bg-white/10 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveEdit(0)}
                    className="min-h-9 rounded-lg bg-[#00E5FF] px-3.5 py-1.5 text-xs font-bold text-[#08080F] hover:bg-[#5CF0FF] cursor-pointer"
                  >
                    Save Rewrite
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xl sm:text-2xl font-bold leading-relaxed text-[#F8FAFC] break-words">
                “{activeItems[0].text}”
              </p>
            )}

            {!isLocked && editingIdx !== 0 && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStartEdit(0)}
                  className="min-h-9 rounded-lg border border-white/20 bg-[#1B2042] px-3 py-1.5 text-xs font-semibold text-[#F1F5F9] hover:border-[#00E5FF] cursor-pointer"
                >
                  ✏️ Edit / Rewrite
                </button>
                <button
                  type="button"
                  onClick={handleAddSingleToList}
                  className="min-h-9 rounded-lg border border-[#00E5FF]/50 bg-[#0B2233] px-3 py-1.5 text-xs font-semibold text-[#E0FAFF] hover:bg-[#103048] cursor-pointer"
                >
                  ➕ Keep &amp; Build 5-Item List
                </button>
              </div>
            )}
          </div>
        ) : (
          <ol className="space-y-2.5" aria-label="Your 2027 predictions list">
            {activeItems.map((item, idx) => {
              const catMeta = CATEGORY_META[item.category];
              const isEditing = editingIdx === idx;
              return (
                <li
                  key={`${item.id}-${idx}`}
                  className={`rounded-2xl border p-3.5 sm:p-4 transition-colors ${
                    item.pinned
                      ? "border-[#F5C451]/55 bg-[#1B1D36]"
                      : "border-white/12 bg-[#14172E]"
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="shrink-0 mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#F5C451] text-xs font-extrabold text-[#0B1026]">
                      {idx + 1}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/8 px-2 py-0.5 text-[11px] font-semibold text-[#CBD5E1]">
                          <span aria-hidden="true">{catMeta.emoji}</span>
                          <span>{catMeta.shortLabel}</span>
                        </span>
                        {item.isCustom && (
                          <span className="rounded-full bg-[#00E5FF]/15 px-2 py-0.5 text-[11px] font-semibold text-[#7DF3FF]">
                            Edited
                          </span>
                        )}
                        {item.pinned && !sealedAt && (
                          <span className="rounded-full bg-[#F5C451]/20 px-2 py-0.5 text-[11px] font-semibold text-[#FDE68A]">
                            Pinned
                          </span>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="space-y-2 mt-1.5">
                          <textarea
                            rows={2}
                            maxLength={200}
                            value={editDraft}
                            onChange={(e) => setEditDraft(e.target.value)}
                            aria-label={`Edit prediction ${idx + 1}`}
                            className="w-full rounded-xl border border-[#00E5FF] bg-[#0B0D1C] p-2.5 text-sm text-[#F8FAFC] focus:outline-none"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingIdx(null)}
                              className="min-h-8 rounded-lg border border-white/20 px-2.5 py-1 text-xs font-semibold text-[#E2E8F0] hover:bg-white/10 cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(idx)}
                              className="min-h-8 rounded-lg bg-[#00E5FF] px-3 py-1 text-xs font-bold text-[#08080F] hover:bg-[#5CF0FF] cursor-pointer"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm sm:text-[15px] font-medium leading-relaxed text-[#F8FAFC] break-words">
                          {item.text}
                        </p>
                      )}
                    </div>

                    {!isLocked && !isEditing && (
                      <div className="shrink-0 flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleTogglePin(idx)}
                          title={item.pinned ? "Unpin prediction" : "Pin so reroll keeps it"}
                          aria-label={item.pinned ? `Unpin prediction ${idx + 1}` : `Pin prediction ${idx + 1}`}
                          className={`h-8 w-8 rounded-lg border text-xs flex items-center justify-center transition-colors cursor-pointer ${
                            item.pinned
                              ? "border-[#F5C451] bg-[#F5C451]/20 text-[#FDE68A]"
                              : "border-white/15 bg-[#1D2140] text-[#E2E8F0] hover:border-[#F5C451]"
                          }`}
                        >
                          📌
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartEdit(idx)}
                          title="Edit or rewrite this prediction"
                          aria-label={`Edit prediction ${idx + 1}`}
                          className="h-8 w-8 rounded-lg border border-white/15 bg-[#1D2140] text-xs text-[#E2E8F0] hover:border-[#00E5FF] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          ✏️
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRerollOne(idx)}
                          title="Swap just this prediction"
                          aria-label={`Reroll prediction ${idx + 1}`}
                          className="h-8 w-8 rounded-lg border border-white/15 bg-[#1D2140] text-xs font-bold text-[#E2E8F0] hover:border-[#00E5FF] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          ↻
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {/* Quick add custom prediction */}
        {!isLocked && (
          <div className="mt-4 flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              maxLength={200}
              value={customDraft}
              onChange={(e) => setCustomDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCustom();
                }
              }}
              placeholder="Write your own wild 2027 prediction to add..."
              aria-label="Write your own 2027 prediction"
              className="flex-1 min-w-0 min-h-10 rounded-xl border border-white/15 bg-[#161933] px-3.5 py-2 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] focus:border-[#00E5FF] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddCustom}
              disabled={!customDraft.trim()}
              className="shrink-0 min-h-10 rounded-xl border border-[#00E5FF]/50 bg-[#0B2233] px-4 py-2 text-xs sm:text-sm font-bold text-[#E0FAFF] hover:bg-[#103048] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              + Add Custom
            </button>
          </div>
        )}

        {/* Export & Share Bar */}
        <div className="mt-5 pt-5 border-t border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#CBD5E1]">
              PNG Card Theme
            </span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="PNG card theme">
              {CARD_THEME_LIST.map((theme) => {
                const active = (sharedView ? sharedView.theme : themeId) === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    disabled={Boolean(sharedView)}
                    onClick={() => {
                      setThemeId(theme.id);
                      setPreviewUrl(null);
                    }}
                    aria-pressed={active}
                    className={`min-h-8 rounded-full px-3 py-1 text-xs font-bold border transition-all cursor-pointer disabled:opacity-70 ${
                      active
                        ? "border-[#00E5FF] bg-[#00E5FF] text-[#08080F]"
                        : "border-white/15 bg-[#161933] text-[#E2E8F0] hover:border-white/35"
                    }`}
                  >
                    {theme.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-[#00E5FF] px-4 py-2.5 text-sm font-extrabold text-[#08080F] hover:bg-[#5CF0FF] transition-colors cursor-pointer"
            >
              <span aria-hidden="true">🖼️</span>
              <span>Export PNG Card</span>
            </button>

            <button
              type="button"
              onClick={handleCopyText}
              className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-[#1B2042] px-4 py-2.5 text-sm font-bold text-[#F8FAFC] hover:border-[#00E5FF] transition-colors cursor-pointer"
            >
              <span aria-hidden="true">📋</span>
              <span>Copy Predictions</span>
            </button>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border border-[#F5C451]/50 bg-[#251E10] px-4 py-2.5 text-sm font-bold text-[#FDE68A] hover:bg-[#332915] transition-colors cursor-pointer"
            >
              <span aria-hidden="true">🔗</span>
              <span>Copy Share Link</span>
            </button>
          </div>

          {/* Live feedback toast */}
          <div className="min-h-5 text-center" aria-live="polite">
            {statusMessage && (
              <p className="text-xs sm:text-sm font-semibold text-[#7DF3FF]">{statusMessage}</p>
            )}
          </div>

          {/* Optional PNG preview after export */}
          {previewUrl && (
            <div className="rounded-2xl border border-white/15 bg-[#090B1A] p-3 text-center">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#CBD5E1]">
                  1080×1350 Share Card Preview (saved to Downloads)
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewUrl(null)}
                  className="text-xs font-bold text-[#00E5FF] hover:underline cursor-pointer"
                >
                  Hide preview
                </button>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element -- local Canvas data URL preview */}
              <img
                src={previewUrl}
                alt="2027 Prediction Card PNG preview"
                width={360}
                height={450}
                className="mx-auto w-full max-w-[320px] h-auto rounded-xl border border-white/10"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
