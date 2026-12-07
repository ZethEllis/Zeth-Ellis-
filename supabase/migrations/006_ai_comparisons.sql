-- AI comparisons written on /compare are saved to the user's account and shown on their shortlist.
create table if not exists public.ai_comparisons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  career_slugs text[] not null check (cardinality(career_slugs) between 2 and 3),
  body text not null check (char_length(body) between 1 and 4000),
  model text not null,
  created_at timestamptz not null default now()
);

create index if not exists ai_comparisons_user_created on public.ai_comparisons (user_id, created_at desc);

alter table public.ai_comparisons enable row level security;

create policy "own comparisons: select" on public.ai_comparisons for select using (auth.uid() = user_id);
create policy "own comparisons: insert" on public.ai_comparisons for insert with check (auth.uid() = user_id);
create policy "own comparisons: delete" on public.ai_comparisons for delete using (auth.uid() = user_id);
