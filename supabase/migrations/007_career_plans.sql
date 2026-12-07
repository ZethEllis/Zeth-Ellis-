-- AI action plans: a step-by-step plan for one saved career, written by the AI from this site's facts
-- (programs, sample jobs) plus live Adzuna job ads, and saved to the user's account.
create table if not exists public.career_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  career_slug text not null references public.careers(slug) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  model text not null,
  created_at timestamptz not null default now()
);

create index if not exists career_plans_user_created on public.career_plans (user_id, created_at desc);

alter table public.career_plans enable row level security;

create policy "Users read their own plans" on public.career_plans
  for select using (auth.uid() = user_id);
create policy "Users add their own plans" on public.career_plans
  for insert with check (auth.uid() = user_id);
create policy "Users delete their own plans" on public.career_plans
  for delete using (auth.uid() = user_id);
