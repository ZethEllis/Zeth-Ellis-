import { NextResponse } from "next/server";
import { runPlan } from "@/lib/plan";
import { createClient } from "@/lib/supabase/server";

/** GET /api/plan: the signed-in user's saved action plans, newest first. */
export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { data, error } = await supabase
    .from("career_plans")
    .select("id, career_slug, body, created_at")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Couldn't load plans." }, { status: 500 });
  return NextResponse.json({ plans: data });
}

/** POST /api/plan { career }: makes a 12-month AI action plan for a career on the user's shortlist and saves it. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const result = await runPlan(body?.career);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result);
}

/** DELETE /api/plan?id=: deletes one of the user's plans. */
export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
  const { error } = await supabase.from("career_plans").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "Couldn't delete." }, { status: 500 });
  return new NextResponse(null, { status: 204 });
}
