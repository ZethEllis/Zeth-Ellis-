import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** GET /api/comparisons: the signed-in user's saved AI comparisons, newest first. */
export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { data, error } = await supabase
    .from("ai_comparisons")
    .select("id, career_slugs, body, model, created_at")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Couldn't load comparisons." }, { status: 500 });
  return NextResponse.json({ comparisons: data });
}

/** DELETE /api/comparisons?id=<uuid>: removes one of the user's own comparisons (Row Level Security enforces "own"). */
export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { error } = await supabase.from("ai_comparisons").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "Couldn't delete it." }, { status: 500 });
  return NextResponse.json({ deleted: id });
}
