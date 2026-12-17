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
const TITLE = `Tu Préfères : ${COUNT} Questions en 1 Clic (Sans Inscription)`;
const DESCRIPTION = `Générateur « Tu préfères » : ${COUNT} questions drôles, difficiles, entre amis et en couple à tirer en 1 clic sans répétition. Gratuit, sans inscription.`;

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
};

export default function FrWouldYouRatherPage() {
  return (
    <LocaleToolPage
      path={path}
      groups={FR_WOULD_YOU_RATHER}
      englishHref="/would-you-rather"
      title={`Tu préfères ? ${COUNT} questions et dilemmes en 1 clic`}
      lead={`Appuie sur « Tirer un dilemme » pour lancer une question « Tu préfères » parmi ${COUNT} choix en français — classiques, drôles, difficiles, amis et couple. Gratuit, sans répétition ni inscription.`}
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
        { question: "Quelles questions Tu préfères choisir pour une soirée entre amis ?", answer: "Filtre sur la catégorie « Entre amis » pour des dilemmes taillés pour les soirées, ou choisis « Drôles » pour lancer rapidement la discussion avec un grand groupe." },
        { question: "Y a-t-il des questions Tu préfères pour les couples ?", answer: "Oui, la catégorie « En couple » regroupe des choix pensés pour mieux se connaître, discuter de vos préférences et passer un bon moment à deux sans pression." },
        { question: "Les 40 dilemmes se répètent-ils lors d'une partie ?", answer: "Non, le générateur mélange la liste de ta catégorie et évite toute répétition jusqu'à ce que l'ensemble des questions ait été tiré." },
        { question: "Peut-on utiliser ce générateur Tu préfères en 1 clic sans inscription ?", answer: "Oui, l'outil est 100 % gratuit, sans compte ni inscription, fonctionne sur mobile comme sur ordinateur et permet de copier chaque question en un clic pour WhatsApp ou Discord." },
      ]}
    />
  );
}
