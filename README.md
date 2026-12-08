# Career E-Sandbox

Career E-Sandbox helps Canadian high school and university students explore careers by moving sliders, seeing ranked matches with their reasons, and comparing careers side by side. It adds live Canadian job ads (Adzuna) and an AI comparison (Gemini through OpenRouter) on top of a Supabase database of 30 careers.

Live site: https://zeth-ellis.vercel.app

---

## 1. Stack and how the parts fit

| Part | What it is | Where |
| --- | --- | --- |
| Frontend + server | Next.js 15 (App Router), React 19, TypeScript, Tailwind 4 | `src/app`, `src/components` |
| Database + auth | Supabase (Postgres, Row Level Security, email link / password / Google / GitHub sign-in) | `supabase/migrations`, `src/lib/supabase` |
| External API | Adzuna jobs API, called only from the server | `src/app/api/live-jobs/route.ts` |
| AI | Gemini 2.5 Flash through OpenRouter, called only from the server | `src/lib/ai.ts`, `src/lib/compare.ts` |
| Hosting | Vercel (builds every push to `main`) | `vercel.json` |

```
Browser ──> Next.js pages + /api routes (Vercel) ──> Supabase (careers, user data, RLS)
                                    ├──> Adzuna (live job ads, cached 6 h)
                                    └──> OpenRouter / Gemini (AI comparison)
```

Secret keys only exist on the server. Anything prefixed `NEXT_PUBLIC_` is safe to reach the browser; nothing else is.

## 2. Run it locally

Needs Node 20+.

```bash
npm install
cp .env.example .env.local     # then fill in the values (section 3)
npm run dev                    # http://localhost:3000
```

Without Supabase values the app still runs on the 30 bundled careers (`src/data/careers.ts`), with sign-in turned off.

Checks before pushing:

```bash
npx tsc --noEmit
npm run build
```

## 3. Environment variables

Set these in `.env.local` locally and in **Vercel → project `zeth-ellis-` → Settings → Environment Variables** (Production and Preview). Redeploy after changing them. Never commit values.

| Name | Required | What it's for | Where to get it |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_SUPABASE_ANON_KEY`) | Yes | Public browser key; Row Level Security protects the data | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Only for `npm run seed` | Admin key for loading seed data. Never put it in Vercel or the browser | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SITE_URL` | Yes in production | Where sign-in emails send people back | Your live URL |
| `OPENROUTER_API_KEY` | For AI compare | Pays for AI calls. Set a credit limit on the key | openrouter.ai → Keys |
| `OPENROUTER_MODEL` | Yes, in practice | The model to use. The code default `google/gemini-2.5-flash` was retired by OpenRouter in Dec 2026, so set a current Gemini Flash model here | openrouter.ai/models |
| `ADZUNA_APP_ID` | For live jobs | Adzuna app ID | developer.adzuna.com → Dashboard → API Access Details |
| `ADZUNA_APP_KEY` | For live jobs | Adzuna app key (free) | same page |

If the AI or Adzuna keys are missing or wrong, the site still works: those sections show a friendly message and the server log explains why.

## 4. Database setup and seed data

1. Create a Supabase project.
2. In **SQL Editor**, run every file in `supabase/migrations/` in order (`001` to `007`).
3. Load the careers: `npm run seed` (uses `SUPABASE_SERVICE_ROLE_KEY` from `.env.local`). Migration `004` already inserts the sample schools, programs, employers, job postings, stories and events; `005` adds lookup tables.
4. In **Authentication → URL Configuration**, set Site URL to your live URL and add `https://<your-domain>/**` and `https://*-<your-vercel-team>.vercel.app/**` to Redirect URLs (needed for email links and password reset).

### Tables

| Table | Holds | Who can read / write |
| --- | --- | --- |
| `careers` | 30 careers: summary, pay, education, outlook, skills, interest/work-style profiles | Everyone reads |
| `quiz_results` | A user's saved quiz answers (encoded) | Owner only |
| `saved_careers` | A user's shortlist | Owner only |
| `ai_comparisons` | AI comparisons a user asked for (2-3 career slugs, text, model) | Owner only |
| `career_plans` | AI 12-month action plans a user asked for (career slug, text, model) | Owner only |
| `schools`, `programs` | Where to train (synthetic) | Everyone reads |
| `employers`, `job_postings` | Sample job openings (synthetic) | Everyone reads |
| `career_stories`, `events` | Synthetic supporting content | Everyone reads |
| 12 lookup tables (`provinces`, `cities`, `credentials`, `salary_ranges`, …) | Allowed values, referenced by foreign keys | Everyone reads |

Row Level Security is on for every table. Volumes today: 30 careers, 60 programs, 8 schools, 90 job postings, 18 employers, 30 stories, 12 events. **Schools, programs, employers, job postings, stories and events are synthetic** and are labelled "Sample data" in the app.

## 5. Deployment

- **Vercel**: the project `zeth-ellis-` deploys `main` to production on every push; every pull request gets a preview URL. (The repo is also connected to two older projects, `careerexploration` and `careerexploration2`; they are not the live site.)
- **Custom domain**: add it in Vercel → Settings → Domains, then create the DNS records Vercel shows at your DNS provider (for Cloudflare, add them in DNS with the proxy turned off, "DNS only"). Then add the domain to Supabase Redirect URLs and update `NEXT_PUBLIC_SITE_URL`.

## 6. Where the logic lives

| Feature | Files |
| --- | --- |
| Matching and ranking (three lenses: interests, work style, practical) | `src/lib/matching.ts`, `src/lib/sandbox.ts` |
| Quiz | `src/lib/quiz.ts`, `src/components/QuizRunner.tsx` |
| Sandbox page | `src/app/sandbox`, `src/components/Sandbox.tsx` |
| Career page (facts, training, live + sample jobs, stories, events) | `src/app/careers/[slug]/page.tsx` |
| Cost and payback calculator | `src/lib/pay.ts`, `src/components/PaybackCalculator.tsx` |
| AI action plan (rules, prompt, saving) | `src/lib/plan.ts`, `src/components/AiPlan.tsx`, `src/components/SavedPlans.tsx` |
| Events page with filters | `src/app/events/page.tsx`, `src/components/EventList.tsx` |
| AI comparison (rules, prompt, saving) | `src/lib/compare.ts`, `src/lib/ai.ts`, `src/components/AiCompare.tsx` |
| Live job ads | `src/lib/liveJobs.ts`, `src/app/api/live-jobs/route.ts`, `src/components/LiveJobs.tsx` |
| Sign in, sign out, password reset | `src/components/AuthForm.tsx`, `src/app/auth/callback`, `src/app/reset-password`, `src/app/actions.ts` |
| Session refresh + protecting `/dashboard` | `src/middleware.ts`, `src/lib/supabase/middleware.ts` |
| Shortlist page | `src/app/dashboard/page.tsx` |

### API endpoints

| Method | Address | What it does | Who can call |
| --- | --- | --- | --- |
| GET | `/api/careers?q=` | List careers, optional search | Anyone |
| GET | `/api/careers/{slug}` | One career with programs and sample jobs | Anyone |
| GET | `/api/live-jobs?career={slug}` | Up to 5 live Canadian job ads (Adzuna) | Anyone |
| GET | `/api/saved` | My shortlist | Signed in |
| POST | `/api/saved` `{ career }` | Add a career to my shortlist | Signed in |
| DELETE | `/api/saved?career={slug}` | Remove from my shortlist | Signed in |
| POST | `/api/compare` `{ careers: [..] }` | AI comparison of 2-3 careers, saved to my account | Signed in |
| GET | `/api/comparisons` | My saved AI comparisons | Signed in |
| DELETE | `/api/comparisons?id={id}` | Delete one of my comparisons | Signed in |
| GET | `/api/quiz-results` | My past quiz results | Signed in |
| GET | `/api/plan` | My saved action plans | Signed in |
| POST | `/api/plan` `{ career }` | AI 12-month action plan for a saved career, using live job ads; saved to my account | Signed in |
| DELETE | `/api/plan?id={id}` | Delete one of my plans | Signed in |
| GET | `/auth/callback` | Finishes email-link, OAuth and password-reset sign-in | Supabase redirects |

### Rules enforced in code (not left to the AI)

- AI compare requires sign-in, accepts only real career slugs, 2 to 3 of them, no duplicates.
- AI plans only for careers on the user's shortlist, at most 5 per account per day.
- The model only receives facts from this database (plus public live job ads for plans); replies are capped (8,000 tokens, with the model's thinking limited to 1,024), stripped of markdown and limited to 4,000 characters before saving.
- Users can only read or change their own rows (Row Level Security).
- Keys never leave the server; logs never print request URLs that contain keys.

## 7. Known issues and next steps

- Pay is stored as text (`"$70k–$110k"`). Next: store min/max numbers plus hourly/yearly so people can filter and sort by pay.
- Training programs and sample job postings are synthetic. Next: replace with real program data.
- One tester reported that naming a sandbox scenario didn't work for them; it worked in local testing, so it needs a check on the live site. Some testers also found the percentages and the perspectives table hard to read at first.
- Account deletion is manual (ask the owner). Next: a self-serve "delete my account" button.
- No automated tests yet. Next: Playwright tests for sign-in, quiz to sandbox, save, and compare.
- The free Supabase plan pauses after a week without activity; restore it from the Supabase dashboard.
