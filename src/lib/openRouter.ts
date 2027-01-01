import "server-only";

export function openRouterRequest(title: string, signal: AbortSignal, body: object) {
  return fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    cache: "no-store",
    signal,
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://randomtopics.app",
      "X-Title": title,
    },
    body: JSON.stringify(body),
  });
}
