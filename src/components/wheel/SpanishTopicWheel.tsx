"use client";

import { getLocalizedTopics } from "@/data/topics.es";
import WheelGenerator from "../WheelGenerator";

// Keep the Spanish translation table out of the English wheel's initial bundle.
const topics = getLocalizedTopics("es");

export default function SpanishTopicWheel(props: { title: string; subtitle: string }) {
  return <WheelGenerator {...props} locale="es" topics={topics} />;
}
