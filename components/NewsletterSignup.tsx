import { Mail } from "lucide-react";

const ACTION_URL = process.env.NEWSLETTER_ACTION_URL ?? "";

/**
 * "This Weekend in DFW" email capture. Plain HTML form POST to the ESP action
 * URL from env (Kit/Beehiiv free tier) — works with zero client JS. Until
 * NEWSLETTER_ACTION_URL is configured it renders a "coming soon" state.
 * Inline on city/weekend-guide pages and in the footer; never a popup.
 */
export default function NewsletterSignup({ compact = false }: { compact?: boolean }) {
  return (
    <section
      aria-label="Newsletter signup"
      className={`rounded-lg border border-neon-indigo/30 bg-surface-card ${
        compact ? "p-4" : "p-6"
      }`}
    >
      <h2
        className={`flex items-center gap-2 font-bold text-zinc-100 ${
          compact ? "text-base" : "text-xl"
        }`}
      >
        <Mail size={compact ? 16 : 20} className="text-neon-indigo" aria-hidden="true" />
        This Weekend in DFW
      </h2>
      <p className="mt-1.5 text-sm text-zinc-400">
        One Friday email: the weekend&apos;s best picks across the Metroplex.
        No spam, unsubscribe anytime.
      </p>
      {ACTION_URL !== "" ? (
        <form action={ACTION_URL} method="post" className="mt-3 flex flex-col gap-2 sm:flex-row">
          <label htmlFor={`newsletter-email-${compact ? "footer" : "inline"}`} className="sr-only">
            Email address
          </label>
          <input
            id={`newsletter-email-${compact ? "footer" : "inline"}`}
            type="email"
            name="email_address"
            required
            placeholder="you@example.com"
            className="w-full rounded-md border border-surface-edge bg-surface px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-neon-teal focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 rounded-md bg-neon-teal px-4 py-2 text-sm font-bold text-surface transition hover:bg-neon-tealBright"
          >
            Sign up free
          </button>
        </form>
      ) : (
        <p className="mt-3 inline-block rounded-md border border-dashed border-surface-edge px-3 py-2 text-xs font-medium uppercase tracking-widest text-zinc-500">
          Launching soon — check back Friday
        </p>
      )}
    </section>
  );
}
