import type { Metadata } from "next";
import LocaleToolPage from "@/components/LocaleToolPage";
import { FR_WOULD_YOU_RATHER } from "@/data/frenchTopics";
import { FR_SIBLINGS, frCopy } from "@/data/frPageCopy";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const path = "/fr/tu-preferes";
const COUNT = FR_WOULD_YOU_RATHER.reduce((n, g) => n + g.topics.length, 0);

// Rollback 2026-12-17 (Item #1688 Wave-13):
// old title (52): `Tu Préfères : ${COUNT} Questions Drôles et Dilemmes (2026)`
// old description (166): `Questions « Tu préfères » : ${COUNT} dilemmes classiques, drôles, difficiles, entre amis et en couple. Tire un dilemme au hasard et fais voter tout le monde. Gratuit.`
// Rollback 2026-12-18 (Item #1763 Wave-24):
// old title (55): `Tu Préfères : ${COUNT} Questions en 1 Clic (Sans Inscription)`
// old description (150): `Générateur « Tu préfères » : ${COUNT} questions drôles, difficiles, entre amis et en couple à tirer en 1 clic sans répétition. Gratuit, sans inscription.`
const TITLE = `Tu Préfères : ${COUNT} Questions Drôles, Amis & Couple (Gratuit)`;
const DESCRIPTION = `Jeu « Tu préfères » gratuit en 1 clic : ${COUNT} questions drôles, difficiles, entre amis et en couple. Copie WhatsApp, sans répétition ni inscription.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: path, languages: hreflangAlternates("/would-you-rather") },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${path}`,
    siteName: "Random Topics",
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function FrWouldYouRatherPage() {
  return (
    <LocaleToolPage
      path={path}
      groups={FR_WOULD_YOU_RATHER}
      englishHref="/would-you-rather"
      title={`Tu préfères ? ${COUNT} questions drôles, amis & couple`}
      lead={`Appuie sur « Tirer un dilemme » pour lancer un « Tu préfères » parmi ${COUNT} questions en 5 catégories (classiques, drôles, difficiles, entre amis et en couple) — prêt à copier sur WhatsApp ou Discord. Gratuit, sans répétition ni inscription.`}
      buttonLabel="Tirer un dilemme"
      copy={frCopy("Would You Rather", "Tirer un dilemme")}
      siblings={FR_SIBLINGS}
      howTo={[
        "Choisis une catégorie : classiques, drôles, dilemmes, amis ou couple.",
        "Appuie sur « Tirer un dilemme » et lis la question à voix haute.",
        "Chacun répond, puis explique son choix : c'est là que la discussion devient amusante.",
        "Tire un nouveau dilemme quand tout le monde a répondu.",
      ]}
      faq={[
        { question: "Comment jouer à Tu préfères en ligne gratuitement ?", answer: "Clique sur « Tirer un dilemme » pour afficher une question avec deux choix, lis-la à voix haute et demande à chaque joueur de trancher puis de justifier son choix. Il n'y a ni gagnant ni perdant : le but est de débattre et de rire." },
        { question: "Quelles questions Tu préfères choisir pour une soirée entre amis ?", answer: "Filtre sur la catégorie « Entre amis » pour des dilemmes taillés pour les soirées, ou choisis « Drôles » et « Dilemmes difficiles » pour lancer un débat animé avec un grand groupe." },
        { question: "Y a-t-il des questions Tu préfères pour les couples ?", answer: "Oui, la catégorie « En couple » regroupe des choix pensés pour mieux se connaître, discuter de vos préférences et passer un bon moment à deux sans pression." },
        { question: "Les 40 dilemmes se répètent-ils lors d'une partie ?", answer: "Non, le générateur mélange la liste de ta catégorie et évite toute répétition jusqu'à ce que l'ensemble des 40 questions ait été tiré." },
        { question: "Peut-on utiliser ce générateur Tu préfères en 1 clic sans inscription ?", answer: "Oui, l'outil est 100 % gratuit, sans compte ni inscription, fonctionne sur mobile comme sur ordinateur et ne demande aucun téléchargement." },
        { question: "Comment jouer à Tu préfères à distance sur WhatsApp, Discord ou en visio ?", answer: "Appuie sur « Tirer un dilemme » puis clique sur « Copier » pour coller instantanément la question dans un groupe WhatsApp, Discord ou une visio et faire voter tout le monde." },
      ]}
    />
  );
}
