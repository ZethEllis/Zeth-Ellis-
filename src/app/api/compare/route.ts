import { NextResponse } from "next/server";
import { runComparison } from "@/lib/compare";

/**
 * POST /api/compare  body: { "careers": ["electrician", "teacher"] }
 * Signed-in users only. The AI compares 2-3 careers using this site's data, and the answer is saved
 * to the user's account (shown on My shortlist).
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const result = await runComparison(body?.careers);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ text: result.text, saved: result.saved, id: result.id });
}
