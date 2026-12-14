"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Topic } from "@/data/types";
import { trackSpeech, speechErrorCode, speechQaSession } from "@/lib/speech/telemetry";
import type { SpeechEvent } from "@/lib/speech/events";
import { practiceFetch, PracticeRequestError } from "@/lib/speech/client";
import { SPEECH_EXPOSURE_VERSION, speechEntrySource } from "@/lib/speech/exposure";
import { recordingToWav } from "@/lib/speech/audio";
import { observeVisibleAction } from "@/lib/speech/visibleAction";
import { MicrophoneRequest } from "@/lib/speech/microphoneRequest";
import { isSpeechWarmup, SPEECH_WARMUP_TOPIC } from "@/lib/speech/warmup";
import SpeechPlanLink from "./SpeechPlanLink";
import SpeechStartReasons from "./SpeechStartReasons";
import SpeechFeedbackResult, { type SpeechResult } from "./SpeechFeedbackResult";
import SpeechRoundSteps from "./SpeechRoundSteps";
import { transferInstructions } from "@/lib/speech/nextRound";
import type { SpeechFocus } from "@/lib/speech/schema";
import { speechPurpose, type SpeechPurpose } from "@/lib/speech/purpose";
import { rememberCheckoutIntent } from "@/lib/speech/checkoutIntent";
import SpeechPurposeChoice from "./SpeechPurposeChoice";

type Stage =
  | "ready"
  | "permission"
  | "recording"
  | "recorded"
  | "transcribing"
  | "review"
  | "analyzing"
  | "complete";
type Result = SpeechResult;
const typedWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
const button =
  "min-h-11 rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)]";
const primary = `${button} bg-[var(--neon-cyan)] text-black`;
export default function SpeechCoach({
  topic,
  topics,
  onTopicChange,
  contentSource,
  visible,
  initialPrevious,
  fromTimer = false,
  carriedGoal,
  returnTrial = false,
}: {
  topic: Topic;
  topics: Topic[];
  onTopicChange: (topic: Topic) => void;
  contentSource: string;
  visible: boolean;
  initialPrevious?: SpeechResult;
  fromTimer?: boolean;
  carriedGoal?: { sourceId: string; target: SpeechFocus; purpose?: SpeechPurpose };
  returnTrial?: boolean;
}) {
  const [stage, setStage] = useState<Stage>("ready");
  const [seconds, setSeconds] = useState(0);
  const [target, setTarget] = useState(initialPrevious?.feedback.drill ? 20 : 60);
  const [error, setError] = useState("");
  const [blob, setBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [previous, setPrevious] = useState<Result | null>(initialPrevious ?? null);
  const [selectedPurpose, setSelectedPurpose] = useState<SpeechPurpose>("unspecified");
  const purpose = speechPurpose(previous ? previous.purpose : carriedGoal ? carriedGoal.purpose : selectedPurpose);
  const [id, setId] = useState("");
  const [reviewFirst, setReviewFirst] = useState(false);
  const [correcting, setCorrecting] = useState(false);
  const [quotaHit, setQuotaHit] = useState<false | "quota" | "daily">(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const mounted = useRef(true);
  const microphoneRequest = useRef(new MicrophoneRequest());
  const started = useRef(0);
  const urls = useRef<string[]>([]);
  const busy = useRef(false);
  const inputMethod = useRef<"microphone" | "upload" | "typed">("microphone");
  const [typing, setTyping] = useState(false);
  const [typedText, setTypedText] = useState("");
  const typedInput = useRef<HTMLTextAreaElement>(null);
  const [beganAttempt, setBeganAttempt] = useState(false);
  const beganAttemptGuard = useRef(false);
  const originalTranscript = useRef("");
  const resultPanel = useRef<HTMLDivElement>(null);
  const feedbackButton = useRef<HTMLButtonElement>(null);
  const transcriptInput = useRef<HTMLTextAreaElement>(null);
  const recordButton = useRef<HTMLButtonElement>(null);
  const uploadInput = useRef<HTMLInputElement>(null);
  const recordingNotice = useRef<HTMLDivElement>(null);
  const focusUpload = useRef(false);
  const seenControls = useRef(new Set<number>());
  const warmup = isSpeechWarmup(topic);
  const warmupButton = useRef<HTMLButtonElement>(null);
  const warmupSeen = useRef(false);
  const [warmupOriginal, setWarmupOriginal] = useState<Topic | null>(null);
  const warmupOriginalTarget = useRef(60);
  useEffect(() => {
    if (!visible || stage !== "ready" || previous || carriedGoal || beganAttempt || warmup || warmupSeen.current || !warmupButton.current) return;
    return observeVisibleAction(warmupButton.current, () => {
      warmupSeen.current = true;
      trackSpeech("speech_warmup_offer_view", { content_source: contentSource, attempt: 1 });
    });
  }, [visible, stage, previous, warmup, contentSource, carriedGoal, beganAttempt]);
  useEffect(() => {
    if (!visible || stage !== "ready") return;
    // The lazy coach can mount after the entry has already scrolled its loader.
    // Wait until parent effects finish, then reveal the actual next action.
    const frame = requestAnimationFrame(() => {
      const next = focusUpload.current ? uploadInput.current : error ? recordingNotice.current : recordButton.current;
      focusUpload.current = false;
      next?.focus({ preventScroll: true });
      next?.scrollIntoView({ block: "center", behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [visible, stage, error, warmup]);
  useEffect(() => {
    const input = uploadInput.current;
    if (stage !== "ready" || !input) return;
    const cancel = () => trackSpeech("speech_upload_cancel", {
      content_source: contentSource, attempt: previous ? 2 : 1, input_method: "upload",
    });
    input.addEventListener("cancel", cancel);
    return () => input.removeEventListener("cancel", cancel);
  }, [stage, previous, contentSource]);
  useEffect(() => {
    const attempt = previous ? 2 : 1;
    if (!visible || stage !== "ready" || !recordButton.current || seenControls.current.has(attempt)) return;
    return observeVisibleAction(recordButton.current, () => {
      seenControls.current.add(attempt);
      trackSpeech("speech_record_controls_view", { content_source: contentSource, attempt });
      if (!previous) trackSpeech("speech_start_v2_view", { content_source: contentSource, attempt: 1 });
      if (!previous) trackSpeech("speech_task_start_view", { content_source: contentSource, attempt: 1 });
    });
  }, [visible, stage, previous, contentSource]);
  useEffect(() => {
    if (!visible) return;
    const frame = requestAnimationFrame(() => {
      if (stage === "recorded") {
        feedbackButton.current?.focus({ preventScroll: true });
        feedbackButton.current?.scrollIntoView({ block: "center", behavior: "instant" });
      } else if (stage === "review") {
        transcriptInput.current?.focus({ preventScroll: true });
        transcriptInput.current?.scrollIntoView({ block: "center", behavior: "instant" });
      } else if (stage === "complete") {
        resultPanel.current?.querySelector<HTMLElement>("h4")?.focus({ preventScroll: true });
        resultPanel.current?.scrollIntoView({ block: "start", behavior: "instant" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [visible, stage]);
  const emit = (
    event: SpeechEvent,
    extra: Partial<Parameters<typeof trackSpeech>[1]> = {},
  ) => {
    const properties = {
      content_source: contentSource,
      attempt: previous ? 2 : 1,
      input_method: inputMethod.current,
      purpose,
      ...extra,
    };
    trackSpeech(event, properties);
    if (warmup && !previous) {
      const derived = {
        speech_first_attempt_start: "speech_warmup_begin",
        speech_audio_ready: "speech_warmup_audio_ready",
        speech_feedback_v5_request: "speech_warmup_submit",
      } as const;
      const warmupEvent = derived[event as keyof typeof derived];
      if (warmupEvent) trackSpeech(warmupEvent, properties);
    }
    if (fromTimer && !previous && !warmup) {
      const derived = {
        speech_first_attempt_start: "speech_timer_attempt_start",
        speech_audio_ready: "speech_timer_audio_ready",
        speech_feedback_v5_request: "speech_timer_submit",
      } as const;
      const timerEvent = derived[event as keyof typeof derived];
      if (timerEvent) trackSpeech(timerEvent, properties);
    }
  };
  function beginAttempt() {
    if (beganAttemptGuard.current) return;
    beganAttemptGuard.current = true;
    setBeganAttempt(true);
    emit(previous ? "speech_retry_attempt_start" : "speech_first_attempt_start");
    if (!previous) emit("speech_start_v2_begin");
    if (!previous) emit("speech_task_start_begin");
    if (returnTrial) emit("speech_return_trial_begin");
    if (carriedGoal && !previous) emit("speech_round_transfer_begin");
  }
  const stop = () => {
    if (recorder.current?.state === "recording") recorder.current.stop();
    stream.current?.getTracks().forEach((t) => t.stop());
    if (timer.current) clearInterval(timer.current);
  };
  function cancelMicrophone(reason: "choose_upload" | "panel_hidden" | "tab_hidden") {
    if (!microphoneRequest.current.cancel()) return;
    busy.current = false;
    if (mounted.current) {
      setStage("ready");
      if (reason === "choose_upload") focusUpload.current = true;
      emit("speech_permission_cancel", { reason });
    }
  }
  const cancelPendingMicrophone = useRef(cancelMicrophone);
  useEffect(() => { cancelPendingMicrophone.current = cancelMicrophone; });
  useEffect(() => {
    mounted.current = true;
    const recordingUrls = urls.current;
    const requests = microphoneRequest.current;
    const hide = () => {
      if (document.hidden) {
        cancelPendingMicrophone.current("tab_hidden");
        stop();
      }
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      mounted.current = false;
      requests.cancel();
      stop();
      recordingUrls.forEach(URL.revokeObjectURL);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  useEffect(() => {
    if (!visible) {
      cancelPendingMicrophone.current("panel_hidden");
      stop();
    }
  }, [visible]);
  async function start() {
    if (busy.current) return;
    inputMethod.current = "microphone";
    beginAttempt();
    emit("speech_record_request");
    busy.current = true;
    setError("");
    setStage("permission");
    const ticket = microphoneRequest.current.begin();
    try {
      if (
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === "undefined"
      )
        throw new Error(
          "Recording is unavailable in this browser. Upload an existing audio file below, or try a recent Safari or Chrome.",
        );
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current || !microphoneRequest.current.owns(ticket)) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = media;
      const mime = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find(
        (type) => MediaRecorder.isTypeSupported(type),
      );
      const recording = new MediaRecorder(
        media,
        mime ? { mimeType: mime } : undefined,
      );
      const chunks: Blob[] = [];
      recorder.current = recording;
      recording.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      recording.onerror = () => {
        emit("speech_record_error", { error_code: "recording_interrupted" });
        stop();
        if (mounted.current) {
          setError(
            "Recording was interrupted. Please check your microphone and try again.",
          );
          setStage("ready");
        }
      };
      recording.onstop = () => {
        media.getTracks().forEach((t) => t.stop());
        if (timer.current) clearInterval(timer.current);
        if (!mounted.current) return;
        const file = new Blob(chunks, { type: recording.mimeType });
        if (!file.size) {
          emit("speech_record_error", { error_code: "empty_audio" });
          setStage("ready");
          setError("No audio was captured. Please try again.");
          return;
        }
        const url = URL.createObjectURL(file);
        urls.current.push(url);
        setBlob(file);
        setAudioUrl(url);
        setId(crypto.randomUUID());
        setSeconds(Math.round((performance.now() - started.current) / 1000));
        setStage("recorded");
        const duration = Math.round((performance.now() - started.current) / 1000);
        emit("speech_record_complete", { duration_seconds: duration });
        emit("speech_audio_ready", { duration_seconds: duration });
      };
      recording.start(250);
      started.current = performance.now();
      setSeconds(0);
      setStage("recording");
      emit("speech_record_start");
      if (previous?.feedback.drill) emit("speech_short_practice_start");
      // Stop slightly before two minutes to allow for container padding.
      timer.current = setInterval(() => {
        const elapsed = (performance.now() - started.current) / 1000;
        setSeconds(Math.floor(elapsed));
        if (elapsed >= 119) stop();
      }, 200);
    } catch (e) {
      if (!mounted.current || !microphoneRequest.current.owns(ticket)) return;
      stream.current?.getTracks().forEach((t) => t.stop());
      if (mounted.current) {
        setStage("ready");
        setError(
          e instanceof DOMException && e.name === "NotAllowedError"
            ? "Microphone access was not granted. Allow microphone access for this site in your browser’s site settings, then try again. Or upload an existing recording below — no microphone permission needed."
            : e instanceof DOMException && e.name === "NotFoundError"
              ? "No microphone was found. Connect one or upload an existing recording below. Your topics and timer are still available."
              : e instanceof DOMException && e.name === "NotReadableError"
                ? "Your microphone is busy or unavailable. Close other recording apps, or upload an existing recording."
                : e instanceof Error
                  ? e.message
                  : "Could not start recording.",
        );
        emit("speech_record_error", { error_code: speechErrorCode(e) });
      }
    } finally {
      if (microphoneRequest.current.owns(ticket)) {
        microphoneRequest.current.finish(ticket);
        busy.current = false;
      }
    }
  }
  async function transcribe() {
    if (!blob || busy.current) return;
    busy.current = true;
    setError("");
    setQuotaHit(false);
    setStage("transcribing");
    const requestedAt = performance.now();
    emit("speech_feedback_v5_request");
    emit("speech_transcribe_start", { duration_seconds: seconds });
    try {
      let data;
      try {
        const audio = await recordingToWav(blob);
        data = await practiceFetch("transcribe", {
          id, topic: topic.text, previousId: previous?.id ?? null, audio,
          practiceMode: previous?.feedback.drill ? "focused" : "full", qa: speechQaSession(), purpose,
          ...(!previous && carriedGoal ? { goalSourceId: carriedGoal.sourceId } : {}),
          exposureVersion: SPEECH_EXPOSURE_VERSION, entrySource: speechEntrySource(contentSource) ?? "unknown",
        });
      } catch (e) {
        emit("speech_transcribe_error", { error_code: speechErrorCode(e), elapsed_ms: Math.round(performance.now() - requestedAt) });
        if (e instanceof PracticeRequestError && (e.status === 402 || e.status === 429)) { emit("speech_quota_hit", { reason: e.status === 429 ? "daily_limit" : "quota" }); setQuotaHit(e.status === 429 ? "daily" : "quota"); }
        if (mounted.current) {
          if (e instanceof PracticeRequestError && e.retryWithNewId) setId(crypto.randomUUID());
          setError(e instanceof Error ? e.message : "Could not process your recording.");
          setStage("recorded");
        }
        return;
      }
      if (!mounted.current) return;
      setTranscript(data.transcript);
      originalTranscript.current = data.transcript;
      setSeconds(data.duration);
      const elapsed = Math.round(performance.now() - requestedAt);
      emit("speech_transcript_ready", { elapsed_ms: elapsed, duration_seconds: data.duration });
      if (elapsed > 15000) emit("speech_transcribe_slow");
      if (reviewFirst) {
        emit("speech_transcript_review");
        setStage("review");
      } else await analyzeText(data.transcript);
    } finally { busy.current = false; }
  }
  async function analyzeText(text: string, revise = false, attemptId = id) {
    setError("");
    setStage("analyzing");
    const requestedAt = performance.now();
    emit("speech_feedback_start", { transcript_edited: text !== originalTranscript.current });
    try {
      const data = await practiceFetch("feedback", { id: attemptId, transcript: text, revise });
      if (!data.feedback || data.status !== "complete" || data.id !== attemptId) throw new Error("Your feedback is not ready yet. Please try again from your saved transcript.");
      if (mounted.current) {
        setResult(data);
        setCorrecting(false);
        setStage("complete");
        if (carriedGoal && !previous) emit("speech_round_transfer_ready");
        const elapsed = Math.round(performance.now() - requestedAt);
        emit("speech_feedback_ready", { elapsed_ms: elapsed });
        if (revise) emit("speech_transcript_corrected");
        if (elapsed > 15000) emit("speech_feedback_slow");
        if (previous) {
          const comparisonEvents: Record<string, SpeechEvent> = {
            improved: "speech_compare_improved", similar: "speech_compare_similar",
            mixed: "speech_compare_mixed", insufficient_evidence: "speech_compare_insufficient",
          };
          if (comparisonEvents[data.feedback.comparison.outcome]) emit(comparisonEvents[data.feedback.comparison.outcome]);
        }
      }
    } catch (e) {
      emit("speech_feedback_error", { error_code: speechErrorCode(e), elapsed_ms: Math.round(performance.now() - requestedAt) });
      if (mounted.current) {
        setError(e instanceof Error ? e.message : "Could not generate feedback. Your transcript is saved.");
        setStage("review");
      }
    }
  }
  async function analyze() {
    if (busy.current) return;
    busy.current = true;
    try { await analyzeText(transcript, correcting); } finally { busy.current = false; }
  }
  async function submitTyped() {
    const text = typedText.trim();
    if (busy.current || typedWords(text) < 8) return;
    busy.current = true;
    inputMethod.current = "typed";
    beginAttempt();
    const attemptId = crypto.randomUUID();
    setId(attemptId);
    setError("");
    setQuotaHit(false);
    setStage("transcribing");
    const requestedAt = performance.now();
    emit("speech_typed_submit");
    emit("speech_feedback_v5_request");
    try {
      let data;
      try {
        data = await practiceFetch("transcribe", {
          id: attemptId, topic: topic.text, previousId: previous?.id ?? null, text,
          practiceMode: previous?.feedback.drill ? "focused" : "full", qa: speechQaSession(), purpose,
          ...(!previous && carriedGoal ? { goalSourceId: carriedGoal.sourceId } : {}),
          exposureVersion: SPEECH_EXPOSURE_VERSION, entrySource: speechEntrySource(contentSource) ?? "unknown",
        });
      } catch (e) {
        emit("speech_transcribe_error", { error_code: speechErrorCode(e), elapsed_ms: Math.round(performance.now() - requestedAt) });
        if (e instanceof PracticeRequestError && (e.status === 402 || e.status === 429)) { emit("speech_quota_hit", { reason: e.status === 429 ? "daily_limit" : "quota" }); setQuotaHit(e.status === 429 ? "daily" : "quota"); }
        if (mounted.current) {
          setError(e instanceof Error ? e.message : "Could not send your answer.");
          setStage("ready");
        }
        return;
      }
      if (!mounted.current) return;
      setTranscript(data.transcript);
      originalTranscript.current = data.transcript;
      setSeconds(data.duration);
      await analyzeText(data.transcript, false, attemptId);
    } finally { busy.current = false; }
  }
  function reset() {
    setTyping(false);
    setTypedText("");
    setBlob(null);
    setAudioUrl("");
    setTranscript("");
    setResult(null);
    setCorrecting(false);
    setQuotaHit(false);
    setError("");
    setSeconds(0);
    setId("");
    setStage("ready");
    urls.current.forEach(URL.revokeObjectURL);
    urls.current.length = 0;
  }
  function upload(file: File | undefined) {
    if (!file) return;
    inputMethod.current = "upload";
    beginAttempt();
    if (!file.size || file.size > 8_000_000) {
      emit("speech_record_error", { error_code: "invalid_file_size" });
      setError(
        "Choose an audio file smaller than 8 MB, between 5 seconds and two minutes.",
      );
      return;
    }
    const url = URL.createObjectURL(file);
    urls.current.push(url);
    setBlob(file);
    setAudioUrl(url);
    setSeconds(0);
    setId(crypto.randomUUID());
    setError("");
    setStage("recorded");
    emit("speech_audio_selected");
    if (previous?.feedback.drill) emit("speech_short_practice_start");
    emit("speech_audio_ready");
  }
  const working = [
    "permission",
    "recording",
    "transcribing",
    "analyzing",
  ].includes(stage);
  return (
    <div data-clarity-mask="true" className="mt-5 space-y-5 border-t border-white/10 pt-5">
      {stage !== "complete" && <SpeechRoundSteps step={previous ? 3 : 1} />}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="mb-1 text-sm text-[var(--neon-cyan)]">
            {previous?.feedback.drill ? "Same topic · One short practice" : previous ? "Same topic · Another attempt" : carriedGoal ? "New topic · Same practice goal" : "Your first attempt"}
          </p>
          <h3 className="text-xl font-semibold leading-relaxed">
            {topic.text}
          </h3>
        </div>
        <Link prefetch={false}
          href="/speech/account"
          onClick={() => emit("speech_history_open")}
          className="min-h-11 py-2 text-sm underline"
        >
          Practice history & account
        </Link>
      </div>
      {stage === "ready" && !previous && topics.length > 1 && (
        <label className="block text-sm">
          Choose a topic
          <select
            className="mt-2 w-full rounded-xl border border-white/15 bg-[var(--bg-primary)] p-3"
            value={topic.id}
            onChange={(e) => {
              const next = topics.find((t) => t.id === e.target.value);
              if (next) {
                if (warmup) { setTarget(warmupOriginalTarget.current); emit("speech_warmup_return"); }
                setWarmupOriginal(null);
                onTopicChange(next);
              }
            }}
          >
            {!topics.some((t) => t.id === topic.id) && (
              <option value={topic.id}>{topic.text}</option>
            )}
            {topics.map((t) => (
              <option value={t.id} key={t.id}>
                {t.text}
              </option>
            ))}
          </select>
        </label>
      )}
      {previous && stage !== "complete" && (
        <aside data-clarity-mask="true" className="rounded-xl border border-[var(--neon-cyan)]/25 p-4">
          <p className="text-sm font-semibold">Focus on this one change</p>
          <p className="mt-2">{previous.feedback.priority.nextStep}</p>
        </aside>
      )}
      {carriedGoal && !previous && stage !== "complete" && <aside className="rounded-xl border border-[var(--neon-cyan)]/25 p-4 text-sm">
        <p className="font-semibold">{transferInstructions[carriedGoal.target]}</p>
        <p className="mt-2 text-[var(--text-muted)]">A fresh answer, assessed on its own. Your short retry will use this new topic too.</p>
      </aside>}
      {["ready", "permission", "recording"].includes(stage) && (
        <div className="rounded-2xl bg-black/20 p-5 sm:p-7">
          {stage === "ready" && error && <div ref={recordingNotice} tabIndex={-1} role="alert"
            className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/5 p-4 text-sm leading-relaxed outline-none">
            <p>{error}</p>
            {quotaHit ? <SpeechPlanLink surface="quota" purpose={purpose} visible={visible} attempt={previous ? 2 : 1} contentSource={contentSource} href="/speech/account#speech-plan"
              onClick={() => rememberCheckoutIntent(speechQaSession(), contentSource, previous?.id ?? null, purpose)}
              className={`${primary} mt-3 inline-block`}>{quotaHit === "daily" ? "Keep practicing with a plan" : "View allowance and practice plan"}</SpeechPlanLink> : !typing && <button type="button" className={`${button} mt-3`} onClick={() => uploadInput.current?.click()}>
              Choose an audio file
            </button>}
          </div>}
          {stage === "ready" && !previous && <div aria-live="polite" className="mb-4 space-y-2 text-sm leading-relaxed">
            <p className="font-semibold">{warmup ? "Everyday warm-up · use your own experience" : "Your one-minute task: make one point clear."}</p>
            <p>Say your point, add one example, then finish your thought. Get one suggestion, retry that part, and keep your own practice card.</p>
            {warmup ? <>
              <p>{SPEECH_WARMUP_TOPIC.text}</p>
              <p className="text-[var(--text-muted)]">Try: “One habit that helps me is … For example …” Use your own words. About 20 seconds is enough to start; stop when you finish your thought.</p>
            </> : <p className="text-[var(--text-muted)]">A minute is a guide, not a minimum. Stop when you finish your thought.</p>}
            <p className="text-[var(--text-muted)]">Audio stays on this page until you choose “Get my feedback”.</p>
          </div>}
          <div className="flex flex-wrap items-center justify-between gap-4">
            {(stage !== "ready" || previous) && <div>
              <p className="text-sm text-[var(--text-muted)]">
                {stage === "recording"
                  ? "Recording · microphone on"
                  : "Practice time"}
              </p>
              <p className="mt-1 font-mono text-4xl tabular-nums">
                {String(Math.floor(seconds / 60)).padStart(2, "0")}:
                {String(seconds % 60).padStart(2, "0")}
              </p>
            </div>}
            <div className="flex flex-wrap gap-2">
              {stage === "ready" && (
                <label className="text-sm">
                  {previous ? "Aim for" : "Optional goal"}
                  <select
                    aria-label="Recording time"
                    value={target}
                    onChange={(e) => setTarget(Number(e.target.value))}
                    className="ml-2 rounded-lg bg-[var(--bg-primary)] p-3"
                  >
                    {(warmup || previous?.feedback.drill) && <option value={20}>20 seconds</option>}
                    <option value={60}>1 minute</option>
                    <option value={120}>2 minutes</option>
                  </select>
                </label>
              )}
              {stage === "recording" ? (
                <button type="button" className={primary} onClick={stop}>
                  Finish recording
                </button>
              ) : (
                <button
                  type="button"
                  className={primary}
                  disabled={stage === "permission"}
                  ref={recordButton}
                  onClick={start}
                >
                  {stage === "permission"
                    ? "Waiting for microphone…"
                    : previous?.feedback.drill ? "Record this short practice" : "Start recording"}
                </button>
              )}
            </div>
          </div>
          {stage === "ready" && !typing && <button type="button" className="mt-3 min-h-11 py-2 text-left text-sm underline" onClick={() => {
            setTyping(true);
            emit("speech_typed_open");
          }}>{previous ? "Can’t speak right now? Type your new answer instead" : "Can’t speak out loud right now? Type your answer instead — no microphone"}</button>}
          {stage === "ready" && typing && <div className="mt-4 space-y-2 rounded-xl border border-white/15 p-4 text-sm">
            <label className="block font-semibold" htmlFor="speech-typed-answer">Type what you would say</label>
            <p className="text-[var(--text-muted)]">Write it the way you would say it: your point, one example, then finish your thought. A few sentences is enough.</p>
            <textarea ref={typedInput} autoFocus data-clarity-mask="true" id="speech-typed-answer" value={typedText}
              onChange={(e) => setTypedText(e.target.value)} maxLength={3000} rows={6}
              className="w-full rounded-xl border border-white/15 bg-black/20 p-4 text-base leading-relaxed" />
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={primary} disabled={typedWords(typedText) < 8} onClick={submitTyped}>Get my feedback</button>
              <span className="text-[var(--text-muted)]" aria-live="polite">{typedWords(typedText) < 8 ? `${typedWords(typedText)} words · write at least 8` : `${typedWords(typedText)} words · about ${Math.max(5, Math.round(typedWords(typedText) / 2.5))} seconds spoken`}</span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-muted)]">Uses one of your free attempts. Your text goes through OpenRouter to a model provider for feedback; we save it privately. Next, try saying the improved version out loud and compare. <Link prefetch={false} href="/privacy" className="underline">Privacy details</Link></p>
          </div>}
          {stage === "ready" && !previous && !carriedGoal && !beganAttempt && <details className="mt-3 text-sm">
            <summary className="min-h-11 cursor-pointer py-3">Personalize my practice goal · optional</summary>
            <SpeechPurposeChoice value={purpose} onChange={setSelectedPurpose} visible={visible} contentSource={contentSource} />
          </details>}
          {stage === "permission" && <div className="mt-4 space-y-3 text-sm">
            <p role="status">Choose Allow in your browser’s microphone prompt to record. Nothing is uploaded until you choose “Get my feedback”.</p>
            <button type="button" className={button} onClick={() => cancelMicrophone("choose_upload")}>
              Cancel waiting · use an audio file
            </button>
          </div>}
          <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)]">
            {stage === "ready" && !previous ? "" : previous?.feedback.drill ? "Record just the part you’re practicing. Finish your thought, then stop. " : "Start with your point, add an example, then return to your point. Finish your thought, then stop. "}
            Recording ends after two minutes or when you leave this tab.
          </p>
          {stage === "recording" && seconds >= target && <p role="status" className="mt-2 text-sm text-[var(--neon-cyan)]">You’ve reached your practice target. Finish your sentence, then stop.</p>}
          {stage === "ready" && !previous && !carriedGoal && !beganAttempt && <div className="mt-3 border-t border-white/10 pt-3 text-sm">
            {warmup ? warmupOriginal && <button type="button" className="min-h-11 py-2 underline" onClick={() => {
              if (busy.current || beganAttempt || !warmupOriginal) return;
              const original = warmupOriginal;
              setWarmupOriginal(null);
              setTarget(warmupOriginalTarget.current);
              onTopicChange(original);
              emit("speech_warmup_return");
            }}>Return to my original topic</button> : <>
              <p className="text-[var(--text-muted)]">Hard to answer this topic on the spot?</p>
              <button ref={warmupButton} type="button" className="min-h-11 py-2 underline" onClick={() => {
                if (busy.current || beganAttempt || warmupOriginal) return;
                setWarmupOriginal(topic);
                warmupOriginalTarget.current = target;
                onTopicChange(SPEECH_WARMUP_TOPIC);
                setTarget(20);
                emit("speech_warmup_select");
              }}>Try an everyday warm-up instead</button>
            </>}
          </div>}
        </div>
      )}
      {stage === "ready" && (
        <label className="block rounded-xl border border-white/15 p-4 text-sm">
          <span className="font-semibold">Or upload an existing recording</span>
          <span className="mt-1 block text-[var(--text-muted)]">
            5 seconds–2 minutes · up to 8 MB. Nothing is sent until you choose
            “Get my feedback”.
          </span>
          <input
            type="file"
            ref={uploadInput}
            accept="audio/*,.m4a,.wav,.mp3,.webm"
            className="mt-3 block max-w-full text-sm"
            onClick={() => emit("speech_upload_open", { input_method: "upload" })}
            onChange={(e) => {
              upload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      )}
      {stage === "ready" && !previous && !carriedGoal && !beganAttempt && (
        <SpeechStartReasons visible={visible} contentSource={contentSource} />
      )}
      {stage === "recorded" && (
        <div className="space-y-3 rounded-xl border border-[var(--neon-cyan)]/30 p-4">
          <p className="font-semibold">{quotaHit === "daily" ? "Free practice is full for today. Your recording is still here." : quotaHit ? "Your included attempts are used. Your recording is still here." : "Your recording is ready. Get one clear next step."}</p>
          <div className="flex flex-wrap gap-2">
            {quotaHit ? <SpeechPlanLink surface="quota" purpose={purpose} visible={visible} attempt={previous ? 2 : 1} contentSource={contentSource} href="/speech/account#speech-plan"
              onClick={() => rememberCheckoutIntent(speechQaSession(), contentSource, previous?.id ?? null, purpose)}
              className={`${primary} w-full text-center sm:w-auto`}>{quotaHit === "daily" ? "Keep practicing with a plan" : "View allowance and practice plan"}</SpeechPlanLink> :
              <button ref={feedbackButton} type="button" className={`${primary} w-full sm:w-auto`} onClick={transcribe}>Get my feedback</button>}
            <button type="button" className={button} onClick={reset}>Record again</button>
          </div>
          {!quotaHit && <p className="text-sm leading-relaxed text-[var(--text-muted)]">
            “Get my feedback” sends this recording through OpenRouter to a model provider for transcription and feedback.
            We save your transcript and feedback privately, not the audio. <Link prefetch={false} href="/privacy" className="underline">Privacy details</Link>
          </p>}
          {!quotaHit && <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={reviewFirst} onChange={e => setReviewFirst(e.target.checked)} />
            Let me check the transcript first
          </label>}
          <p className="text-xs text-[var(--text-muted)]">{quotaHit ? "You can still listen to and download this recording below." : "You can also correct transcription mistakes after your feedback arrives."}</p>
        </div>
      )}
      {audioUrl && (
        <details data-clarity-mask="true" className="space-y-3 rounded-xl border border-white/10 p-3">
          <summary className="cursor-pointer text-sm font-semibold">Listen to or download your {seconds > 0 ? `${seconds}-second ` : ""}recording</summary>
          <audio
            data-clarity-mask="true"
            controls
            src={audioUrl}
            className="w-full"
            preload="metadata"
            onLoadedMetadata={(e) => {
              const duration = e.currentTarget.duration;
              if (Number.isFinite(duration)) setSeconds(Math.ceil(duration));
            }}
          />
          <a
            onClick={() => emit("speech_recording_download")}
            className="inline-block min-h-11 py-2 text-sm underline"
            href={audioUrl}
            download={
              blob instanceof File
                ? blob.name
                : `speech-practice.${blob?.type.includes("mp4") ? "m4a" : "webm"}`
            }
          >
            Download recording
          </a>
        </details>
      )}
      {stage === "review" && (
        <div>
          <label className="block font-semibold" htmlFor="speech-transcript">
            Check what we heard
          </label>
          <p className="mb-3 mt-1 text-sm text-[var(--text-muted)]">
            Correct transcription mistakes before getting feedback. Keep your
            original words so the comparison is useful.
          </p>
          <textarea
            ref={transcriptInput}
            data-clarity-mask="true"
            id="speech-transcript"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            maxLength={10000}
            rows={8}
            className="w-full rounded-xl border border-white/15 bg-black/20 p-4 text-base leading-relaxed"
          />
          <button
            type="button"
            className={`${primary} mt-3`}
            disabled={transcript.trim().length < 20}
            onClick={analyze}
          >
            {correcting ? "Update feedback from corrected words" : "Get my feedback"}
          </button>
          {correcting && result && <button type="button" className={`${button} ml-2 mt-3`} onClick={() => {
            setTranscript(result.transcript); setCorrecting(false); setError(""); setStage("complete");
          }}>Keep previous feedback</button>}
        </div>
      )}
      {["transcribing", "analyzing"].includes(stage) && (
        <p role="status" className="rounded-xl border border-white/10 p-4">
          {stage === "transcribing"
            ? "Listening to your answer…"
            : "Finding one useful change for your next attempt…"}{" "}
          {stage === "transcribing" ? "Step 1 of 2: turning your recording into words." : "Step 2 of 2: checking your words and choosing a short practice."}
          {" "}You can keep this page open; your saved result will also appear in practice history.
        </p>
      )}
      {stage === "complete" && result && (
        <div ref={resultPanel}>
          <SpeechFeedbackResult key={`${result.id}-${result.correctionsRemaining}`} result={result} repeated={Boolean(previous)} visible={visible} contentSource={contentSource} fromTimer={fromTimer && !warmup} fromWarmup={warmup}
            onRetry={() => {
              emit("speech_retry_start", { attempt: 2 });
              beganAttemptGuard.current = false;
              setBeganAttempt(false);
              setPrevious(result);
              setTarget(result.feedback.drill ? 20 : 60);
              reset();
            }}
            onCorrect={() => {
              emit("speech_transcript_review"); setTranscript(result.transcript); setCorrecting(true); setStage("review");
            }} />
        </div>
      )}
      {error && stage !== "ready" && (
        <p
          role="alert"
          className="rounded-xl border border-amber-400/30 bg-amber-400/5 p-4 text-sm leading-relaxed"
        >
          {error}{" "}
          <Link prefetch={false} href="/speech/account" className="underline">
            Open practice history
          </Link>
        </p>
      )}
      {!working && (
        <p className="text-sm text-[var(--text-muted)]">
          You can hide this panel and keep using your topics, notes and timer.
          Unsubmitted recordings remain only in this open page.
        </p>
      )}
    </div>
  );
}
