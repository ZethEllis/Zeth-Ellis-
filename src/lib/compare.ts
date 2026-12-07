import { MODEL, askGemini, isAiConfigured } from "@/lib/ai";
import { getCareer } from "@/lib/careers";
import { getJobPostings, getPrograms } from "@/lib/opportunities";
import { createClient } from "@/lib/supabase/server";

export const COMPARE_PROMPT =
  "You help Canadian students explore careers. Compare the careers below in plain, friendly language for a high school or university student. " +
  "Use only the facts given. Cover pay, training time and cost, day-to-day work, and who each one suits. " +
  "Finish with one sentence on how to choose between them. Keep it under 220 words and use no headings.";

export type CompareResult =
  | { ok: true; text: string; saved: boolean; id?: string }
  | { ok: false; status: number; error: string };

/**
 * Asks the AI to compare 2-3 careers using only facts from this site's database, then saves the answer
 * to the signed-in user's account. The rules here are enforced in code, whatever the AI or the prompt says.
 */
export async function runComparison(rawSlugs: unknown): Promise<CompareResult> {
  if (!isAiConfigured()) return { ok: false, status: 503, error: "The AI isn't set up yet." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, status: 401, error: "Sign in to get an AI comparison." };

  // Rule: only real careers from this site, 2 to 3 of them, no duplicates.
  const slugs = Array.isArray(rawSlugs)
    ? [...new Set(rawSlugs.filter((s): s is string => typeof s === "string"))].slice(0, 3)
    : [];
  const careers = (await Promise.all(slugs.map(getCareer))).filter((c) => c !== undefined);
  if (careers.length < 2) return { ok: false, status: 400, error: "Pick at least two careers to compare." };

  const facts = await Promise.all(
    careers.map(async (c) => {
      const [jobs, programs] = await Promise.all([getJobPostings(c.slug), getPrograms(c.slug)]);
      return [
        `## ${c.title}`,
        `Summary: ${c.summary}`,
        `Pay: ${c.salary_range}. Education: ${c.education}. Outlook: ${c.outlook}.`,
        `Skills: ${c.skills.join(", ")}. Work settings: ${c.work_settings.join(", ")}.`,
        `Sample jobs: ${jobs.slice(0, 3).map((j) => `${j.title} ($${j.salary_min}-$${j.salary_max})`).join("; ") || "none"}.`,
        `Training: ${programs.slice(0, 2).map((p) => `${p.name}, ${p.length_months} months, $${p.tuition_per_year}/year`).join("; ") || "none"}.`,
      ].join("\n");
    }),
  );

  let text: string;
  try {
    text = await askGemini(COMPARE_PROMPT, facts.join("\n\n"));
  } catch (e) {
    const reason = e instanceof Error ? e.message : String(e);
    console.error("compareWithAI failed:", reason);
    return { ok: false, status: 502, error: `The AI couldn't answer right now (${reason}).` };
  }

  // Rule: plain text only, and never longer than the database allows.
  const clean = text.replace(/[#*_`]/g, "").trim().slice(0, 4000);
  if (!clean) return { ok: false, status: 502, error: "The AI couldn't answer right now (empty reply)." };

  const { data, error } = await supabase
    .from("ai_comparisons")
    .insert({ user_id: user.id, career_slugs: careers.map((c) => c.slug), body: clean, model: MODEL() })
    .select("id")
    .single();
  if (error) console.error("Saving AI comparison failed:", error.message);
  return { ok: true, text: clean, saved: !error, id: data?.id };
}
