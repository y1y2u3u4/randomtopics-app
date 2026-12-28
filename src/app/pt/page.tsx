import type { Metadata } from "next";
import { withSocial } from "@/lib/metadata/social";
import LocaleToolPage from "@/components/LocaleToolPage";
import { PT_CONVERSATION, PT_DEBATE, PT_QOTD } from "@/data/portugueseTopics";
import { ptCopy } from "@/data/ptPageCopy";
import { allLocaleSiblings } from "@/lib/localePages";
import { hreflangAlternates } from "@/i18n/config";

const path = "/pt";

// Home deck: a spread of the conversation, debate and question-of-the-day
// decks already used by the inner /pt pages, so the first screen works at once.
const prefixed = (groups: typeof PT_CONVERSATION, prefix: string) => groups.map((g) => ({ ...g, id: `${prefix}-${g.id}` }));
const GROUPS = [...prefixed(PT_CONVERSATION, "conversa"), ...prefixed(PT_DEBATE, "debate"), ...prefixed(PT_QOTD, "pergunta")];
const COUNT = GROUPS.reduce((n, g) => n + g.topics.length, 0);

// Old title (rollback, 2026-12-28 Item #2333, 67 chars): "Gerador de Temas Aleatórios: Sorteie um Tema Grátis | Random Topics"
// Old desc  (rollback, 2026-12-28 Item #2333, 175 chars): `Gerador de temas aleatórios em português: sorteie um assunto para conversar, debater, escrever ou apresentar. ${COUNT} temas por categoria, sem repetir. Grátis e sem cadastro.`
const TITLE = `Gerador de Temas Aleatórios: ${COUNT} Temas Grátis (1 Clique)`;
const DESCRIPTION = `Gerador de temas aleatórios grátis em português: sorteie ${COUNT} temas para conversar, debater, apresentar ou escrever sem repetir. 1 clique, sem cadastro.`;

export const metadata: Metadata = withSocial({
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "gerador de temas aleatórios",
    "gerador de temas",
    "temas aleatórios",
    "sorteador de temas",
    "roleta de temas",
    "assuntos para conversar",
  ],
  alternates: { canonical: path, languages: hreflangAlternates("/") },
});

const PT_QUICK_LINKS = [
  { emoji: "🎡", label: "Roleta de Temas", href: "/pt/roleta-de-temas" },
  { emoji: "📅", label: "Pergunta do Dia", href: "/pt/pergunta-do-dia" },
  { emoji: "🤔", label: "Você Prefere?", href: "/pt/voce-prefere" },
  { emoji: "💬", label: "Assuntos para Conversar", href: "/pt/temas-para-conversar" },
  { emoji: "⚔️", label: "Temas para Debate", href: "/pt/temas-para-debate" },
  { emoji: "🎤", label: "Temas para Apresentação", href: "/pt/temas-para-apresentacao" },
];

const PT_TRY_NEXT = [
  { href: "/pt/roleta-de-temas", label: "Roleta de temas", emoji: "🎡" },
  { href: "/pt/pergunta-do-dia", label: "Pergunta do dia", emoji: "📅" },
  { href: "/pt/voce-prefere", label: "Você prefere?", emoji: "🤔" },
  { href: "/pt/temas-para-conversar", label: "Assuntos para conversar", emoji: "💬" },
  { href: "/pt/temas-para-debate", label: "Temas para debate", emoji: "⚔️" },
  { href: "/pt/perguntas-engracadas", label: "Perguntas engraçadas", emoji: "😂" },
];

export default function PtHomePage() {
  return (
    <LocaleToolPage
      path={path}
      groups={GROUPS}
      englishHref="/"
      title="Gerador de Temas Aleatórios"
      lead={`Aperte o botão e receba um tema na hora. São ${COUNT} temas em português para puxar conversa, abrir um debate, treinar uma apresentação ou escrever uma redação — escolha a categoria ou sorteie de tudo um pouco.`}
      buttonLabel="Sortear tema"
      copy={ptCopy("Random Topic Generator", "Sortear tema")}
      siblings={allLocaleSiblings("pt")}
      quickLinks={PT_QUICK_LINKS}
      tryNext={PT_TRY_NEXT}
      dateModified="2026-12-28"
      howTo={[
        "Escolha uma categoria (conversa, debate ou pergunta do dia) ou deixe em «Todos».",
        "Aperte «Sortear tema»: o tema aparece no cartão.",
        "Não gostou? Sorteie de novo; nada se repete até acabar a lista.",
        "Use «Copiar» para mandar o tema para o grupo ou abra uma das páginas abaixo para temas mais específicos.",
      ]}
      faq={[
        { question: "O que é um gerador de temas aleatórios?", answer: "É uma ferramenta que sorteia um tema de uma lista pronta com um clique. Serve para quando você precisa de assunto para conversar, de um tema de debate, redação ou apresentação e não sabe por onde começar." },
        { question: "Os temas se repetem?", answer: "Não. O gerador embaralha a lista e só repete um tema depois de mostrar todos da categoria escolhida." },
        { question: "Posso usar na sala de aula?", answer: "Sim. Os temas de debate e as perguntas do dia funcionam bem para aquecer a turma. Projete a página e deixe os alunos sortearem." },
        { question: "Precisa de cadastro ou pagamento?", answer: "Não. É grátis, sem cadastro, e funciona no celular e no computador." },
      ]}
    />
  );
}
