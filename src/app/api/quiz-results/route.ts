import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** GET /api/quiz-results: the signed-in user's past quiz results, newest first. */
export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { data, error } = await supabase.from("quiz_results").select("id, code, created_at").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Couldn't load results." }, { status: 500 });
  return NextResponse.json({ results: data });
}
