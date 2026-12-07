import { NextResponse } from "next/server";
import { getCareer } from "@/lib/careers";
import { createClient } from "@/lib/supabase/server";

async function signedIn() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, user };
}

/** GET /api/saved: the signed-in user's shortlist (saved career slugs). */
export async function GET() {
  const { supabase, user } = await signedIn();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { data, error } = await supabase.from("saved_careers").select("career_slug, created_at").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Couldn't load your shortlist." }, { status: 500 });
  return NextResponse.json({ saved: data });
}

/** POST /api/saved  body: { "career": "electrician" }: adds a real career to the user's shortlist. */
export async function POST(request: Request) {
  const { supabase, user } = await signedIn();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const career = typeof body?.career === "string" ? await getCareer(body.career) : undefined;
  if (!career) return NextResponse.json({ error: "Unknown career." }, { status: 404 });
  const { error } = await supabase.from("saved_careers").upsert({ user_id: user.id, career_slug: career.slug });
  if (error) return NextResponse.json({ error: "Couldn't save it." }, { status: 500 });
  return NextResponse.json({ saved: career.slug }, { status: 201 });
}

/** DELETE /api/saved?career=electrician: removes a career from the user's shortlist. */
export async function DELETE(request: Request) {
  const { supabase, user } = await signedIn();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const slug = new URL(request.url).searchParams.get("career");
  if (!slug) return NextResponse.json({ error: "Missing career." }, { status: 400 });
  const { error } = await supabase.from("saved_careers").delete().eq("user_id", user.id).eq("career_slug", slug);
  if (error) return NextResponse.json({ error: "Couldn't remove it." }, { status: 500 });
  return NextResponse.json({ removed: slug });
}
