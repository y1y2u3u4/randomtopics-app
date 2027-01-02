// Lightweight GA4 event helper. The site already loads gtag.js (G-C23RTYX4QS)
// in layout.tsx with default pageviews only — these custom events are what turn
// GA into a real usage dataset (which topics/modes/depths people actually
// generate), the raw material for the /stats "Usage Insights" section.
//
// Safe no-op when gtag is absent (adblock, SSR, tests). Never throws.

export type GtagParams = Record<string, string | number | boolean | null | undefined | Record<string, string | number>[]>;
import { isProductionHost } from "./analyticsEnvironment";
import { coreUsageEvents } from "./coreUsage";

declare global {
  interface Window {
    gtag?: (command: "event", eventName: string, params?: GtagParams) => void;
    dataLayer?: unknown[];
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[][] };
    __rtReplayActive?: boolean;
    __rtClarityLoaded?: boolean;
    umami?: { track: (eventName: string, data?: Record<string, string | number | boolean>) => void };
  }
}

// Portfolio-wide funnel names (same on every site). Existing GA4 events keep
// their names so current reports/conversions don't break; the canonical name is
// sent once more to GA4 and is the only custom event sent to Umami.
const CANONICAL_EVENTS: Record<string, string> = {
  generate_success: "generate",
  copy_result: "copy",
  share_result: "share",
  share_click: "share",
  qotd_share_card: "share",
  // 2026-11-15 /speech paywall funnel (portfolio names, also sent to Umami).
  speech_quota_hit: "speech_limit",
  speech_quota_plan_view: "paywall_view",
  speech_checkout_request: "begin_checkout",
};

export function canonicalEventName(eventName: string): string | undefined {
  return CANONICAL_EVENTS[eventName];
}

// Host Pass funnel (2026-10-24): same names in GA4 and Umami.
const UMAMI_DIRECT_EVENTS = new Set([
  "ship_copy", "ship_download", "ship_share", "ship_style", "ship_save", "ship_lock", "ship_more",
  "hieroglyphics_translator_use", "hieroglyphics_translator_download",
  "old_english_translator_use", "old_english_translator_download",
  "old_norse_translator_use", "old_norse_translator_download",
  "ascii_art_generator_use", "ascii_art_generator_download",
  "morse_code_generator_use", "morse_code_generator_download",
  "tier_list_maker_use", "tier_list_maker_download",
  "raffle_ticket_maker_use", "raffle_ticket_maker_download",
  "ambigram_generator_use", "ambigram_generator_flip", "ambigram_generator_download",
  "random_job_generator_use", "random_job_generator_spin", "random_job_generator_character", "random_job_generator_download",
  "random_song_generator_use", "random_song_generator_words",
  "round_robin_generator_use", "round_robin_generator_score", "round_robin_generator_download",
  "coat_of_arms_maker_download", "coat_of_arms_maker_pack",
  "online_scoreboard_use", "online_scoreboard_timer", "online_scoreboard_fullscreen", "online_scoreboard_download",
  "bingo_caller_use", "bingo_caller_flashboard", "bingo_caller_winner_check", "bingo_caller_download",
  "jeopardy_game_maker_use", "jeopardy_game_maker_daily_double", "jeopardy_game_maker_share", "jeopardy_game_maker_download",
  "end_of_year_use", "end_of_year_seven_start", "end_of_year_seven_complete", "end_of_year_download", "end_of_year_link_copy", "end_of_year_link_open",
  "val_create", "val_share_click", "val_link_open", "val_complete", "val_recipient_create", "val_checkout_click", "val_paid",
  "host_entry_view", "host_entry_click", "host_trial_start", "host_trial_end", "host_paywall_view",
  "host_plan_select", "host_checkout_start", "host_purchase", "host_session_start", "timer_set", "no_repeat_reset",
  // 2026-10-27: related-tool strips, for the daily pages-per-visit report.
  "related_tool_click",
]);

// Subscription products (2026-10-24): {product}_{step}, same names in GA4 and Umami.
const SUB_EVENT = /^(teacher|bot|journal|couples|wheel)_(entry_view|entry_click|landing_view|trial_start|paywall_view|plan_select|checkout_start|purchase)$/;
const SUB_USAGE_EVENTS = new Set(["teacher_present", "bot_message_sent", "journal_entry_saved", "couples_reveal", "wheel_list_saved"]);

// 2026-10-28: recommendation-card events share the next_* prefix (next_card_click,
// next_result_click, next_locale_click) with props slot, from, target_path.
const NEXT_EVENT = /^(next_[a-z_]+|keep_playing_click)$/;

// 2026-10-28: per-page {page}_use / {page}_share events on phrasing and new tool pages (toss_a_coin_use, magic_8_ball_share ...).
const PAGE_USE_SHARE_EVENT = /^(toss_a_coin|heads_or_tails|picker_wheel|magic_8_ball|random_pokemon_generator|would_you_rather_questions|truth_or_dare_questions)_(use|share)$/;

// 2026-10-28: wheel family {page}_use / {page}_share (yes_or_no_wheel_use, food_wheel_share ...).
const WHEEL_USE_SHARE_EVENT = /^(yes_or_no_wheel|spin_the_wheel|food_wheel|name_wheel|spin_the_wheel_custom|random_wheel|classroom_name_picker_wheel|raffle_wheel|wheel_of_names|random_name_picker)_(use|share)$/;

// 2026-10-28: result-area actions on /speech, /debate and /argument-generator.
const RESULT_ACTION_EVENT = /^(speech_(timer_start|reroll|rubric_open)|debate_(timer_start|reroll))$/;

// 2026-10-28: small random tools (letters, numbers, groups/teams, decision maker).
const SMALL_TOOL_EVENT = /^(random_letter_generator|random_group_generator|random_team_generator|decision_maker|number_randomizer|random_number_generator)_(use|share)$/;

// 2026-12-03: /my-9-grid "How We See Each Other" 2-person template funnel events.
const HOW_WE_SEE_EVENT = /^how_we_see_(mode_open|lock_pass|partner_start|reveal|export)$/;

// 2026-12-03: /random-sentence-generator optional "Idioms & Phrases Practice" mode events.
const IDIOMS_PRACTICE_EVENT = /^idioms_practice_(mode_open|draw|reveal|copy)$/;

// 2026-12-04: /bracket-maker optional "Single-Round Cup Draw" mode events.
const CUP_DRAW_EVENT = /^cup_draw_(generate|copy)$/;

// 2026-12-05: /bracket-maker optional "12-Team CFP Seeded Bracket" preset events.
const CFP_BRACKET_EVENT = /^cfp_bracket_(select|complete|share_open|copy)$/;

// 2026-12-05: /presentation-topic-generator -> /speech selected-topic rehearsal handoff events.
const HANDOFF_PRESENT_EVENT = /^handoff_present_(click|load|timer_first_start|timer_complete|timer_restart)$/;

// 2026-12-06: /mixtape-for-you track reorder events (mobile board key 2026-12-06/randomtopics/reorder-mixtape-tracks-on-mobile).
const MIXTAPE_REORDER_EVENT = /^mixtape_track_reorder$/;

// 2026-12-06: Trivia printable quiz sheet + separate answer key events (G-49).
const TRIVIA_PRINT_EVENT = /^trivia_print_quiz$/;

// 2026-12-07: /super-bowl-squares pool funnel events.
const BINGO_EVENT = /^bingo_(create|share_click|link_open|complete|recipient_create)$/;
const SQUARES_EVENT = /^squares_(create|open|claim|lock|score|share|print|demo)$/;

// 2026-12-07: iframe embed breakout protection funnel events (G-RA-06).
const EMBED_BREAKOUT_EVENT = /^embed_(breakout_click|landing)$/;

// 2026-12-13: /scattergories-list-generator print event (G-52).
const SCATTERGORIES_EVENT = /^scattergories_print$/;

// 2026-12-29: doodles.toys tactile upgrade events (Item #2360 & Batch 2).
const TOY_UPGRADE_EVENT = /^toy_(sfx_toggle|share_card|next_click|play_complete)$/;

// 2026-12-29: /book-bracket share loop: link opened -> friend answers -> friend has their own -> sends it back.
// 2026-12-30: /crossword-puzzle-maker: make -> print / share link -> friend opens -> solves.
const CROSSWORD_EVENT = /^crossword_(generate|shuffle|print|share|open|solved)$/;
// 2026-12-30: /word-search-maker: make -> print / share link -> friend opens -> finds every word.
const WORD_SEARCH_EVENT = /^word_search_(generate|shuffle|print|share|open|solved)$/;

const BOOK_BRACKET_EVENT = /^book_bracket_(open|answer|invitee_create|complete|share|download)$/;

export function umamiDirectEvent(eventName: string): boolean {
  return UMAMI_DIRECT_EVENTS.has(eventName) || BOOK_BRACKET_EVENT.test(eventName) || CROSSWORD_EVENT.test(eventName) || WORD_SEARCH_EVENT.test(eventName) || SMALL_TOOL_EVENT.test(eventName) || PAGE_USE_SHARE_EVENT.test(eventName) || WHEEL_USE_SHARE_EVENT.test(eventName) || NEXT_EVENT.test(eventName) || RESULT_ACTION_EVENT.test(eventName) || SUB_EVENT.test(eventName) || SUB_USAGE_EVENTS.has(eventName) || HOW_WE_SEE_EVENT.test(eventName) || IDIOMS_PRACTICE_EVENT.test(eventName) || CUP_DRAW_EVENT.test(eventName) || CFP_BRACKET_EVENT.test(eventName) || HANDOFF_PRESENT_EVENT.test(eventName) || MIXTAPE_REORDER_EVENT.test(eventName) || TRIVIA_PRINT_EVENT.test(eventName) || EMBED_BREAKOUT_EVENT.test(eventName) || BINGO_EVENT.test(eventName) || SQUARES_EVENT.test(eventName) || SCATTERGORIES_EVENT.test(eventName) || TOY_UPGRADE_EVENT.test(eventName);
}

/** generate_success count in this browser tab session (drives the Host mode entry). */
export function sessionGenerateCount(): number {
  try { return Number(sessionStorage.getItem("rt_gen_count")) || 0; } catch { return 0; }
}

function umamiProps(params: GtagParams): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  if (typeof params.answer === "string" && ["yes", "no", "think", "friends"].includes(params.answer)) out.answer = params.answer;
  for (const key of ["tool_type", "locale", "share_method", "content_source", "reason", "page_path", "path", "src", "plan", "generator", "seconds", "product", "entry_page", "slot", "from", "target_path", "locale_from", "generations", "country", "generator_category", "entry_point", "board_key", "enabled"]) {
    const value = params[key];
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") out[key] = value;
  }
  return out;
}

// Umami's script loads after idle; retry briefly so an early first action isn't lost.
function sendUmami(name: string, props: Record<string, string | number | boolean>, attempt = 0): void {
  try {
    if (window.umami?.track) { window.umami.track(name, props); return; }
    if (attempt < 10) window.setTimeout(() => sendUmami(name, props, attempt + 1), 500);
  } catch { /* analytics must never break the app */ }
}

export function track(eventName: string, params?: GtagParams): void {
  try {
    if (typeof window !== "undefined") {
      if (window.location.pathname.startsWith("/internal")) return;
      let usageQa = false;
      try {
        const searchParams = new URLSearchParams(window.location.search || "");
        const choice = searchParams.get("usage_qa");
        const qaParam = searchParams.get("qa");
        if (choice === "1" || qaParam === "1") sessionStorage.setItem("rt_usage_qa", "1");
        else if (choice === "0" || qaParam === "0") sessionStorage.removeItem("rt_usage_qa");
        usageQa = choice === "1" || qaParam === "1" || sessionStorage.getItem("rt_usage_qa") === "1";
      } catch {
        const searchParams = new URLSearchParams(window.location.search || "");
        usageQa = searchParams.get("usage_qa") === "1" || searchParams.get("qa") === "1";
      }
      const qa = usageQa || eventName.startsWith("qa_");
      const rawName = eventName.replace(/^qa_/, "");
      if (rawName === "generate_success") {
        try { sessionStorage.setItem("rt_gen_count", String(sessionGenerateCount() + 1)); } catch { /* optional */ }
        try { window.dispatchEvent(new Event("rt:generate")); } catch { /* optional */ }
      }
      const lazyStorage = (kind: "localStorage" | "sessionStorage") => ({
        getItem: (key: string) => window[kind].getItem(key),
        setItem: (key: string, value: string) => window[kind].setItem(key, value),
        removeItem: (key: string) => window[kind].removeItem(key),
      });
      const derived = coreUsageEvents(window.location.pathname, rawName, params ?? {}, lazyStorage("localStorage"), lazyStorage("sessionStorage"), Date.now(), qa);
      const eventParams = {
        ...params,
        // Derive these at the transport boundary, never trust caller overrides.
        // Preserve existing QA names so historical reports remain comparable.
        schema_version: "1",
        environment: isProductionHost(window.location.hostname) ? "production" : "local_preview",
        is_test: qa || !isProductionHost(window.location.hostname),
        // Query strings on /share may contain user-selected topic text. Keep
        // analytics useful without sending that content to GA4.
        page_path: window.location.pathname,
        page_location: `${window.location.origin}${window.location.pathname}`,
        page_title: document.title,
        page_language: document.documentElement.lang || "en",
      };

      const canonical = canonicalEventName(rawName);
      // Preview QA stays local; never send test sessions to the production property.
      for (const name of [rawName, ...derived, ...(canonical ? [canonical] : [])]) {
        const measuredName = `${qa ? "qa_" : ""}${name}`;
        const diagnose = (stage: "constructed" | "dispatch_called" | "dispatch_error") => {
          if (isProductionHost(window.location.hostname) && !qa) return;
          try {
            window.dispatchEvent(new CustomEvent("rt:analytics", { detail: {
              event: measuredName, params: eventParams, stage,
              ...(stage === "dispatch_error" ? { error_code: "dispatch_exception" } : {}),
            } }));
          } catch { /* Diagnostics must not suppress the actual event. */ }
        };
        diagnose("constructed");
        if (!isProductionHost(window.location.hostname)) continue;
        try {
          if (!window.gtag) {
            window.dataLayer ??= [];
            window.gtag = (...args) => { window.dataLayer!.push(args); };
          }
          window.gtag("event", measuredName, eventParams);
          if ((name === canonical || umamiDirectEvent(name)) && !qa) sendUmami(name, umamiProps(eventParams));
          diagnose("dispatch_called");
        } catch {
          diagnose("dispatch_error");
        }
      }
    }
  } catch {
    /* analytics must never break the app */
  }
}

/**
 * Emit one explicit GA4 page_view for the current App Router location.
 * Returns false while gtag is still loading so the caller can retry briefly.
 */
export function trackPageView(): boolean {
  try {
    if (typeof window === "undefined") return false;
    track("page_view", {
      page_path: window.location.pathname,
      page_location: `${window.location.origin}${window.location.pathname}`,
      page_title: document.title,
      page_language: document.documentElement.lang || "en",
    });
    return true;
  } catch {
    return false;
  }
}
