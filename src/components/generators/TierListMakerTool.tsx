"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { copyText } from "@/lib/clipboard";
import { launchToyConfetti } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { track } from "@/lib/track";
import {
  addImageCards,
  addTextCards,
  addTierRow,
  CARD_ACCENT_SWATCHES,
  cleanFileLabel,
  clearBoardItems,
  clearTierRow,
  countRankedItems,
  countTotalItems,
  createPresetState,
  decodeTierListHash,
  encodeTierListHash,
  findItemContainer,
  getReadableInk,
  MAX_ITEMS,
  MAX_TIER_LABEL_LENGTH,
  MAX_TIERS,
  MAX_TITLE_LENGTH,
  MIN_TIERS,
  moveTierItem,
  moveTierRow,
  POOL_ID,
  removeTierItem,
  removeTierRow,
  TIER_COLOR_SWATCHES,
  TIER_LIST_PRESETS,
  type TierBoardState,
  type TierItem,
  type TierPresetId,
  unrankAllItems,
  updateTierRow,
} from "@/lib/generators/tierList";
import { buildTierListFilename, renderTierListPngBlob } from "@/lib/generators/tierListExport";

const PATH = "/tier-list-maker";
const TOOL_TYPE = "tier_list_maker";
const MAX_HISTORY = 20;

const QUICK_CARD_EMOJIS = ["", "⭐", "🔥", "🏆", "💎", "🍕", "🎬", "🎮", "🎵", "⚡"] as const;

export default function TierListMakerTool() {
  const [board, setBoard] = useState<TierBoardState>(() =>
    createPresetState("snacks", { includeStarterPlacements: true }),
  );
  const [history, setHistory] = useState<TierBoardState[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [overContainerId, setOverContainerId] = useState<string | null>(null);
  const [overItemId, setOverItemId] = useState<string | null>(null);
  const [lastPlacedId, setLastPlacedId] = useState<string | null>(null);
  const [editingRowId, setEditingRowId] = useState<string | null>(null);

  // Text card builder inputs
  const [cardInput, setCardInput] = useState("");
  const [cardEmoji, setCardEmoji] = useState<string>("");
  const [cardAccent, setCardAccent] = useState<string>(CARD_ACCENT_SWATCHES[0]);

  // Fixed-height live status & export flags (0 CLS)
  const [statusMessage, setStatusMessage] = useState(
    "Drag any card into S–F, click a preset, or drop local images directly onto the tray.",
  );
  const [exporting, setExporting] = useState(false);
  const [isFileDragging, setIsFileDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const createdUrlsRef = useRef<string[]>([]);
  const trackedUseRef = useRef(false);

  const rankedCount = countRankedItems(board);
  const totalCount = countTotalItems(board);

  const markFirstUse = useCallback((action: string) => {
    if (trackedUseRef.current) return;
    trackedUseRef.current = true;
    track("tier_list_maker_use", { tool_type: TOOL_TYPE, locale: "en", reason: action });
    track("tool_use", { tool_type: TOOL_TYPE, locale: "en", action });
  }, []);

  const commitBoard = useCallback((updater: (prev: TierBoardState) => TierBoardState) => {
    setBoard((prev) => {
      const next = updater(prev);
      if (next === prev) return prev;
      setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), prev]);
      return next;
    });
  }, []);

  // Load shared tier list from URL hash (#tier=...) if present
  useEffect(() => {
    const readHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      const params = new URLSearchParams(hash);
      const encoded = params.get("tier");
      if (!encoded) return;
      const decoded = decodeTierListHash(encoded);
      if (!decoded) return;
      setBoard(decoded);
      setHistory([]);
      setSelectedItemId(null);
      setEditingRowId(null);
      setStatusMessage("Loaded shared tier list — edit, drag, or download your own PNG.");
      track("tool_use", { tool_type: TOOL_TYPE, locale: "en", action: "open_shared" });
    };
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);

  // Clean up created object URLs on unmount
  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      for (const url of urls) {
        try {
          URL.revokeObjectURL(url);
        } catch {
          /* ignore */
        }
      }
    };
  }, []);

  const ingestImageFiles = useCallback(
    (files: FileList | File[]) => {
      const imageFiles = Array.from(files).filter((f) => f.type.startsWith("image/"));
      if (imageFiles.length === 0) {
        setStatusMessage("Drop PNG, JPG, GIF, or WebP image files to turn them into cards.");
        return;
      }
      const entries = imageFiles.map((file) => {
        const url = URL.createObjectURL(file);
        createdUrlsRef.current.push(url);
        return { label: cleanFileLabel(file.name), imageUrl: url };
      });
      let added = 0;
      let capped = false;
      commitBoard((prev) => {
        const res = addImageCards(prev, entries);
        added = res.addedCount;
        capped = res.capped;
        return res.state;
      });
      if (added > 0) {
        playToyFlip();
        markFirstUse("upload_images");
        setStatusMessage(
          capped
            ? `Added ${added} local image card${added === 1 ? "" : "s"} (board cap ${MAX_ITEMS} reached).`
            : `Added ${added} local image card${added === 1 ? "" : "s"} — photos never leave your device.`,
        );
      } else {
        setStatusMessage(`Board limit reached (${MAX_ITEMS} cards max). Remove a card to add more.`);
      }
    },
    [commitBoard, markFirstUse],
  );

  // Support Ctrl/Cmd+V image paste straight onto the board
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const files: File[] = [];
      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        if (item.kind === "file" && item.type.startsWith("image/")) {
          const f = item.getAsFile();
          if (f) files.push(f);
        }
      }
      if (files.length > 0) {
        e.preventDefault();
        ingestImageFiles(files);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [ingestImageFiles]);

  const placeItem = useCallback(
    (itemId: string, targetContainerId: string, beforeItemId?: string) => {
      const prevPoolLen = board.pool.length;
      const prevContainer = findItemContainer(board, itemId);
      const tierIdx = board.tiers.findIndex((t) => t.id === targetContainerId);

      commitBoard((prev) => moveTierItem(prev, itemId, targetContainerId, beforeItemId));
      setSelectedItemId(null);
      setDraggedItemId(null);
      setOverContainerId(null);
      setOverItemId(null);
      setLastPlacedId(itemId);
      markFirstUse("place_card");

      if (tierIdx >= 0) {
        const ratio = board.tiers.length > 1 ? tierIdx / (board.tiers.length - 1) : 0;
        playToyTick(ratio);
        track("generator_pick", {
          tool_type: TOOL_TYPE,
          slot: board.tiers[tierIdx].label,
          locale: "en",
        });

        // Celebratory chime + confetti when the final unranked card is placed
        if (prevContainer === POOL_ID && prevPoolLen === 1) {
          playToyWin();
          launchToyConfetti({ originX: 0.5, originY: 0.32, count: 52 });
          track("toy_play_complete", {
            tool_type: TOOL_TYPE,
            locale: "en",
            result_count: totalCount,
          });
          setStatusMessage("All cards ranked! Export your clean HD PNG with zero watermark.");
        } else {
          setStatusMessage(`Placed in ${board.tiers[tierIdx].label} tier.`);
        }
      } else {
        playToyClick();
        setStatusMessage("Moved card back to Unranked tray.");
      }
    },
    [board, commitBoard, markFirstUse, totalCount],
  );

  // Keyboard quick-rank when a card is selected (S/A/B/C/D/F, 1-9, Backspace/Escape)
  useEffect(() => {
    if (!selectedItemId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "Escape") {
        setSelectedItemId(null);
        return;
      }
      const keyUpper = e.key.toUpperCase();
      const byLetter = board.tiers.find((t) => t.label.trim().toUpperCase() === keyUpper);
      if (byLetter) {
        e.preventDefault();
        placeItem(selectedItemId, byLetter.id);
        return;
      }
      if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (board.tiers[idx]) {
          e.preventDefault();
          placeItem(selectedItemId, board.tiers[idx].id);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [board.tiers, placeItem, selectedItemId]);

  const handlePresetLoad = (presetId: TierPresetId) => {
    const next = createPresetState(presetId, { includeStarterPlacements: false });
    setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), board]);
    setBoard(next);
    setSelectedItemId(null);
    setEditingRowId(null);
    playToyFlip();
    markFirstUse(`preset_${presetId}`);
    track("filter_select", {
      tool_type: TOOL_TYPE,
      locale: "en",
      filter: "preset",
      value: presetId,
    });
    const preset = TIER_LIST_PRESETS.find((p) => p.id === presetId);
    setStatusMessage(`Loaded ${preset?.name ?? presetId} preset (12 cards ready to drag).`);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setBoard(previous);
    setSelectedItemId(null);
    playToyClick();
    setStatusMessage("Undid last change.");
  };

  const handleAddTextCards = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardInput.trim()) {
      setStatusMessage("Type one or more card names (separate multiple items with commas).");
      return;
    }
    let added = 0;
    let capped = false;
    commitBoard((prev) => {
      const res = addTextCards(prev, cardInput, { accent: cardAccent, emoji: cardEmoji });
      added = res.addedCount;
      capped = res.capped;
      return res.state;
    });
    if (added > 0) {
      setCardInput("");
      playToyFlip();
      markFirstUse("add_text_card");
      setStatusMessage(
        capped
          ? `Added ${added} card${added === 1 ? "" : "s"} (board cap ${MAX_ITEMS} reached).`
          : `Added ${added} text card${added === 1 ? "" : "s"} to the Unranked tray.`,
      );
    } else {
      setStatusMessage(`Board cap of ${MAX_ITEMS} cards reached.`);
    }
  };

  const handleAddRow = () => {
    if (board.tiers.length >= MAX_TIERS) {
      setStatusMessage(`Maximum ${MAX_TIERS} tier rows reached.`);
      return;
    }
    commitBoard((prev) => addTierRow(prev));
    playToyClick();
    markFirstUse("add_row");
    setStatusMessage("Added a new custom tier row.");
  };

  const handleMoveRow = (tierId: string, dir: "up" | "down") => {
    commitBoard((prev) => moveTierRow(prev, tierId, dir));
    playToyClick();
    markFirstUse("reorder_row");
  };

  const handleRemoveRow = (tierId: string) => {
    if (board.tiers.length <= MIN_TIERS) {
      setStatusMessage(`Keep at least ${MIN_TIERS} tier rows.`);
      return;
    }
    commitBoard((prev) => removeTierRow(prev, tierId));
    if (editingRowId === tierId) setEditingRowId(null);
    playToyClick();
    setStatusMessage("Removed row — any cards inside were returned to the Unranked tray.");
  };

  const handleClearRow = (tierId: string) => {
    commitBoard((prev) => clearTierRow(prev, tierId));
    playToyClick();
    setStatusMessage("Moved row cards back to the Unranked tray.");
  };

  const handleUnrankAll = () => {
    if (rankedCount === 0) {
      setStatusMessage("All cards are already in the Unranked tray.");
      return;
    }
    commitBoard((prev) => unrankAllItems(prev));
    setSelectedItemId(null);
    playToyClick();
    setStatusMessage("Returned every card to the Unranked tray.");
  };

  const handleClearBoard = () => {
    if (totalCount === 0) return;
    commitBoard((prev) => clearBoardItems(prev));
    setSelectedItemId(null);
    playToyClick();
    setStatusMessage("Cleared all cards — upload photos, add text cards, or pick a preset.");
  };

  const handleExportPng = async () => {
    setExporting(true);
    setStatusMessage("Rendering clean HD PNG locally in your browser…");
    try {
      const blob = await renderTierListPngBlob(board);
      if (!blob) {
        setStatusMessage("Could not render PNG in this browser.");
        return;
      }
      const filename = buildTierListFilename(board.title);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);

      playToyWin();
      track("tier_list_maker_download", {
        tool_type: TOOL_TYPE,
        locale: "en",
        result_count: rankedCount,
      });
      track("toy_share_card", {
        tool_type: TOOL_TYPE,
        locale: "en",
        share_method: "download_png",
      });
      track("generate_success", {
        tool_type: TOOL_TYPE,
        generator_mode: "png_export",
        result_count: rankedCount,
        locale: "en",
      });
      setStatusMessage(
        `Saved ${filename} (${Math.max(1, Math.round(blob.size / 1024))} KB HD PNG, zero watermark).`,
      );
    } finally {
      setExporting(false);
    }
  };

  const handleCopyShareLink = async () => {
    if (totalCount === 0) {
      setStatusMessage("Add at least one card before copying a share link.");
      return;
    }
    const encoded = encodeTierListHash(board);
    const fullUrl = `${window.location.origin}${PATH}#tier=${encoded}`;
    window.history.replaceState(null, "", `${PATH}#tier=${encoded}`);
    const hasLocalPhotos =
      board.pool.some((i) => Boolean(i.imageUrl)) ||
      board.tiers.some((t) => (board.placements[t.id] ?? []).some((i) => Boolean(i.imageUrl)));

    const ok = await copyText(fullUrl);
    playToyClick();
    if (ok) {
      track("copy_result", { tool_type: TOOL_TYPE, locale: "en", result_count: rankedCount });
      setStatusMessage(
        hasLocalPhotos
          ? "Share link copied — local photos stay private on your device (use Download PNG for photos)."
          : "Share link copied! Anyone with this link can view or remix your tier list.",
      );
    } else {
      setStatusMessage("Link updated in your address bar — copy it directly to share.");
    }
  };

  const renderCard = (item: TierItem, containerId: string) => {
    const isSelected = selectedItemId === item.id;
    const isDragged = draggedItemId === item.id;
    const isJustPlaced = lastPlacedId === item.id;
    const isDropTarget = overItemId === item.id && draggedItemId !== item.id;

    return (
      <div
        key={item.id}
        data-tier-card={item.id}
        draggable
        role="button"
        tabIndex={0}
        aria-pressed={isSelected}
        aria-label={`${item.label}. Drag to a tier or click to select then click a tier row.`}
        onDragStart={(e) => {
          e.dataTransfer.setData("text/plain", item.id);
          e.dataTransfer.effectAllowed = "move";
          setDraggedItemId(item.id);
          setSelectedItemId(null);
        }}
        onDragEnd={() => {
          setDraggedItemId(null);
          setOverContainerId(null);
          setOverItemId(null);
        }}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) return;
          e.preventDefault();
          e.stopPropagation();
          setOverContainerId(containerId);
          setOverItemId(item.id);
        }}
        onDrop={(e) => {
          if (e.dataTransfer.files && e.dataTransfer.files.length > 0) return;
          e.preventDefault();
          e.stopPropagation();
          const id = e.dataTransfer.getData("text/plain") || draggedItemId;
          if (id && id !== item.id) {
            placeItem(id, containerId, item.id);
          } else {
            setOverContainerId(null);
            setOverItemId(null);
          }
        }}
        onClick={(e) => {
          e.stopPropagation();
          playToyClick();
          setSelectedItemId((cur) => (cur === item.id ? null : item.id));
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.stopPropagation();
            playToyClick();
            setSelectedItemId((cur) => (cur === item.id ? null : item.id));
          }
        }}
        className={`toy-press group relative flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 cursor-grab active:cursor-grabbing select-none flex-col items-center justify-center overflow-hidden rounded-xl border text-center transition-all ${
          item.imageUrl
            ? "border-white/20 bg-[#0b0d17]"
            : "border-white/15 bg-[#1b2036] text-[#f8fafc]"
        } ${isSelected ? "ring-2 ring-[#00e5ff] ring-offset-2 ring-offset-[#0b0d17] scale-[1.03]" : ""} ${
          isDragged ? "opacity-45 scale-95" : ""
        } ${isDropTarget ? "ring-2 ring-[#ffe234]" : ""} ${isJustPlaced ? "toy-reveal" : ""}`}
        title={item.label}
      >
        {item.imageUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- browser-local object URL */}
            <img
              src={item.imageUrl}
              alt={item.label || "Uploaded tier card"}
              className="h-full w-full object-cover pointer-events-none"
              draggable={false}
            />
            {item.label && (
              <span className="absolute inset-x-0 bottom-0 truncate bg-[#080a14]/85 px-1 py-0.5 text-[10px] font-bold leading-tight text-white">
                {item.label}
              </span>
            )}
          </>
        ) : (
          <>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1.5"
              style={{ backgroundColor: item.accent ?? "#4dabf7" }}
            />
            {item.emoji ? (
              <>
                <span aria-hidden="true" className="text-xl sm:text-2xl leading-none mt-1">
                  {item.emoji}
                </span>
                <span className="mt-1 line-clamp-2 px-1 text-[10px] sm:text-[11px] font-bold leading-tight text-[#f8fafc] break-words">
                  {item.label}
                </span>
              </>
            ) : (
              <span className="line-clamp-3 px-1.5 pt-1 text-[11px] sm:text-xs font-extrabold leading-tight text-[#f8fafc] break-words">
                {item.label}
              </span>
            )}
          </>
        )}

        <button
          type="button"
          aria-label={`Remove ${item.label || "card"}`}
          onClick={(e) => {
            e.stopPropagation();
            commitBoard((prev) => removeTierItem(prev, item.id));
            if (selectedItemId === item.id) setSelectedItemId(null);
            playToyClick();
            setStatusMessage(`Removed "${item.label || "card"}".`);
          }}
          className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#080a14]/90 text-xs font-black text-white opacity-0 transition-opacity hover:bg-[#ff2d78] group-hover:opacity-100 focus-visible:opacity-100"
        >
          ×
        </button>
      </div>
    );
  };

  return (
    <section className="max-w-4xl mx-auto px-3 sm:px-6 pb-6">
      <div className="glass-card p-3 sm:p-5 space-y-3.5">
        {/* Top bar: editable title + tactile sound toggle + quick actions */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <input
            type="text"
            aria-label="Tier list title"
            value={board.title}
            maxLength={MAX_TITLE_LENGTH}
            onChange={(e) => setBoard((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="Name your tier list…"
            className="min-w-0 flex-1 rounded-xl border border-white/20 bg-[#0d1020] px-3.5 py-2.5 text-base sm:text-lg font-extrabold text-[#f8fafc] placeholder:text-[#94a3b8] outline-none focus:border-[#00e5ff]"
          />
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <ToySoundToggle toolType={TOOL_TYPE} />
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              className="toy-press inline-flex min-h-10 items-center gap-1 rounded-full border border-white/20 bg-[#161a2e] px-3 py-1.5 text-xs font-bold text-[#f1f5ff] hover:border-[#00e5ff]/60 disabled:opacity-45"
            >
              ↶ Undo
            </button>
            <button
              type="button"
              onClick={handleUnrankAll}
              className="toy-press inline-flex min-h-10 items-center gap-1 rounded-full border border-white/20 bg-[#161a2e] px-3 py-1.5 text-xs font-bold text-[#f1f5ff] hover:border-[#00e5ff]/60"
            >
              ↺ Unrank
            </button>
            <button
              type="button"
              onClick={handleClearBoard}
              className="toy-press inline-flex min-h-10 items-center gap-1 rounded-full border border-white/20 bg-[#161a2e] px-3 py-1.5 text-xs font-bold text-[#f1f5ff] hover:border-[#ff6b6b]/70"
            >
              ✕ Clear
            </button>
          </div>
        </div>

        {/* 4 Mediavine-safe instant presets */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Instant brand-safe presets">
          <span className="text-xs font-bold uppercase tracking-wider text-[#b4bed8] mr-1">
            Presets:
          </span>
          {TIER_LIST_PRESETS.map((preset) => {
            const active = board.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-tier-preset={preset.id}
                aria-pressed={active}
                onClick={() => handlePresetLoad(preset.id)}
                className={`toy-press inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                  active
                    ? "border-[#00e5ff] bg-[#0d2c38] text-[#e0fbff]"
                    : "border-white/20 bg-[#161a2e] text-[#eef2ff] hover:border-[#00e5ff]/60"
                }`}
              >
                <span aria-hidden="true">{preset.emoji}</span>
                <span>{preset.name}</span>
              </button>
            );
          })}
        </div>

        {/* Interactive S–F Tier Board */}
        <div
          data-tier-board
          className="overflow-hidden rounded-2xl border border-white/15 bg-[#0c0f1d]"
        >
          {board.tiers.map((tier, index) => {
            const rowItems = board.placements[tier.id] ?? [];
            const ink = getReadableInk(tier.color);
            const isOver = overContainerId === tier.id;
            const isEditing = editingRowId === tier.id;

            return (
              <div
                key={tier.id}
                data-tier-row={tier.id}
                className="border-b border-white/12 last:border-b-0"
              >
                <div
                  onDragOver={(e) => {
                    if (e.dataTransfer.types.includes("Files")) return;
                    e.preventDefault();
                    setOverContainerId(tier.id);
                    setOverItemId(null);
                  }}
                  onDragLeave={() => {
                    setOverContainerId((cur) => (cur === tier.id ? null : cur));
                  }}
                  onDrop={(e) => {
                    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) return;
                    e.preventDefault();
                    const id = e.dataTransfer.getData("text/plain") || draggedItemId;
                    if (id) placeItem(id, tier.id);
                  }}
                  onClick={() => {
                    if (selectedItemId) placeItem(selectedItemId, tier.id);
                  }}
                  className={`flex min-h-[4.75rem] sm:min-h-[5.75rem] transition-colors ${
                    isOver
                      ? "bg-[#00e5ff]/12 ring-2 ring-inset ring-[#00e5ff]"
                      : selectedItemId
                        ? "bg-white/[0.04] hover:bg-[#00e5ff]/10 cursor-pointer"
                        : "bg-[#121629]"
                  }`}
                >
                  {/* Editable colored tier label badge */}
                  <button
                    type="button"
                    aria-label={`Customize ${tier.label} tier row`}
                    aria-expanded={isEditing}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (selectedItemId) {
                        placeItem(selectedItemId, tier.id);
                        return;
                      }
                      playToyClick();
                      setEditingRowId((cur) => (cur === tier.id ? null : tier.id));
                    }}
                    style={{ backgroundColor: tier.color, color: ink }}
                    className="flex w-14 sm:w-24 shrink-0 flex-col items-center justify-center px-1.5 py-2 text-center font-black leading-tight transition-opacity hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#00e5ff]"
                  >
                    <span
                      className={`break-words ${
                        tier.label.length <= 2
                          ? "text-2xl sm:text-3xl"
                          : tier.label.length <= 6
                            ? "text-sm sm:text-lg"
                            : "text-xs sm:text-sm"
                      }`}
                    >
                      {tier.label || "?"}
                    </span>
                  </button>

                  {/* Droppable card track */}
                  <div className="flex min-w-0 flex-1 flex-wrap content-start items-center gap-1.5 sm:gap-2 p-1.5 sm:p-2">
                    {rowItems.map((item) => renderCard(item, tier.id))}
                    {rowItems.length === 0 && selectedItemId && (
                      <span className="px-2 text-xs font-semibold text-[#00e5ff]">
                        Tap to drop in {tier.label}
                      </span>
                    )}
                  </div>

                  {/* Row reorder & customize rail */}
                  <div
                    className="flex w-9 sm:w-10 shrink-0 flex-col items-center justify-center gap-0.5 border-l border-white/10 bg-[#0d1020] py-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      aria-label={`Move ${tier.label} row up`}
                      disabled={index === 0}
                      onClick={() => handleMoveRow(tier.id, "up")}
                      className="flex h-6 w-7 items-center justify-center rounded text-xs font-bold text-[#eef2ff] hover:bg-white/15 disabled:opacity-30"
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${tier.label} row name and color`}
                      aria-expanded={isEditing}
                      onClick={() => {
                        playToyClick();
                        setEditingRowId((cur) => (cur === tier.id ? null : tier.id));
                      }}
                      className={`flex h-6 w-7 items-center justify-center rounded text-xs font-bold transition-colors ${
                        isEditing
                          ? "bg-[#00e5ff] text-[#08080f]"
                          : "text-[#eef2ff] hover:bg-white/15"
                      }`}
                    >
                      ⚙
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${tier.label} row down`}
                      disabled={index === board.tiers.length - 1}
                      onClick={() => handleMoveRow(tier.id, "down")}
                      className="flex h-6 w-7 items-center justify-center rounded text-xs font-bold text-[#eef2ff] hover:bg-white/15 disabled:opacity-30"
                    >
                      ▼
                    </button>
                  </div>
                </div>

                {/* Inline row customization drawer (zero modal overlays) */}
                {isEditing && (
                  <div
                    data-tier-row-editor={tier.id}
                    className="flex flex-wrap items-center gap-2.5 border-t border-white/10 bg-[#0a0d19] px-3 py-2.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <label className="flex items-center gap-1.5 text-xs font-bold text-[#eef2ff]">
                      <span>Label</span>
                      <input
                        type="text"
                        value={tier.label}
                        maxLength={MAX_TIER_LABEL_LENGTH}
                        onChange={(e) =>
                          setBoard((prev) =>
                            updateTierRow(prev, tier.id, { label: e.target.value }),
                          )
                        }
                        className="w-28 sm:w-36 rounded-lg border border-white/25 bg-[#15192e] px-2.5 py-1.5 text-xs font-bold text-[#f8fafc] outline-none focus:border-[#00e5ff]"
                      />
                    </label>

                    <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Tier row color">
                      {TIER_COLOR_SWATCHES.map((swatch) => {
                        const chosen = tier.color.toLowerCase() === swatch.hex.toLowerCase();
                        return (
                          <button
                            key={swatch.hex}
                            type="button"
                            aria-label={`Set color to ${swatch.name}`}
                            aria-pressed={chosen}
                            onClick={() => {
                              commitBoard((prev) =>
                                updateTierRow(prev, tier.id, { color: swatch.hex }),
                              );
                              playToyClick();
                            }}
                            style={{ backgroundColor: swatch.hex }}
                            className={`h-6 w-6 rounded-full border-2 transition-transform ${
                              chosen
                                ? "scale-110 border-white ring-2 ring-[#00e5ff]"
                                : "border-black/30 hover:scale-105"
                            }`}
                          />
                        );
                      })}
                      <label className="ml-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#b4bed8]">
                        <span>Custom</span>
                        <input
                          type="color"
                          aria-label={`Custom color for ${tier.label} row`}
                          value={tier.color}
                          onChange={(e) =>
                            setBoard((prev) =>
                              updateTierRow(prev, tier.id, { color: e.target.value }),
                            )
                          }
                          className="h-6 w-7 cursor-pointer rounded border border-white/25 bg-transparent p-0"
                        />
                      </label>
                    </div>

                    <div className="ml-auto flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleClearRow(tier.id)}
                        className="rounded-lg border border-white/20 bg-[#161a2e] px-2.5 py-1 text-xs font-bold text-[#eef2ff] hover:border-[#00e5ff]/60"
                      >
                        Empty row
                      </button>
                      <button
                        type="button"
                        disabled={board.tiers.length <= MIN_TIERS}
                        onClick={() => handleRemoveRow(tier.id)}
                        className="rounded-lg border border-[#ff6b6b]/50 bg-[#3b1520] px-2.5 py-1 text-xs font-bold text-[#ffd6de] hover:bg-[#521c2c] disabled:opacity-40"
                      >
                        Delete row
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingRowId(null)}
                        className="rounded-lg bg-[#00e5ff] px-2.5 py-1 text-xs font-extrabold text-[#08080f]"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add row + progress bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleAddRow}
            disabled={board.tiers.length >= MAX_TIERS}
            className="toy-press inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-[#161a2e] px-3 py-1.5 text-xs font-bold text-[#f1f5ff] hover:border-[#00e5ff]/60 disabled:opacity-45"
          >
            + Add Tier Row ({board.tiers.length}/{MAX_TIERS})
          </button>
          <span className="text-xs font-bold text-[#b4bed8]">
            {rankedCount} / {totalCount} ranked
            {selectedItemId ? " · Tap any row or press S/A/B/C/D/F" : ""}
          </span>
        </div>

        {/* Unranked Card Bank + Local Image Dropzone */}
        <div
          data-tier-pool
          onDragOver={(e) => {
            e.preventDefault();
            if (e.dataTransfer.types.includes("Files")) {
              setIsFileDragging(true);
            } else {
              setOverContainerId(POOL_ID);
              setOverItemId(null);
            }
          }}
          onDragLeave={() => {
            setIsFileDragging(false);
            setOverContainerId((cur) => (cur === POOL_ID ? null : cur));
          }}
          onDrop={(e) => {
            e.preventDefault();
            setIsFileDragging(false);
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
              ingestImageFiles(e.dataTransfer.files);
              return;
            }
            const id = e.dataTransfer.getData("text/plain") || draggedItemId;
            if (id) placeItem(id, POOL_ID);
          }}
          onClick={() => {
            if (selectedItemId) placeItem(selectedItemId, POOL_ID);
          }}
          className={`min-h-[6.25rem] rounded-2xl border-2 border-dashed p-3 transition-colors ${
            isFileDragging || overContainerId === POOL_ID
              ? "border-[#00e5ff] bg-[#00e5ff]/10"
              : "border-white/20 bg-[#0d1020]/90"
          }`}
        >
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#d2daf0]">
              {board.pool.length > 0
                ? "Unranked Cards — drag into S–F, or tap a card then tap a row"
                : totalCount > 0
                  ? "Every card is ranked! Add more below or export your HD PNG."
                  : "Board is empty — upload local images, add text cards, or tap a preset above."}
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="toy-press inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#00e5ff]/55 bg-[#102938] px-3 py-1.5 text-xs font-extrabold text-[#e0fbff] hover:bg-[#15374a]"
            >
              🖼 Upload Photos (Local)
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) ingestImageFiles(e.target.files);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
            />
          </div>

          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {board.pool.map((item) => renderCard(item, POOL_ID))}
          </div>
        </div>

        {/* One-Click Add Text Card Form */}
        <form
          onSubmit={handleAddTextCards}
          className="rounded-2xl border border-white/12 bg-[#0d1020]/90 p-3 space-y-2.5"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              aria-label="Add text card names"
              value={cardInput}
              onChange={(e) => setCardInput(e.target.value)}
              placeholder="Add text card(s): e.g. Ramen, Tacos, Sushi…"
              className="min-w-0 flex-1 rounded-xl border border-white/20 bg-[#15192e] px-3 py-2 text-sm font-medium text-[#f8fafc] placeholder:text-[#94a3b8] outline-none focus:border-[#00e5ff]"
            />
            <button
              type="submit"
              className="toy-press inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl bg-[#00e5ff] px-4 py-2 text-sm font-extrabold text-[#08080f] hover:brightness-110"
            >
              + Add Text Card
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-[#b4bed8]">Icon:</span>
            <div className="flex flex-wrap items-center gap-1">
              {QUICK_CARD_EMOJIS.map((em) => {
                const chosen = cardEmoji === em;
                return (
                  <button
                    key={em || "none"}
                    type="button"
                    aria-pressed={chosen}
                    onClick={() => setCardEmoji(em)}
                    className={`h-7 min-w-7 rounded-lg border px-1.5 text-xs font-bold ${
                      chosen
                        ? "border-[#00e5ff] bg-[#102938] text-[#e0fbff]"
                        : "border-white/15 bg-[#161a2e] text-[#eef2ff] hover:border-white/35"
                    }`}
                  >
                    {em || "Aa"}
                  </button>
                );
              })}
            </div>
            <span className="font-bold text-[#b4bed8] ml-1">Accent:</span>
            <div className="flex items-center gap-1">
              {CARD_ACCENT_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Card accent ${hex}`}
                  aria-pressed={cardAccent === hex}
                  onClick={() => setCardAccent(hex)}
                  style={{ backgroundColor: hex }}
                  className={`h-5 w-5 rounded-full border-2 ${
                    cardAccent === hex ? "border-white scale-110" : "border-black/40"
                  }`}
                />
              ))}
            </div>
          </div>
        </form>

        {/* Primary Export & Share Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-tier-export-png
              disabled={exporting}
              onClick={handleExportPng}
              className="toy-press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#00e5ff] px-5 py-2.5 text-sm font-black text-[#08080f] shadow-[0_0_24px_rgba(0,229,255,0.24)] hover:brightness-110 disabled:opacity-60"
            >
              {exporting ? "Rendering PNG…" : "⬇ Download HD PNG (No Watermark)"}
            </button>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="toy-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-[#161a2e] px-4 py-2.5 text-sm font-bold text-[#f8fafc] hover:border-[#00e5ff]/70"
            >
              🔗 Copy Share Link
            </button>
          </div>

          {/* PNG background theme toggle */}
          <div className="inline-flex items-center rounded-xl border border-white/20 bg-[#0d1020] p-1">
            {(["dark", "light"] as const).map((theme) => {
              const active = board.exportTheme === theme;
              return (
                <button
                  key={theme}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setBoard((prev) => ({ ...prev, exportTheme: theme }));
                    playToyClick();
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#00e5ff] text-[#08080f]"
                      : "text-[#d2daf0] hover:text-white"
                  }`}
                >
                  {theme === "dark" ? "Dark PNG" : "Light PNG"}
                </button>
              );
            })}
          </div>
        </div>

        {/* Fixed-height live status region (strict 0 CLS) */}
        <p
          role="status"
          aria-live="polite"
          className="min-h-[24px] text-center text-xs font-semibold text-[#7ceeff]"
        >
          {statusMessage}
        </p>
      </div>

      {/* 3-Card Play Next Discovery Bar (native <a> links + GA4/Umami toy_next_click) */}
      <ToyPlayNextBar
        from={PATH}
        toolType={TOOL_TYPE}
        items={TOY_PLAY_NEXT[PATH]}
      />
    </section>
  );
}
