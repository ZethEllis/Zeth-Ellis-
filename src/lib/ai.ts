export const MODEL = () => process.env.OPENROUTER_MODEL?.trim() || "google/gemini-2.5-flash";

/** True when an OpenRouter key is set (in Vercel env vars or .env.local). */
export const isAiConfigured = () => Boolean(process.env.OPENROUTER_API_KEY?.trim());

/** Sends one prompt to Gemini through OpenRouter and returns the reply text. Throws on failure. */
export async function askGemini(system: string, prompt: string): Promise<string> {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY?.trim()}`,
      "Content-Type": "application/json",
      "X-Title": "Career E-Sandbox",
    },
    body: JSON.stringify({
      model: MODEL(),
      // Newer Gemini models "think" before answering, and that thinking counts toward max_tokens.
      // Keep thinking short and leave room for a full answer; the prompts still ask for under ~250 words.
      max_tokens: 2000,
      reasoning: { effort: "low", exclude: true },
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) {
    // OpenRouter explains refusals (no credit, unknown model, bad key) in the body; keep it so the cause is visible.
    const body = await res.json().catch(() => null);
    throw new Error(`OpenRouter ${res.status}: ${body?.error?.message ?? res.statusText}`);
  }
  const data = await res.json();
  const choice = data.choices?.[0];
  const text: string | undefined = choice?.message?.content;
  if (!text) throw new Error(choice?.finish_reason === "length" ? "The reply was cut off" : "Empty reply");
  return text.trim();
}
