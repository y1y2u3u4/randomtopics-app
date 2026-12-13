import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RandomPasswordGenerator from "@/components/generators/RandomPasswordGenerator";
import { PASSPHRASE_WORDS } from "@/data/passphraseWords";
import {
  DEFAULT_PASSPHRASE_OPTIONS,
  DEFAULT_RANDOM_OPTIONS,
  evaluatePasswordStrength,
  type PassphraseOptions,
  type RandomPasswordOptions,
} from "@/lib/generators/randomPassword";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-password-generator";
const UPDATED = "2026-12-13";
const TITLE = "Random Password Generator — Free, Private & Local";
const DESCRIPTION =
  "Free local random password generator using Web Crypto. Create strong 8–64 char passwords or memorable passphrases with live entropy & batch copy.";

const SOCIAL = generatorSocial({
  card: "random-string-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Free local random password generator using Web Crypto with 8-64 character passwords, memorable passphrases, live entropy bits, crack time estimates, and batch copy",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random password generator",
    "strong password generator",
    "secure password generator",
    "passphrase generator",
    "memorable password generator",
    "local password generator",
    "web crypto password generator",
    "password entropy calculator",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    siteName: "Random Topics",
    type: "website",
    images: SOCIAL.images,
  },
  twitter: SOCIAL.twitter,
};

interface ReferenceRow {
  config: string;
  mode: "random" | "passphrase";
  randomOpts?: RandomPasswordOptions;
  passphraseOpts?: PassphraseOptions;
  useCase: string;
}

const REFERENCE_CONFIGS: readonly ReferenceRow[] = [
  {
    config: "8 chars (lowercase only)",
    mode: "random",
    randomOpts: {
      length: 8,
      uppercase: false,
      lowercase: true,
      numbers: false,
      symbols: false,
      excludeAmbiguous: false,
    },
    useCase: "Avoid — easily cracked offline",
  },
  {
    config: "10 chars (A–Z, a–z, 0–9)",
    mode: "random",
    randomOpts: {
      length: 10,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: false,
      excludeAmbiguous: false,
    },
    useCase: "Legacy logins with strict length limits",
  },
  {
    config: "12 chars (Full charset + symbols)",
    mode: "random",
    randomOpts: { ...DEFAULT_RANDOM_OPTIONS, length: 12 },
    useCase: "Minimum baseline for everyday accounts",
  },
  {
    config: "16 chars (Full charset, default)",
    mode: "random",
    randomOpts: { ...DEFAULT_RANDOM_OPTIONS, length: 16 },
    useCase: "Email, banking, cloud & work accounts",
  },
  {
    config: "24 chars (Full charset)",
    mode: "random",
    randomOpts: { ...DEFAULT_RANDOM_OPTIONS, length: 24 },
    useCase: "Password vaults, SSH & admin credentials",
  },
  {
    config: "4-word passphrase + digit",
    mode: "passphrase",
    passphraseOpts: { ...DEFAULT_PASSPHRASE_OPTIONS, wordCount: 4 },
    useCase: "Easy-to-type Wi-Fi & casual logins",
  },
  {
    config: "6-word passphrase + digit",
    mode: "passphrase",
    passphraseOpts: { ...DEFAULT_PASSPHRASE_OPTIONS, wordCount: 6 },
    useCase: "Memorable master & device unlock passwords",
  },
  {
    config: "8-word passphrase + digit",
    mode: "passphrase",
    passphraseOpts: { ...DEFAULT_PASSPHRASE_OPTIONS, wordCount: 8 },
    useCase: "High-security memorable vault encryption",
  },
];

const ENTROPY_TABLE_ROWS = REFERENCE_CONFIGS.map((row) => {
  const result = evaluatePasswordStrength(
    row.mode,
    row.randomOpts ?? DEFAULT_RANDOM_OPTIONS,
    row.passphraseOpts ?? DEFAULT_PASSPHRASE_OPTIONS,
  );
  return {
    config: row.config,
    entropy: `${result.entropyBits.toFixed(1)} bits`,
    rating: result.label,
    crackTime: result.crackTime,
    useCase: row.useCase,
  };
});

const MODE_COMPARISON = [
  {
    feature: "Best Used With",
    random: "Password managers (1Password, Bitwarden, Apple Passwords)",
    passphrase: "Device unlock, master passwords, Wi-Fi & spoken sharing",
  },
  {
    feature: "Default Strength",
    random: "16 chars across 84 symbols/alphanumerics (~102 bits — Very Strong)",
    passphrase: `4–8 curated words from ${PASSPHRASE_WORDS.length} clear English words + optional digit`,
  },
  {
    feature: "Typing Speed & Recall",
    random: "Designed for copy-paste and autofill rather than memorization",
    passphrase: "Fast to type on phone keyboards and easy to picture mentally",
  },
  {
    feature: "Customization",
    random: "Length 8–64, A–Z / a–z / 0–9 / symbols, exclude ambiguous 0O1lI",
    passphrase: "3–8 words, separator (- _ . space), Title Case & trailing digit",
  },
] as const;

const FAQ = [
  {
    question: "Is this random password generator completely private and safe?",
    answer:
      "Yes. Every password and passphrase is generated 100% locally inside your browser using the Web Crypto API (window.crypto.getRandomValues) with unbiased rejection sampling. Generated passwords are never sent to any server, never written to localStorage or cookies, and never included in URLs or analytics.",
  },
  {
    question: "Why does it use window.crypto.getRandomValues instead of Math.random()?",
    answer:
      "Math.random() is a non-cryptographic pseudorandom generator whose internal state can be predictable. window.crypto.getRandomValues draws cryptographically strong entropy directly from your operating system, and our 32-bit rejection sampler removes modulo bias so every character or word is strictly equally likely.",
  },
  {
    question: "How long should a strong password be in 2026?",
    answer:
      "Use at least 16 random characters with uppercase letters, lowercase letters, numbers, and symbols (~102 bits of entropy) for email, banking, and cloud accounts. For passwords you must type by hand, a 6- to 8-word memorable passphrase provides strong offline resistance while staying easy to read and remember.",
  },
  {
    question: "Does the generator guarantee every selected character type appears?",
    answer:
      "Yes. In Random Characters mode, every enabled set (Uppercase, Lowercase, Numbers, Symbols) is guaranteed to appear at least once, and the final characters are shuffled with a Web Crypto Fisher-Yates shuffle so no character type is locked into a predictable position.",
  },
  {
    question: "What does Exclude Ambiguous (0O1lI) do?",
    answer:
      "Enabling Exclude Ambiguous removes visually lookalike characters — zero (0), capital O, one (1), lowercase L (l), and capital I — from the character pool. This is ideal when you need to transcribe a password onto a TV, console, router, or mobile screen.",
  },
  {
    question: "How is password entropy and offline crack time calculated?",
    answer:
      "Random character entropy is computed as length × log₂(alphabet size). Passphrase entropy is word count × log₂(wordlist size) plus log₂(10) when a random trailing digit is enabled. Estimated crack times model an aggressive offline GPU cluster testing 100 billion (10¹¹) guesses per second at 50% keyspace.",
  },
  {
    question: "Is my Session History saved after I close the tab?",
    answer:
      "No. Session History lives strictly in temporary React memory inside the current browser tab so you can compare or re-copy recent passwords without touching disk storage. Refreshing, closing the tab, or clicking Clear History wipes it immediately.",
  },
];

export default function RandomPasswordGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random Password Generator"
      heading={["Random Password", "Generator"]}
      intro="Generate cryptographically strong 8–64 character passwords or memorable passphrases 100% locally via Web Crypto — with live entropy bits, crack-time estimates, and 1/5/10 batch copy."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free random password generator runs 100% locally in your browser
          using <code>window.crypto.getRandomValues</code> with unbiased
          rejection sampling — generated passwords are never sent over the
          network or saved to disk. Switch between{" "}
          <strong>Random Characters</strong> (8–64 chars, A–Z / a–z / 0–9 /
          symbols, optional <code>0O1lI</code> exclusion, every enabled set
          guaranteed) and <strong>Memorable Passphrase</strong> (3–8 words from{" "}
          {PASSPHRASE_WORDS.length} clean English words with custom separators,
          capitalization, and optional digit), check live entropy and crack
          time, and generate 1, 5, or 10 passwords at once.
        </>
      }
      related={[
        {
          href: "/random-string-generator",
          label: "Random String Generator",
        },
        {
          href: "/username-generator",
          label: "Username Generator",
        },
        {
          href: "/random-number-generator",
          label: "Random Number Generator",
        },
        {
          href: "/random-paragraph-generator",
          label: "Random Paragraph Generator",
        },
        {
          href: "/random-quote-generator",
          label: "Random Quote Generator",
        },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Password length, entropy &amp; offline crack-time reference table
          </SectionTitle>
          <p>
            Every extra character or random word multiplies the number of
            guesses an attacker must try. The table below shows exact Shannon
            entropy and average offline brute-force crack time assuming a fast
            GPU cluster testing <strong>100 billion guesses/second</strong> (
            <code>10¹¹/s</code>):
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-password-entropy-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Configuration</th>
                  <th className="py-2 pr-3">Entropy</th>
                  <th className="py-2 pr-3">Rating</th>
                  <th className="py-2 pr-3">Est. Crack Time</th>
                  <th className="py-2">Recommended Use</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {ENTROPY_TABLE_ROWS.map((row) => (
                  <tr key={row.config}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.config}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--neon-cyan)] font-mono tabular-nums whitespace-nowrap">
                      {row.entropy}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold whitespace-nowrap">
                      {row.rating}
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums whitespace-nowrap">
                      {row.crackTime}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {row.useCase}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Random Characters vs. Memorable Passphrase
          </SectionTitle>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-password-modes-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Dimension</th>
                  <th className="py-2 pr-3 text-[var(--neon-cyan)]">
                    Random Characters
                  </th>
                  <th className="py-2">Memorable Passphrase</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {MODE_COMPARISON.map((row) => (
                  <tr key={row.feature}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.feature}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-primary)]">
                      {row.random}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {row.passphrase}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            4 quick habits for unbreakable account security
          </SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              <strong>One unique password per site:</strong> Credential-stuffing
              attacks reuse leaked passwords across banks, email, and shopping
              sites. Generating a fresh 16-character password for each login
              isolates any single breach.
            </li>
            <li>
              <strong>Default to 16+ random characters in a vault:</strong>{" "}
              Modern browsers and password managers autofill 16–24 character
              passwords effortlessly, pushing offline crack times into trillions
              of years.
            </li>
            <li>
              <strong>Use a 6-word passphrase where you must type:</strong> For
              laptop encryption, master vaults, or home Wi-Fi, switch to{" "}
              <em>Memorable Passphrase</em> with 6+ words so you never resort to
              predictable names or birthdays.
            </li>
            <li>
              <strong>Pair strong passwords with 2FA / passkeys:</strong> Enable
              app-based two-factor authentication or hardware passkeys on your
              primary email and financial accounts for defense in depth.
            </li>
          </ol>

          <SectionTitle>More browser-local utility &amp; text tools</SectionTitle>
          <p>
            Need developer tokens, hex keys, or UUID v4 identifiers? Switch to
            our{" "}
            <Link
              prefetch={false}
              href="/random-string-generator"
              className={linkClass}
            >
              Random String Generator
            </Link>{" "}
            or create fresh account handles with the{" "}
            <Link
              prefetch={false}
              href="/username-generator"
              className={linkClass}
            >
              Username Generator
            </Link>
            . For quick numeric codes, realistic placeholder copy, or daily
            inspiration, try{" "}
            <Link
              prefetch={false}
              href="/random-number-generator"
              className={linkClass}
            >
              Random Number Generator
            </Link>
            ,{" "}
            <Link
              prefetch={false}
              href="/random-paragraph-generator"
              className={linkClass}
            >
              Random Paragraph Generator
            </Link>
            ,{" "}
            <Link
              prefetch={false}
              href="/random-quote-generator"
              className={linkClass}
            >
              Random Quote Generator
            </Link>
            , or explore every free tool on the{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topic Generator
            </Link>{" "}
            homepage.
          </p>
        </>
      }
    >
      <RandomPasswordGenerator />
    </GeneratorPageShell>
  );
}
