import { MODEL, askGemini, isAiConfigured } from "@/lib/ai";
import { getCareer } from "@/lib/careers";
import { fetchLiveJobs } from "@/lib/liveJobs";
import { getEvents, getJobPostings, getPrograms } from "@/lib/opportunities";
import { parsePay, payback } from "@/lib/pay";
import { createClient } from "@/lib/supabase/server";

export const PLAN_PROMPT =
  "You help Canadian high school and university students plan a career. Write a step-by-step action plan for the next 12 months " +
  "for a student interested in the career below. Use only the facts given. Give 5 to 7 numbered steps, each one sentence or two, " +
  "in order, saying when to do it (for example 'This month', 'By spring'). Name a specific training program, an event if one fits, " +
  "and what the live job ads show employers are asking for. End with one sentence of encouragement. Keep it under 250 words, plain text, no headings.";

/** How many plans one account can ask for in 24 hours. Keeps AI costs predictable. */
export const DAILY_PLAN_LIMIT = 5;

export type PlanResult =
  | { ok: true; text: string; saved: boolean; usedLiveJobs: boolean; id?: string }
  | { ok: false; status: number; error: string };

/**
 * Builds a 12-month action plan for one saved career. The AI receives this site's facts (cheapest program and its payback,
 * sample jobs, events) plus live Adzuna job ads, and the answer is saved to the user's account.
 * Rules enforced here in code: signed in, a real career, already on the user's shortlist, and at most 5 plans a day.
 */
export async function runPlan(rawSlug: unknown): Promise<PlanResult> {
  if (!isAiConfigured()) return { ok: false, status: 503, error: "The AI isn't set up yet." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, status: 401, error: "Sign in to make a plan." };

  const career = typeof rawSlug === "string" ? await getCareer(rawSlug) : undefined;
  if (!career) return { ok: false, status: 400, error: "Unknown career." };

  const { data: saved } = await supabase.from("saved_careers").select("career_slug").eq("career_slug", career.slug).maybeSingle();
  if (!saved) return { ok: false, status: 403, error: "Save this career to your shortlist first, then make a plan." };

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await supabase.from("career_plans").select("id", { count: "exact", head: true }).gte("created_at", since);
  if ((count ?? 0) >= DAILY_PLAN_LIMIT) {
    return { ok: false, status: 429, error: `You've made ${DAILY_PLAN_LIMIT} plans today. Try again tomorrow.` };
  }

  const [programs, jobs, events, live] = await Promise.all([
    getPrograms(career.slug),
    getJobPostings(career.slug),
    getEvents(career.slug),
    fetchLiveJobs(career),
  ]);

  // The payback numbers come from the same calculator the career page shows, so the plan and the page agree.
  const pay = parsePay(career.salary_range);
  const training = programs
    .slice(0, 3)
    .map((p) => {
      const r = pay ? payback(p, pay.min, 0.2) : null;
      return `${p.name} at ${p.school?.name ?? "a school"} (${p.school?.city ?? ""}): ${p.length_months} months, $${p.tuition_per_year}/year` +
        (r ? `, about $${r.totalTuition} total, paid back in about ${r.yearsToPayBack.toFixed(1)} years saving 20% of take-home pay` : "");
    })
    .join("; ");
  const liveJobs = live.ok ? live.jobs : [];

  const facts = [
    `Career: ${career.title}. ${career.summary}`,
    `Pay: ${career.salary_range}. Education: ${career.education}. Outlook: ${career.outlook}. Skills: ${career.skills.join(", ")}.`,
    `Training programs (sample): ${training || "none listed"}.`,
    `Sample job openings: ${jobs.slice(0, 3).map((j) => `${j.title}, ${j.level}, $${j.salary_min}-$${j.salary_max}`).join("; ") || "none"}.`,
    `Upcoming events (sample): ${events.slice(0, 3).map((e) => `${e.title}, ${e.kind}, ${e.city}, ${e.starts_on}`).join("; ") || "none"}.`,
    `Live job ads in Canada right now: ${liveJobs.map((j) => `${j.title} at ${j.company}, ${j.location}`).join("; ") || "not available"}.`,
  ].join("\n");

  let text: string;
  try {
    text = await askGemini(PLAN_PROMPT, facts);
  } catch (e) {
    const reason = e instanceof Error ? e.message : String(e);
    console.error("AI plan failed:", reason);
    return { ok: false, status: 502, error: `The AI couldn't answer right now (${reason}).` };
  }

  const clean = text.replace(/[#*_`]/g, "").trim().slice(0, 4000);
  if (!clean) return { ok: false, status: 502, error: "The AI couldn't answer right now (empty reply)." };

  const { data, error } = await supabase
    .from("career_plans")
    .insert({ user_id: user.id, career_slug: career.slug, body: clean, model: MODEL() })
    .select("id")
    .single();
  if (error) console.error("Saving AI plan failed:", error.message);
  return { ok: true, text: clean, saved: !error, usedLiveJobs: liveJobs.length > 0, id: data?.id };
}
