import type { CareerStory } from "@/lib/opportunities";

export default function CareerStories({ stories }: { stories: CareerStory[] }) {
  if (!stories.length) return null;
  return (
    <section className="mt-8">
      <h2 className="text-xl font-semibold">A day in the life</h2>
      <p className="mt-1 text-sm text-slate-500">
        <span className="mr-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-800">Sample data</span>
        Made-up stories that show what the work can feel like. Talk to real people in the field too.
      </p>
      <div className="mt-3 grid gap-3">
        {stories.map((s) => (
          <figure key={s.id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <blockquote className="text-slate-700">&ldquo;{s.story}&rdquo;</blockquote>
            <figcaption className="mt-2 text-sm text-slate-500">
              {s.person_name}, {s.years_experience} year{s.years_experience === 1 ? "" : "s"} in the field
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
