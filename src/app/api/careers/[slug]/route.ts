import { NextResponse } from "next/server";
import { getCareer } from "@/lib/careers";
import { getJobPostings, getPrograms } from "@/lib/opportunities";

/** GET /api/careers/<slug>: one career (public) with its training programs and sample job postings. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const career = await getCareer(slug);
  if (!career) return NextResponse.json({ error: "Unknown career." }, { status: 404 });
  const [programs, sampleJobs] = await Promise.all([getPrograms(slug), getJobPostings(slug)]);
  return NextResponse.json({ career, programs, sampleJobs, note: "Programs and sample jobs are synthetic sample data." });
}
