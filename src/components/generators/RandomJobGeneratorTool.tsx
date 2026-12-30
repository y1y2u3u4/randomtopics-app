"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import {
  CHARACTER_TONES,
  DEFAULT_JOB_FILTERS,
  EDUCATION_LEVELS,
  JOB_INDUSTRIES,
  RANDOM_JOBS,
  SALARY_TIERS,
  type CharacterJobProfile,
  type CharacterToneId,
  type EducationLevelId,
  type JobEntry,
  type JobFilters,
  type JobIndustryId,
  type JobMode,
  type SalaryTierId,
  buildCharacterProfile,
  clampBatchCount,
  filterJobs,
  formatCharacterSheetPlainText,
  formatJobListPlainText,
  formatJobPayCompact,
  formatJobPay,
  BLS_PAY_SOURCE,
  JOB_PAY_SOURCE_NOTE,
  getEducationMeta,
  getIndustryMeta,
  rollJobs,
} from "@/lib/generators/randomJobs";
import {
  buildJobCardFilename,
  renderJobShareCardBlob,
  triggerPngDownload,
} from "@/lib/generators/randomJobsShareCard";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { track } from "@/lib/track";

type StudioTab = "list" | "wheel" | "character";

const WHEEL_SLICE_COLORS = [
  "#172554",
  "#1e1b4b",
  "#0f3a4a",
  "#3b1747",
  "#173c36",
  "#3f2610",
  "#1e293b",
  "#311b4e",
  "#13394e",
  "#2f1d45",
] as const;

const WHEEL_ACCENT_RINGS = [
  "#00e5ff",
  "#ff2d78",
  "#ffe234",
  "#00ff88",
  "#c084fc",
  "#ff8c42",
  "#38bdf8",
  "#e879f9",
  "#34d399",
  "#fbbf24",
] as const;

const QUICK_COUNTS = [1, 3, 5, 10, 20] as const;

// Deterministic initial SSR state so first paint is instant and hydration has strictly 0 CLS.
const INITIAL_ROLL = rollJobs(DEFAULT_JOB_FILTERS, 5, { seed: 20261230 }).jobs;
const INITIAL_WHEEL_SLOTS = rollJobs(DEFAULT_JOB_FILTERS, 10, { seed: 20261231 }).jobs;
const INITIAL_CHARACTER = buildCharacterProfile(INITIAL_ROLL[0] ?? RANDOM_JOBS[0], {
  characterName: "",
  tone: "realistic",
  seed: 20261232,
});

function summarizeFilters(filters: JobFilters): string {
  const parts: string[] = [];
  if (filters.mode === "real") parts.push("Real Careers");
  else if (filters.mode === "quirky") parts.push("Unusual Real");
  else if (filters.mode === "fantasy") parts.push("Fantasy & Sci-Fi");
  else parts.push("All Career Types");

  if (filters.industry !== "all") parts.push(getIndustryMeta(filters.industry).shortLabel);
  if (filters.salaryTier !== "all") {
    const s = SALARY_TIERS.find((t) => t.id === filters.salaryTier);
    if (s) parts.push(s.label);
  }
  if (filters.education !== "all") parts.push(getEducationMeta(filters.education).shortLabel);
  return parts.join(" · ");
}

function drawJobWheel(
  canvas: HTMLCanvasElement,
  slots: readonly JobEntry[],
  angleDeg: number,
  winnerIndex: number | null,
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const size = canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 22;

  ctx.clearRect(0, 0, size, size);

  // Outer arcade neon rim
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 12, 0, Math.PI * 2);
  ctx.fillStyle = "#0b0e1e";
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#00e5ff";
  ctx.stroke();
  ctx.restore();

  if (slots.length === 0) return;

  const n = slots.length;
  const sliceRad = (Math.PI * 2) / n;
  const rotRad = (angleDeg * Math.PI) / 180;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotRad);

  for (let i = 0; i < n; i += 1) {
    const job = slots[i];
    const start = i * sliceRad;
    const end = start + sliceRad;
    const mid = start + sliceRad / 2;
    const isWinner = winnerIndex === i;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = isWinner ? "#0d3b4c" : WHEEL_SLICE_COLORS[i % WHEEL_SLICE_COLORS.length];
    ctx.fill();

    ctx.lineWidth = isWinner ? 4 : 2;
    ctx.strokeStyle = isWinner ? "#00e5ff" : "rgba(255, 255, 255, 0.22)";
    ctx.stroke();

    // Rim peg
    const pegX = Math.cos(start) * (radius - 6);
    const pegY = Math.sin(start) * (radius - 6);
    ctx.beginPath();
    ctx.arc(pegX, pegY, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = WHEEL_ACCENT_RINGS[i % WHEEL_ACCENT_RINGS.length];
    ctx.fill();

    // Label along slice radius
    ctx.save();
    ctx.rotate(mid);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f8fafc";
    ctx.font = n <= 8 ? "700 18px system-ui, -apple-system, sans-serif" : "700 16px system-ui, -apple-system, sans-serif";
    const shortTitle =
      job.title.length > 20 ? `${job.title.slice(0, 18).trimEnd()}…` : job.title;
    ctx.fillText(`${job.emoji} ${shortTitle}`, radius - 22, 0);
    ctx.restore();
  }

  // Center hub medallion
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.fillStyle = "#08080f";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#00e5ff";
  ctx.stroke();

  ctx.fillStyle = "#e0fbff";
  ctx.font = "800 14px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("SPIN", 0, 1);

  ctx.restore();
}

/** Computes which slice sits directly under the 12 o'clock (-90deg / 270deg) pointer. */
function indexAtTopPointer(angleDeg: number, sliceCount: number): number {
  if (sliceCount <= 0) return 0;
  const sliceDeg = 360 / sliceCount;
  const pointerWorldDeg = 270;
  const relative = (((pointerWorldDeg - angleDeg) % 360) + 360) % 360;
  return Math.floor(relative / sliceDeg) % sliceCount;
}

export default function RandomJobGeneratorTool() {
  const [activeTab, setActiveTab] = useState<StudioTab>("list");
  const [filters, setFilters] = useState<JobFilters>(DEFAULT_JOB_FILTERS);
  const [count, setCount] = useState<number>(5);
  const [noRepeats, setNoRepeats] = useState<boolean>(true);
  const [results, setResults] = useState<JobEntry[]>(INITIAL_ROLL);
  const [lockedIds, setLockedIds] = useState<string[]>([]);
  const [seenIds, setSeenIds] = useState<string[]>(() => INITIAL_ROLL.map((j) => j.id));
  const [rollCount, setRollCount] = useState<number>(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [exportingCard, setExportingCard] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>(
    `Showing 5 of ${RANDOM_JOBS.length} curated jobs · Press Space or Roll Jobs for a fresh batch.`,
  );

  // Spin Wheel state
  const [wheelSlots, setWheelSlots] = useState<JobEntry[]>(INITIAL_WHEEL_SLOTS);
  const [wheelAngle, setWheelAngle] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [wheelWinner, setWheelWinner] = useState<JobEntry>(INITIAL_WHEEL_SLOTS[0]);
  const [wheelWinnerIdx, setWheelWinnerIdx] = useState<number | null>(null);
  const wheelCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const wheelAngleRef = useRef<number>(0);
  const wheelRafRef = useRef<number | null>(null);

  // Character Mode state
  const [characterName, setCharacterName] = useState<string>("");
  const [characterTone, setCharacterTone] = useState<CharacterToneId>("realistic");
  const [characterProfile, setCharacterProfile] =
    useState<CharacterJobProfile>(INITIAL_CHARACTER);
  const [lockCharacterJob, setLockCharacterJob] = useState<boolean>(false);

  const matchingPool = useMemo(() => filterJobs(filters), [filters]);
  const filterSummary = useMemo(() => summarizeFilters(filters), [filters]);

  // Keep canvas painted whenever wheelSlots / angle / winner highlight changes
  useEffect(() => {
    const canvas = wheelCanvasRef.current;
    if (!canvas) return;
    drawJobWheel(canvas, wheelSlots, wheelAngle, wheelWinnerIdx);
  }, [wheelSlots, wheelAngle, wheelWinnerIdx, activeTab]);

  // Clean up any active rAF on unmount
  useEffect(() => {
    return () => {
      if (wheelRafRef.current !== null) cancelAnimationFrame(wheelRafRef.current);
    };
  }, []);

  const flashCopied = useCallback((key: string) => {
    setCopiedId(key);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === key ? null : prev));
    }, 1800);
  }, []);

  const copyText = useCallback(
    async (text: string, key: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        playToyClick();
        flashCopied(key);
        setStatusMessage(`Copied ${label} to clipboard.`);
      } catch {
        setStatusMessage("Clipboard blocked in this browser—select text manually to copy.");
      }
    },
    [flashCopied],
  );

  const runBatchRoll = useCallback(
    (
      nextFilters: JobFilters = filters,
      nextCount: number = count,
      opts: { preserveLocks?: boolean; silent?: boolean } = {},
    ) => {
      const clamped = clampBatchCount(nextCount);
      const lockedJobs = opts.preserveLocks
        ? results.filter((j) => lockedIds.includes(j.id)).slice(0, clamped)
        : [];
      const needed = Math.max(0, clamped - lockedJobs.length);
      const exclude = noRepeats
        ? Array.from(new Set([...seenIds, ...lockedJobs.map((j) => j.id)]))
        : lockedJobs.map((j) => j.id);

      const rolled =
        needed > 0
          ? rollJobs(nextFilters, needed, { excludeIds: exclude })
          : { jobs: [], poolSize: filterJobs(nextFilters).length, cycledPool: false };

      const combined = [...lockedJobs, ...rolled.jobs];
      setResults(combined);
      setRollCount((c) => c + 1);

      if (noRepeats) {
        setSeenIds((prev) =>
          rolled.cycledPool
            ? combined.map((j) => j.id)
            : Array.from(new Set([...prev, ...combined.map((j) => j.id)])),
        );
      }

      if (!opts.silent) {
        playToyFlip();
        track("random_job_generator_use", {
          count: clamped,
          mode: nextFilters.mode,
          industry: nextFilters.industry,
          salary: nextFilters.salaryTier,
          education: nextFilters.education,
        });
      }

      if (combined.length === 0) {
        setStatusMessage("No jobs match that exact filter combo—tap Reset Filters to widen the pool.");
      } else if (rolled.cycledPool) {
        setStatusMessage(
          `Rolled ${combined.length} ${combined.length === 1 ? "job" : "jobs"} (${rolled.poolSize} match) · Pool cycled fresh!`,
        );
      } else {
        setStatusMessage(
          `Rolled ${combined.length} ${combined.length === 1 ? "job" : "jobs"} from ${rolled.poolSize} matching occupations.`,
        );
      }
    },
    [count, filters, lockedIds, noRepeats, results, seenIds],
  );

  const updateFilter = useCallback(
    (patch: Partial<JobFilters>) => {
      playToyClick();
      const next: JobFilters = { ...filters, ...patch };
      // If user picks industry "quirky" or "fantasy", keep mode aligned so they never get an empty pool accidentally.
      if (patch.industry === "quirky" && next.mode !== "all" && next.mode !== "quirky") {
        next.mode = "all";
      } else if (patch.industry === "fantasy" && next.mode !== "all" && next.mode !== "fantasy") {
        next.mode = "all";
      } else if (
        patch.mode === "real" &&
        (next.industry === "quirky" || next.industry === "fantasy")
      ) {
        next.industry = "all";
      } else if (patch.mode === "quirky" && next.industry !== "all" && next.industry !== "quirky") {
        next.industry = "all";
      } else if (patch.mode === "fantasy" && next.industry !== "all" && next.industry !== "fantasy") {
        next.industry = "all";
      }

      setFilters(next);
      setLockedIds([]);
      setSeenIds([]);
      const freshBatch = rollJobs(next, count);
      setResults(freshBatch.jobs);

      const poolForWheel = filterJobs(next);
      if (poolForWheel.length >= 2) {
        const nextWheel = rollJobs(next, Math.min(10, Math.max(4, poolForWheel.length))).jobs;
        setWheelSlots(nextWheel);
        setWheelWinner(nextWheel[0]);
        setWheelWinnerIdx(null);
      }

      setStatusMessage(
        freshBatch.poolSize > 0
          ? `${freshBatch.poolSize} jobs match · Showing ${freshBatch.jobs.length}.`
          : "0 jobs match this exact combo — tap Reset Filters.",
      );
    },
    [count, filters],
  );

  const resetFilters = useCallback(() => {
    playToyClick();
    setFilters(DEFAULT_JOB_FILTERS);
    setLockedIds([]);
    setSeenIds([]);
    const fresh = rollJobs(DEFAULT_JOB_FILTERS, count);
    setResults(fresh.jobs);
    const nextWheel = rollJobs(DEFAULT_JOB_FILTERS, 10).jobs;
    setWheelSlots(nextWheel);
    setWheelWinner(nextWheel[0]);
    setWheelWinnerIdx(null);
    setStatusMessage(`Filters cleared · ${RANDOM_JOBS.length} jobs available.`);
  }, [count]);

  const toggleLock = useCallback((id: string) => {
    playToyClick();
    setLockedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const rerollSingleCard = useCallback(
    (index: number) => {
      const current = results[index];
      if (!current) return;
      const exclude = Array.from(new Set([...results.map((r) => r.id), ...seenIds]));
      const { jobs } = rollJobs(filters, 1, { excludeIds: exclude });
      const replacement = jobs[0];
      if (!replacement) return;
      playToyFlip();
      setResults((prev) => prev.map((item, idx) => (idx === index ? replacement : item)));
      setSeenIds((prev) => Array.from(new Set([...prev, replacement.id])));
      setStatusMessage(`Swapped slot #${index + 1} to ${replacement.title}.`);
    },
    [filters, results, seenIds],
  );

  const sendToCharacterMode = useCallback(
    (job: JobEntry) => {
      playToyClick();
      const tone: CharacterToneId =
        job.mode === "fantasy" ? "fantasy" : job.mode === "quirky" ? "cozy" : characterTone;
      setCharacterTone(tone);
      setCharacterProfile(buildCharacterProfile(job, { characterName, tone }));
      setLockCharacterJob(true);
      setActiveTab("character");
      setStatusMessage(`Loaded ${job.title} into Character Mode.`);
    },
    [characterName, characterTone],
  );

  // ===================== SPIN WHEEL LOGIC (rAF Spring Deceleration) =====================
  const shuffleWheelSlices = useCallback(() => {
    if (isSpinning) return;
    playToyClick();
    const pool = matchingPool.length >= 2 ? matchingPool : [...RANDOM_JOBS];
    const sliceTotal = Math.min(10, Math.max(4, pool.length));
    const nextSlots = rollJobs(
      matchingPool.length >= 2 ? filters : DEFAULT_JOB_FILTERS,
      sliceTotal,
    ).jobs;
    setWheelSlots(nextSlots);
    setWheelWinnerIdx(null);
    if (nextSlots[0]) setWheelWinner(nextSlots[0]);
    setStatusMessage(`Loaded ${nextSlots.length} fresh jobs onto the wheel.`);
  }, [filters, isSpinning, matchingPool]);

  const spinJobWheel = useCallback(() => {
    if (isSpinning || wheelSlots.length === 0) return;

    const slots = wheelSlots;
    const targetIdx = Math.floor(Math.random() * slots.length);
    const sliceDeg = 360 / slots.length;
    // Land cleanly inside the target slice (slightly offset from borders for realism)
    const sliceCenterWorldOffset = targetIdx * sliceDeg + sliceDeg * (0.28 + Math.random() * 0.44);
    const desiredFinalMod = (((270 - sliceCenterWorldOffset) % 360) + 360) % 360;
    const currentMod = ((wheelAngleRef.current % 360) + 360) % 360;
    const deltaToTarget = (((desiredFinalMod - currentMod) % 360) + 360) % 360;
    const extraSpins = (5 + Math.floor(Math.random() * 3)) * 360;
    const startAngle = wheelAngleRef.current;
    const totalDelta = extraSpins + deltaToTarget;
    const finalAngle = startAngle + totalDelta;

    track("random_job_generator_spin", {
      slices: slots.length,
      mode: filters.mode,
      industry: filters.industry,
    });

    if (prefersReducedMotion()) {
      wheelAngleRef.current = finalAngle;
      setWheelAngle(finalAngle);
      setWheelWinner(slots[targetIdx]);
      setWheelWinnerIdx(targetIdx);
      playToyWin();
      setStatusMessage(`Wheel landed on ${slots[targetIdx].title}!`);
      return;
    }

    setIsSpinning(true);
    setWheelWinnerIdx(null);
    setStatusMessage("Spinning the career wheel…");

    const durationMs = 3650;
    const startTime = performance.now();
    let lastSliceUnderPointer = indexAtTopPointer(startAngle, slots.length);

    if (wheelRafRef.current !== null) cancelAnimationFrame(wheelRafRef.current);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);

      // Quartic deceleration + gentle spring overshoot settle near t -> 1
      let eased: number;
      if (t < 0.88) {
        const u = t / 0.88;
        eased = (1 - (1 - u) ** 4) * 1.007;
      } else {
        const u = (t - 0.88) / 0.12;
        // Damped spring pull-back from 1.007 -> 1.0
        const settle = Math.cos(u * Math.PI * 1.5) * Math.exp(-3.4 * u);
        eased = 1 + 0.007 * settle;
      }

      const currentAngle = startAngle + totalDelta * eased;
      wheelAngleRef.current = currentAngle;
      setWheelAngle(currentAngle);

      const curSlice = indexAtTopPointer(currentAngle, slots.length);
      if (curSlice !== lastSliceUnderPointer) {
        lastSliceUnderPointer = curSlice;
        playToyTick(t);
      }

      if (t < 1) {
        wheelRafRef.current = requestAnimationFrame(step);
      } else {
        wheelRafRef.current = null;
        wheelAngleRef.current = finalAngle;
        setWheelAngle(finalAngle);
        const landedIdx = indexAtTopPointer(finalAngle, slots.length);
        const landedJob = slots[landedIdx] ?? slots[targetIdx];
        setWheelWinner(landedJob);
        setWheelWinnerIdx(landedIdx);
        setIsSpinning(false);
        playToyWin();
        launchToyConfetti({ originY: 0.34, count: 52 });
        setStatusMessage(`Wheel landed on ${landedJob.title} (${formatJobPay(landedJob)})!`);
      }
    };

    wheelRafRef.current = requestAnimationFrame(step);
  }, [filters.industry, filters.mode, isSpinning, wheelSlots]);

  // ===================== CHARACTER MODE LOGIC =====================
  const rollCharacterJob = useCallback(
    (overrideTone?: CharacterToneId) => {
      const activeTone = overrideTone ?? characterTone;
      const toneDef = CHARACTER_TONES.find((t) => t.id === activeTone);
      const chosenJob = lockCharacterJob
        ? characterProfile.job
        : (() => {
            const candidateFilters: JobFilters =
              filters.industry !== "all" ||
              filters.salaryTier !== "all" ||
              filters.education !== "all" ||
              filters.mode !== "all"
                ? filters
                : { ...DEFAULT_JOB_FILTERS, mode: toneDef?.defaultMode ?? "all" };
            const rolled = rollJobs(candidateFilters, 1, {
              excludeIds: [characterProfile.job.id],
            });
            return rolled.jobs[0] ?? RANDOM_JOBS[Math.floor(Math.random() * RANDOM_JOBS.length)];
          })();

      const nextProfile = buildCharacterProfile(chosenJob, {
        characterName,
        tone: activeTone,
      });
      setCharacterProfile(nextProfile);
      playToyFlip();
      track("random_job_generator_character", {
        tone: activeTone,
        locked_job: lockCharacterJob,
        job_id: chosenJob.id,
      });
      setStatusMessage(
        lockCharacterJob
          ? `Kept ${chosenJob.title} and rolled fresh story hooks.`
          : `Assigned ${chosenJob.title} to ${nextProfile.characterName}.`,
      );
    },
    [characterName, characterProfile.job, characterTone, filters, lockCharacterJob],
  );

  // Live update character name inside opening spark without losing the rolled dossier
  const handleCharacterNameChange = useCallback((value: string) => {
    setCharacterName(value);
    setCharacterProfile((prev) => {
      const cleanName = value.trim().slice(0, 48) || "Your Character";
      const openingSpark =
        cleanName === "Your Character"
          ? `Start the scene mid-shift in a ${prev.workplace.toLowerCase()}: clutching their ${prev.signatureProp.toLowerCase()}, the ${prev.job.title.toLowerCase()} realizes ${prev.hiddenConflict.charAt(0).toLowerCase()}${prev.hiddenConflict.slice(1)}.`
          : `${cleanName} has spent the morning in a ${prev.workplace.toLowerCase()} working as a ${prev.job.title.toLowerCase()}—until, clutching their ${prev.signatureProp.toLowerCase()}, ${cleanName} realizes ${prev.hiddenConflict.charAt(0).toLowerCase()}${prev.hiddenConflict.slice(1)}.`;
      return { ...prev, characterName: cleanName, openingSpark };
    });
  }, []);

  // ===================== SHARE CARD PNG EXPORT =====================
  const exportShareCard = useCallback(
    async (overrideKind?: "spotlight" | "batch" | "character", singleJob?: JobEntry) => {
      if (exportingCard) return;
      setExportingCard(true);
      try {
        const payload =
          overrideKind === "spotlight" && singleJob
            ? ({ kind: "spotlight", job: singleJob, badge: "Random Job Pick" } as const)
            : activeTab === "wheel"
              ? ({ kind: "spotlight", job: wheelWinner, badge: "Wheel Winner · Random Job" } as const)
              : activeTab === "character"
                ? ({ kind: "character", profile: characterProfile } as const)
                : results.length === 1 && results[0]
                  ? ({ kind: "spotlight", job: results[0], badge: "Random Job Pick" } as const)
                  : ({ kind: "batch", jobs: results, filterSummary } as const);

        const blob = await renderJobShareCardBlob(payload);
        if (!blob) {
          setStatusMessage("Unable to render PNG card in this browser.");
          return;
        }
        const filename = buildJobCardFilename(payload);
        triggerPngDownload(blob, filename);
        playToyWin();
        track("random_job_generator_download", { kind: payload.kind });
        setStatusMessage(`Downloaded watermark-free 1080×1350 PNG (${filename}).`);
      } finally {
        setExportingCard(false);
      }
    },
    [activeTab, characterProfile, exportingCard, filterSummary, results, wheelWinner],
  );

  // Spacebar shortcut for tactile arcade feel
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON" || tag === "A") {
        return;
      }
      e.preventDefault();
      if (activeTab === "wheel") {
        spinJobWheel();
      } else if (activeTab === "character") {
        rollCharacterJob();
      } else {
        runBatchRoll(filters, count, { preserveLocks: true });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTab, count, filters, rollCharacterJob, runBatchRoll, spinJobWheel]);

  const activeFiltersCount =
    (filters.mode !== "all" ? 1 : 0) +
    (filters.industry !== "all" ? 1 : 0) +
    (filters.salaryTier !== "all" ? 1 : 0) +
    (filters.education !== "all" ? 1 : 0);

  return (
    <section
      aria-label="Random Job Generator Studio"
      className="max-w-3xl mx-auto px-4 sm:px-6 pb-4"
      data-random-job-studio="true"
    >
      <div className="glass-card p-4 sm:p-6 border border-white/15">
        {/* Top Mode Tabs + Sound Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b border-white/10">
          <div
            role="tablist"
            aria-label="Generator modes"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(
              [
                ["list", "🎲 List (1–20)"],
                ["wheel", "🎡 Spin Wheel"],
                ["character", "🎭 Character Mode"],
              ] as const
            ).map(([tabId, label]) => {
              const selected = activeTab === tabId;
              return (
                <button
                  key={tabId}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-job-tab={tabId}
                  onClick={() => {
                    playToyClick();
                    setActiveTab(tabId);
                  }}
                  className={`toy-press min-h-10 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-extrabold transition-colors ${
                    selected
                      ? "border-[#00e5ff]/75 bg-[#0d2c38] text-[#e0fbff] shadow-[0_0_16px_rgba(0,229,255,0.18)]"
                      : "border-white/15 bg-[#161a2e] text-[#eef2ff] hover:border-white/35"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <ToySoundToggle toolType="random_job_generator" />
        </div>

        {/* Universal Filter Deck (applies cleanly to List, Wheel & Character Mode) */}
        <div className="mt-4 space-y-3" data-job-filters="true">
          {/* Career Style Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ["all", "All Jobs", RANDOM_JOBS.length],
                ["real", "Real Careers", RANDOM_JOBS.filter((j) => j.mode === "real").length],
                ["quirky", "Unusual Real", RANDOM_JOBS.filter((j) => j.mode === "quirky").length],
                ["fantasy", "Fantasy & Sci-Fi", RANDOM_JOBS.filter((j) => j.mode === "fantasy").length],
              ] as const
            ).map(([modeId, label, total]) => {
              const active = filters.mode === modeId;
              return (
                <button
                  key={modeId}
                  type="button"
                  data-job-mode={modeId}
                  aria-pressed={active}
                  onClick={() => updateFilter({ mode: modeId as JobMode })}
                  className={`toy-press inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "border-[#00e5ff]/75 bg-[#0d2c38] text-[#e0fbff]"
                      : "border-white/15 bg-[#14182b] text-[#dbe4ff] hover:border-white/35"
                  }`}
                >
                  <span>{label}</span>
                  <span className="font-mono text-[11px] tabular-nums opacity-85">{total}</span>
                </button>
              );
            })}
          </div>

          {/* Dropdown Filters: Industry, US Salary Band, Education */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <label className="block text-left">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-200 mb-1">
                Industry
              </span>
              <select
                aria-label="Filter by industry"
                data-filter-industry="true"
                value={filters.industry}
                onChange={(e) => updateFilter({ industry: e.target.value as JobIndustryId | "all" })}
                className="w-full min-h-10 rounded-xl border border-white/20 bg-[#121528] px-3 py-2 text-sm font-medium text-[#f1f5ff] focus:border-[#00e5ff] focus:outline-none"
              >
                <option value="all">All Industries ({JOB_INDUSTRIES.length})</option>
                {JOB_INDUSTRIES.map((ind) => (
                  <option key={ind.id} value={ind.id}>
                    {ind.emoji} {ind.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-left">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-200 mb-1">
                US Median Pay
              </span>
              <select
                aria-label="Filter by US median pay (BLS)"
                data-filter-salary="true"
                value={filters.salaryTier}
                onChange={(e) =>
                  updateFilter({ salaryTier: e.target.value as SalaryTierId | "all" })
                }
                className="w-full min-h-10 rounded-xl border border-white/20 bg-[#121528] px-3 py-2 text-sm font-medium text-[#f1f5ff] focus:border-[#00e5ff] focus:outline-none"
              >
                <option value="all">Any Pay (incl. no data)</option>
                {SALARY_TIERS.map((tier) => (
                  <option key={tier.id} value={tier.id}>
                    {tier.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-left">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-200 mb-1">
                Education Level
              </span>
              <select
                aria-label="Filter by education level"
                data-filter-education="true"
                value={filters.education}
                onChange={(e) =>
                  updateFilter({ education: e.target.value as EducationLevelId | "all" })
                }
                className="w-full min-h-10 rounded-xl border border-white/20 bg-[#121528] px-3 py-2 text-sm font-medium text-[#f1f5ff] focus:border-[#00e5ff] focus:outline-none"
              >
                <option value="all">Any Education</option>
                {EDUCATION_LEVELS.map((ed) => (
                  <option key={ed.id} value={ed.id}>
                    {ed.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Pool status & Reset */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
            <span className="tabular-nums font-semibold" data-matching-pool-count={matchingPool.length}>
              <span className="text-[#00e5ff] font-extrabold">{matchingPool.length}</span>{" "}
              {matchingPool.length === 1 ? "job matches" : "jobs match"} · {filterSummary}
            </span>
            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                data-reset-filters="true"
                className="toy-press rounded-lg border border-white/20 bg-[#181d34] px-2.5 py-1 text-xs font-bold text-[#e0fbff] hover:border-[#00e5ff]/60"
              >
                Reset filters ({activeFiltersCount})
              </button>
            )}
          </div>
        </div>

        {/* ===================== TAB 1: LIST & BATCH (1–20 JOBS) ===================== */}
        {activeTab === "list" && (
          <div className="mt-5 space-y-4" data-panel="list">
            {/* Count + Primary Roll CTA Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#0d1022] p-3 sm:p-3.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-slate-200 mr-1">Count:</span>
                {QUICK_COUNTS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    data-count-preset={n}
                    aria-pressed={count === n}
                    onClick={() => {
                      playToyClick();
                      setCount(n);
                      runBatchRoll(filters, n, { preserveLocks: true, silent: true });
                    }}
                    className={`toy-press min-h-9 min-w-9 rounded-lg border px-2.5 text-xs font-extrabold tabular-nums transition-colors ${
                      count === n
                        ? "border-[#00e5ff]/75 bg-[#0d2c38] text-[#e0fbff]"
                        : "border-white/15 bg-[#161a2e] text-[#eef2ff] hover:border-white/35"
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <div className="inline-flex items-center rounded-lg border border-white/15 bg-[#161a2e]">
                  <button
                    type="button"
                    aria-label="Decrease job count"
                    onClick={() => {
                      const next = clampBatchCount(count - 1);
                      setCount(next);
                      runBatchRoll(filters, next, { preserveLocks: true, silent: true });
                    }}
                    className="min-h-9 w-8 text-sm font-extrabold text-[#eef2ff] hover:text-[#00e5ff]"
                  >
                    −
                  </button>
                  <span
                    className="min-w-7 text-center font-mono text-xs font-bold tabular-nums text-[#e0fbff]"
                    data-current-count={count}
                  >
                    {count}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase job count"
                    onClick={() => {
                      const next = clampBatchCount(count + 1);
                      setCount(next);
                      runBatchRoll(filters, next, { preserveLocks: true, silent: true });
                    }}
                    className="min-h-9 w-8 text-sm font-extrabold text-[#eef2ff] hover:text-[#00e5ff]"
                  >
                    +
                  </button>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={noRepeats}
                  onChange={(e) => setNoRepeats(e.target.checked)}
                  className="h-4 w-4 accent-[#00e5ff] rounded"
                />
                <span>No repeats</span>
              </label>
            </div>

            {/* Action Buttons Bar */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                data-roll-jobs-btn="true"
                onClick={() => runBatchRoll(filters, count, { preserveLocks: true })}
                className="toy-press flex-1 sm:flex-none inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#00e5ff] px-5 py-2.5 text-sm sm:text-base font-extrabold text-[#08080f] shadow-[0_0_24px_rgba(0,229,255,0.28)] hover:bg-[#38ecff]"
              >
                <span aria-hidden="true">🎲</span>
                <span>Roll {count === 1 ? "1 Random Job" : `${count} Random Jobs`}</span>
              </button>

              <button
                type="button"
                data-copy-list-btn="true"
                disabled={results.length === 0}
                onClick={() => copyText(formatJobListPlainText(results), "list", `${results.length} jobs`)}
                className="toy-press inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-[#161a2e] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#eef2ff] hover:border-[#00e5ff]/60 disabled:opacity-50"
              >
                <span aria-hidden="true">{copiedId === "list" ? "✓" : "📋"}</span>
                <span>{copiedId === "list" ? "Copied List" : "Copy List"}</span>
              </button>

              <button
                type="button"
                data-export-png-btn="true"
                disabled={results.length === 0 || exportingCard}
                onClick={() => exportShareCard()}
                className="toy-press inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl border border-[#00e5ff]/45 bg-[#0e2636] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#e0fbff] hover:border-[#00e5ff] disabled:opacity-50"
              >
                <span aria-hidden="true">🖼️</span>
                <span>{exportingCard ? "Rendering…" : "Export PNG Card"}</span>
              </button>
            </div>

            {/* Results Grid */}
            <div className="space-y-2.5 min-h-[260px]" data-job-results-list="true" data-roll-seq={rollCount}>
              {results.length === 0 ? (
                <div className="rounded-2xl border border-white/15 bg-[#0f1326] p-6 text-center space-y-3">
                  <p className="text-sm font-bold text-[#f1f5ff]">
                    No careers match that exact combination of industry, salary band, and education.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="toy-press inline-flex min-h-10 items-center rounded-xl bg-[#00e5ff] px-4 py-2 text-xs font-extrabold text-[#08080f]"
                  >
                    Reset Filters &amp; Roll Again
                  </button>
                </div>
              ) : (
                results.map((job, idx) => {
                  const ind = getIndustryMeta(job.industry);
                  const edu = getEducationMeta(job.education);
                  const isLocked = lockedIds.includes(job.id);
                  return (
                    <article
                      key={`${job.id}-${idx}`}
                      data-job-card={job.id}
                      className={`rounded-2xl border p-4 transition-colors ${
                        isLocked
                          ? "border-[#ffe234]/65 bg-[#19192c]"
                          : "border-white/12 bg-[#101428] hover:border-white/25"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <span
                            aria-hidden="true"
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl"
                            style={{
                              background: `${ind.accent}1f`,
                              border: `1px solid ${ind.accent}55`,
                            }}
                          >
                            {job.emoji}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="text-base sm:text-lg font-extrabold text-[#f8fafc] leading-snug">
                                {job.title}
                              </h2>
                              {job.mode === "quirky" && (
                                <span className="rounded-full border border-sky-300/40 bg-[#0d273b] px-2 py-0.5 text-[11px] font-bold text-[#bae6fd]">
                                  Unusual Real
                                </span>
                              )}
                              {job.mode === "fantasy" && (
                                <span className="rounded-full border border-fuchsia-300/40 bg-[#2d133c] px-2 py-0.5 text-[11px] font-bold text-[#f5d0fe]">
                                  Fantasy / Sci-Fi
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-sm text-slate-200 leading-relaxed">
                              {job.summary}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Metadata Badges + Per-Card Actions */}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/10">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className="inline-flex items-center rounded-lg border border-emerald-400/35 bg-[#0b2724] px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-[#a7f3d0]"
                            title={job.pay ? `BLS occupation: ${job.pay.occupation} (SOC ${job.pay.soc}), ${BLS_PAY_SOURCE.period}` : "No official BLS pay figure for this job"}
                          >
                            💵 {formatJobPay(job)}
                          </span>
                          <span className="inline-flex items-center rounded-lg border border-indigo-300/30 bg-[#1a1f3c] px-2.5 py-1 text-xs font-semibold text-[#e0e7ff]">
                            🎓 {edu.shortLabel}
                          </span>
                          <span className="inline-flex items-center rounded-lg border border-white/15 bg-[#161a2e] px-2.5 py-1 text-xs font-semibold text-slate-200">
                            {ind.emoji} {ind.shortLabel}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleLock(job.id)}
                            aria-pressed={isLocked}
                            title={isLocked ? "Unlock card" : "Lock card on next roll"}
                            className={`toy-press min-h-8 rounded-lg border px-2.5 py-1 text-xs font-bold ${
                              isLocked
                                ? "border-[#ffe234]/75 bg-[#332b0d] text-[#fef08a]"
                                : "border-white/15 bg-[#161a2e] text-slate-200 hover:border-white/35"
                            }`}
                          >
                            {isLocked ? "📌 Locked" : "📌 Lock"}
                          </button>
                          <button
                            type="button"
                            onClick={() => rerollSingleCard(idx)}
                            title="Re-roll just this job"
                            className="toy-press min-h-8 rounded-lg border border-white/15 bg-[#161a2e] px-2.5 py-1 text-xs font-bold text-slate-200 hover:border-[#00e5ff]/60"
                          >
                            ↻ Swap
                          </button>
                          <button
                            type="button"
                            onClick={() => sendToCharacterMode(job)}
                            title="Build a character dossier with this job"
                            className="toy-press min-h-8 rounded-lg border border-white/15 bg-[#161a2e] px-2.5 py-1 text-xs font-bold text-[#e0fbff] hover:border-[#00e5ff]/60"
                          >
                            🎭 Character
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              copyText(
                                `${job.title} (${formatJobPay(job)} · ${edu.shortLabel}) — ${job.summary}`,
                                job.id,
                                job.title,
                              )
                            }
                            className="toy-press min-h-8 rounded-lg border border-white/15 bg-[#161a2e] px-2.5 py-1 text-xs font-bold text-slate-200 hover:border-white/35"
                          >
                            {copiedId === job.id ? "✓ Copied" : "Copy"}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ===================== TAB 2: SPIN WHEEL MODE ===================== */}
        {activeTab === "wheel" && (
          <div className="mt-5 space-y-5" data-panel="wheel">
            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,320px)_1fr] gap-5 items-center">
              {/* Wheel Canvas Container */}
              <div className="relative mx-auto flex flex-col items-center">
                {/* 12 o'clock pointer triangle */}
                <div
                  aria-hidden="true"
                  className="z-10 -mb-3 h-0 w-0 border-l-[14px] border-r-[14px] border-t-[24px] border-l-transparent border-r-transparent border-t-[#ffe234] drop-shadow-[0_2px_8px_rgba(255,226,52,0.55)]"
                />
                <canvas
                  ref={wheelCanvasRef}
                  width={520}
                  height={520}
                  data-job-wheel-canvas="true"
                  onClick={spinJobWheel}
                  role="img"
                  aria-label={`Interactive random job wheel with ${wheelSlots.length} careers`}
                  className="w-[290px] h-[290px] sm:w-[320px] sm:h-[320px] max-w-full cursor-pointer select-none rounded-full"
                />
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    data-spin-wheel-btn="true"
                    disabled={isSpinning}
                    onClick={spinJobWheel}
                    className="toy-press inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#00e5ff] px-5 py-2.5 text-sm font-extrabold text-[#08080f] shadow-[0_0_24px_rgba(0,229,255,0.28)] hover:bg-[#38ecff] disabled:opacity-60"
                  >
                    <span aria-hidden="true">🎡</span>
                    <span>{isSpinning ? "Spinning…" : "Spin Job Wheel"}</span>
                  </button>
                  <button
                    type="button"
                    data-shuffle-wheel-btn="true"
                    disabled={isSpinning}
                    onClick={shuffleWheelSlices}
                    className="toy-press inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-white/20 bg-[#161a2e] px-3.5 py-2.5 text-xs font-bold text-[#eef2ff] hover:border-[#00e5ff]/60 disabled:opacity-60"
                  >
                    <span>↻ New Slices</span>
                  </button>
                </div>
              </div>

              {/* Reserved-height Winner Spotlight Card (0 CLS) */}
              <div
                data-wheel-winner-card="true"
                className="min-h-[260px] flex flex-col justify-between rounded-2xl border border-[#00e5ff]/40 bg-[#0f152a] p-5"
              >
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#00e5ff]">
                    {isSpinning
                      ? "Wheel in Motion…"
                      : wheelWinnerIdx !== null
                        ? "🎉 Landed Career"
                        : "Ready to Spin"}
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#00e5ff]/40 bg-[#0d2c38] text-3xl"
                    >
                      {wheelWinner.emoji}
                    </span>
                    <div className="min-w-0">
                      <h2
                        className="text-xl sm:text-2xl font-extrabold text-[#f8fafc] leading-tight"
                        data-wheel-winner-title="true"
                      >
                        {wheelWinner.title}
                      </h2>
                      <p className="mt-1 font-mono text-sm font-bold tabular-nums text-[#a7f3d0]">
                        {formatJobPay(wheelWinner)}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-slate-200 leading-relaxed">
                    {wheelWinner.summary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
                    <span className="rounded-lg border border-indigo-300/30 bg-[#1a1f3c] px-2.5 py-1 font-semibold text-[#e0e7ff]">
                      🎓 {getEducationMeta(wheelWinner.education).label}
                    </span>
                    <span className="rounded-lg border border-white/15 bg-[#161a2e] px-2.5 py-1 font-semibold text-slate-200">
                      {getIndustryMeta(wheelWinner.industry).emoji}{" "}
                      {getIndustryMeta(wheelWinner.industry).label}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => sendToCharacterMode(wheelWinner)}
                    className="toy-press min-h-10 rounded-xl border border-white/20 bg-[#161a2e] px-3.5 py-2 text-xs font-bold text-[#e0fbff] hover:border-[#00e5ff]/60"
                  >
                    🎭 Use for Character
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        `${wheelWinner.title} (${formatJobPay(wheelWinner)}) — ${wheelWinner.summary}`,
                        "wheel",
                        wheelWinner.title,
                      )
                    }
                    className="toy-press min-h-10 rounded-xl border border-white/20 bg-[#161a2e] px-3.5 py-2 text-xs font-bold text-[#eef2ff] hover:border-white/40"
                  >
                    {copiedId === "wheel" ? "✓ Copied" : "📋 Copy"}
                  </button>
                  <button
                    type="button"
                    disabled={exportingCard}
                    onClick={() => exportShareCard("spotlight", wheelWinner)}
                    className="toy-press min-h-10 rounded-xl border border-[#00e5ff]/45 bg-[#0e2636] px-3.5 py-2 text-xs font-bold text-[#e0fbff] hover:border-[#00e5ff]"
                  >
                    🖼️ PNG Card
                  </button>
                </div>
              </div>
            </div>

            {/* Compact Slice Roster */}
            <div className="rounded-xl border border-white/10 bg-[#0d1022] p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-2">
                Current {wheelSlots.length} Jobs on the Wheel
              </p>
              <div className="flex flex-wrap gap-1.5">
                {wheelSlots.map((slot, i) => (
                  <span
                    key={slot.id}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold ${
                      wheelWinnerIdx === i
                        ? "border-[#00e5ff] bg-[#0d2c38] text-[#e0fbff]"
                        : "border-white/12 bg-[#161a2e] text-slate-200"
                    }`}
                  >
                    <span aria-hidden="true">{slot.emoji}</span>
                    <span>{slot.title}</span>
                    <span className="font-mono text-[10px] tabular-nums text-[#a7f3d0]">
                      {formatJobPayCompact(slot)}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===================== TAB 3: CHARACTER MODE (WRITING DOSSIER) ===================== */}
        {activeTab === "character" && (
          <div className="mt-5 space-y-4" data-panel="character">
            {/* Character Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-white/12 bg-[#0d1022] p-4">
              <label className="block text-left">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-200 mb-1">
                  Character Name (Optional)
                </span>
                <input
                  type="text"
                  maxLength={48}
                  value={characterName}
                  onChange={(e) => handleCharacterNameChange(e.target.value)}
                  placeholder="e.g. Maya Vance, Captain Rowan…"
                  data-character-name-input="true"
                  className="w-full min-h-10 rounded-xl border border-white/20 bg-[#121528] px-3 py-2 text-sm text-[#f1f5ff] placeholder:text-slate-400 focus:border-[#00e5ff] focus:outline-none"
                />
              </label>

              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-200 mb-1">
                  Story Tone &amp; Genre
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {CHARACTER_TONES.map((t) => {
                    const active = characterTone === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        aria-pressed={active}
                        data-character-tone={t.id}
                        onClick={() => {
                          playToyClick();
                          setCharacterTone(t.id);
                          rollCharacterJob(t.id);
                        }}
                        className={`toy-press min-h-9 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                          active
                            ? "border-[#00e5ff]/75 bg-[#0d2c38] text-[#e0fbff]"
                            : "border-white/15 bg-[#161a2e] text-slate-200 hover:border-white/35"
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Character Action Row */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                data-roll-character-btn="true"
                onClick={() => rollCharacterJob()}
                className="toy-press flex-1 sm:flex-none inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#00e5ff] px-5 py-2.5 text-sm sm:text-base font-extrabold text-[#08080f] shadow-[0_0_24px_rgba(0,229,255,0.28)] hover:bg-[#38ecff]"
              >
                <span aria-hidden="true">🎭</span>
                <span>
                  {lockCharacterJob ? "Reroll Story Hooks" : "Assign Random Character Job"}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={lockCharacterJob}
                onClick={() => {
                  playToyClick();
                  setLockCharacterJob((v) => !v);
                }}
                className={`toy-press inline-flex min-h-12 items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
                  lockCharacterJob
                    ? "border-[#ffe234]/75 bg-[#332b0d] text-[#fef08a]"
                    : "border-white/20 bg-[#161a2e] text-[#eef2ff] hover:border-white/40"
                }`}
              >
                {lockCharacterJob ? "📌 Job Locked" : "📌 Keep This Job"}
              </button>

              <button
                type="button"
                data-copy-character-btn="true"
                onClick={() =>
                  copyText(
                    formatCharacterSheetPlainText(characterProfile),
                    "character",
                    "character occupation dossier",
                  )
                }
                className="toy-press inline-flex min-h-12 items-center gap-1.5 rounded-xl border border-white/20 bg-[#161a2e] px-3.5 py-2.5 text-xs font-bold text-[#eef2ff] hover:border-[#00e5ff]/60"
              >
                {copiedId === "character" ? "✓ Copied Sheet" : "📋 Copy Sheet"}
              </button>

              <button
                type="button"
                disabled={exportingCard}
                onClick={() => exportShareCard("character")}
                className="toy-press inline-flex min-h-12 items-center gap-1.5 rounded-xl border border-[#00e5ff]/45 bg-[#0e2636] px-3.5 py-2.5 text-xs font-bold text-[#e0fbff] hover:border-[#00e5ff]"
              >
                🖼️ Export Character PNG
              </button>
            </div>

            {/* Character Occupation Dossier Card */}
            <article
              data-character-dossier="true"
              className="rounded-2xl border border-[#00e5ff]/35 bg-[#101428] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-white/10">
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#00e5ff]/40 bg-[#0d2c38] text-3xl"
                  >
                    {characterProfile.job.emoji}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#00e5ff]">
                      {characterProfile.characterName} · Occupation Dossier
                    </p>
                    <h2 className="mt-0.5 text-xl sm:text-2xl font-extrabold text-[#f8fafc] leading-tight">
                      {characterProfile.job.title}
                    </h2>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center rounded-lg border border-emerald-400/35 bg-[#0b2724] px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-[#a7f3d0]">
                    💵 {formatJobPay(characterProfile.job)}
                  </span>
                  <span className="inline-flex items-center rounded-lg border border-indigo-300/30 bg-[#1a1f3c] px-2.5 py-1 text-xs font-semibold text-[#e0e7ff]">
                    🎓 {getEducationMeta(characterProfile.job.education).shortLabel}
                  </span>
                </div>
              </div>

              <p className="text-sm text-[#eef2ff] leading-relaxed">
                <strong className="text-[#00e5ff]">Day-to-Day Role:</strong>{" "}
                {characterProfile.job.summary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-[#0b0e1e] p-3.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-200">
                    Career Tenure
                  </p>
                  <p className="mt-1 text-sm text-slate-200">{characterProfile.experienceLevel}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0b0e1e] p-3.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-200">
                    Workplace Setting
                  </p>
                  <p className="mt-1 text-sm text-slate-200">{characterProfile.workplace}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0b0e1e] p-3.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-200">
                    Signature Prop
                  </p>
                  <p className="mt-1 text-sm text-slate-200">{characterProfile.signatureProp}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0b0e1e] p-3.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-200">
                    Workplace Quirk
                  </p>
                  <p className="mt-1 text-sm text-slate-200">{characterProfile.workQuirk}</p>
                </div>
              </div>

              <div className="rounded-xl border border-pink-400/35 bg-[#241127] p-3.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#fbcfe8]">
                  Hidden Career Conflict
                </p>
                <p className="mt-1 text-sm font-medium text-[#fdf2f8]">
                  {characterProfile.hiddenConflict}
                </p>
              </div>

              <div className="rounded-xl border border-[#00e5ff]/35 bg-[#0b2230] p-3.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#a5f3fc]">
                  Scene Opening Spark
                </p>
                <p className="mt-1 text-sm italic text-[#ecfeff] leading-relaxed">
                  &ldquo;{characterProfile.openingSpark}&rdquo;
                </p>
              </div>
            </article>
          </div>
        )}

        {/* Live Status & Salary Benchmark Disclaimer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10 text-xs text-slate-300">
          <p role="status" aria-live="polite" className="min-w-0">
            {statusMessage}
          </p>
          <p className="text-[11px] text-slate-300" data-pay-source="true">
            {JOB_PAY_SOURCE_NOTE}{" "}
            <a href={BLS_PAY_SOURCE.url} target="_blank" rel="noopener noreferrer" className="underline">
              Source
            </a>
          </p>
        </div>
      </div>

      {/* Seamless 3-card native SSR Play Next bar */}
      <ToyPlayNextBar
        from="/random-job-generator"
        toolType="random_job_generator"
        items={TOY_PLAY_NEXT["/random-job-generator"]}
      />
    </section>
  );
}
