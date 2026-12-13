import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import RandomStringGenerator from "@/components/generators/RandomStringGenerator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import GeneratorGuideTable from "@/components/generators/GeneratorGuideTable";

const PATH = "/random-string-generator";
const TITLE = "Random String Generator: Secure Text, Hex, Tokens & Passwords";
const DESCRIPTION = "Generate up to 500 secure random strings in your browser. Pick hex, base64url, UUID v4, PINs or a custom alphabet. Copy or download as text.";
const SOCIAL = generatorSocial({ card: "random-string-generator", title: TITLE, description: DESCRIPTION, alt: "Random String Generator" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};


const FAQ = [
  { question: "How long can a string be?", answer: "Choose 1 to 256 generated characters, plus any fixed API prefix. UUID v4 has a fixed length of 36 characters including hyphens." },
  { question: "Are the strings generated securely?", answer: "The page uses your browser’s Web Crypto random values and rejection sampling for alphabet selection." },
  { question: "Can I generate more than one string?", answer: "Choose up to 500 strings. Copy a single line, copy the full batch or download a text file using your chosen separator." },
  { question: "What does no repeated characters mean?", answer: "The same character appears at most once inside each string. The option is limited by the alphabet size and does not guarantee distinct strings across a batch." },
  { question: "Does the prefix add entropy?", answer: "A fixed prefix adds no random bits. The meter describes the randomly selected portion of each string." },
  { question: "What can someone see in the URL?", answer: "They can see preset and numeric options. Generated strings, custom alphabets and editable prefixes stay in the browser state." },
];

export default function RandomStringGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random String Generator"
      heading={["Random String", "Generator"]}
      intro="Generate secure random strings in batches, from hex and UUIDs to passwords."
      description={DESCRIPTION}
      updated="2026-12-06"
      compactHeroOnMobile
      faq={FAQ}
      related={[
        { href: "/random-password-generator", label: "Random password generator" },
        { href: "/random-letter-generator", label: "Random letter generator" },
        { href: "/random-word-generator", label: "Random word generator" },
        { href: "/random-number-generator", label: "Random number generator" },
        { href: "/username-generator", label: "Username generator" },
      ]}
      inShort="Make secure random strings from a preset or custom alphabet. Choose length, batch size and export separator, then copy or download the results."
      content={
        <>
          <SectionTitle>Which preset should I use?</SectionTitle>
          <GeneratorGuideTable columns={["Use", "Settings"]} rows={[
            ["Readable reference", "Alphanumeric with ambiguous characters excluded"],
            ["Hex token", "Hex, 32 lowercase hexadecimal characters"],
            ["URL-safe text", "Base64url alphabet, no padding"],
            ["Numeric code", "Digits / PIN with a length accepted by the destination"],
            ["Identifier", "UUID v4 with its fixed version and variant bits"],
            ["Application token", "API key with an editable prefix and random body"],
            ["Password", "Password preset with uppercase, lowercase, digits and symbols"],
          ]} />
          <SectionTitle>How random is it?</SectionTitle>
          <p><code>crypto.getRandomValues</code> draws from the browser’s cryptographic source. Rejection sampling discards values that would make some characters more likely than others. With replacement, entropy is length × log₂(alphabet size). Without repeats the available alphabet shrinks after each character.</p>
          <SectionTitle>Generate random text in code</SectionTitle>
          <p>These examples generate 16 random bytes and write them as 32 hex characters.</p>
          <div className="space-y-3 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-white/5 [&_pre]:p-3">
            <div>JavaScript<pre><code>{'Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, "0")).join("")'}</code></pre></div>
            <div>Python<pre><code>{"import secrets\nprint(secrets.token_hex(16))"}</code></pre></div>
            <div>Bash<pre><code>openssl rand -hex 16</code></pre></div>
          </div>
        </>
      }
    >
      <RandomStringGenerator />
    </GeneratorPageShell>
  );
}
