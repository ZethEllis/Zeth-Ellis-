import Link from "next/link";
import PageTitle from "@/components/PageTitle";

export const metadata = { title: "Privacy — Career E-Sandbox" };

const item = "mt-1 text-slate-600";

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl">
      <PageTitle title="Privacy" subtitle="What Career E-Sandbox keeps, and why. In plain language." />
      <div className="grid gap-6 rounded-2xl bg-white p-6 shadow-sm">
        <section>
          <h2 className="font-semibold">You don't need an account to explore</h2>
          <p className={item}>
            The quiz, the sandbox, career pages and side-by-side comparison all work without signing in. Your quiz answers stay in your
            browser unless you sign in and choose to save them.
          </p>
        </section>
        <section>
          <h2 className="font-semibold">What we store if you sign in</h2>
          <ul className={`${item} list-disc pl-5`}>
            <li>Your email address, so you can sign in.</li>
            <li>The careers you save to your shortlist.</li>
            <li>Your quiz results, so you can reopen them.</li>
            <li>AI comparisons and action plans you ask for, so you can read them again.</li>
          </ul>
          <p className={item}>
            That's all. We don't ask for your name, age, school, location or anything else, because the product doesn't need it.
          </p>
        </section>
        <section>
          <h2 className="font-semibold">Who can see it</h2>
          <p className={item}>
            Only you. The database uses row level security, so each account can only read and change its own saved careers, quiz results,
            comparisons and plans. Nothing is shared or sold.
          </p>
        </section>
        <section>
          <h2 className="font-semibold">Outside services</h2>
          <p className={item}>
            When you click Compare with AI or Make my plan, the careers' facts from this site and public job ads (not your email or any personal details) are sent to an AI
            model through OpenRouter. Live job ads come from Adzuna; your browser asks our server, and our server asks Adzuna, so Adzuna
            never sees who you are.
          </p>
        </section>
        <section>
          <h2 className="font-semibold">Sample data</h2>
          <p className={item}>
            Training programs and sample job openings are made-up examples, labelled "Sample data". Live job ads are real.
          </p>
        </section>
        <section>
          <h2 className="font-semibold">Removing your data</h2>
          <p className={item}>
            You can delete saved careers, AI comparisons and action plans yourself on{" "}
            <Link href="/dashboard" className="text-brand-700 hover:underline">My shortlist</Link>. To delete your whole account, contact
            the project owner and it will be removed with everything linked to it.
          </p>
        </section>
      </div>
    </article>
  );
}
