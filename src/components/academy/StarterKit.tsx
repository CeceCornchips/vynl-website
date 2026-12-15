"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { cn } from "@/lib/utils";
import { getVisitSource } from "@/lib/visit-source";

/**
 * The free Starter Kit on /free, the Instagram bio link: one sign-up for all
 * three freebies, so a visitor makes one decision instead of three.
 *
 * Styled in the Vynl Academy house style (9 Dec 2026), the same look as the
 * @vynlacademy feed: one font (Helvetica Neue), tight capitals, off-white page,
 * black ink and hairline rules. The page stands alone, without the site's menu
 * and footer (see STANDALONE_PAGES in the root layout).
 *
 * Visitors sign up with their first name, last name and email (saved as a lead
 * and added to the Academy waitlist by /api/starter-kit). Then the Gel-X
 * course and the AI Starter Pack unlock on this device (the same keys their
 * own pages use), and the page shows a link to each of the three. The link in
 * the welcome email (?access=kit) does the same on any other device.
 */

const KIT_KEY = "vynl-kit-access";
const UNLOCK_KEYS = [KIT_KEY, "vynl-gelx-access", "vynl-ai-access"];

const TOOLS = [
  {
    number: "01",
    title: "Pricing calculator",
    line: "What to charge for a Gel-X set, worked out in 5 minutes.",
    href: "/pricing-calculator",
    cta: "Price your sets",
  },
  {
    number: "02",
    title: "Gel-X retention mini-course",
    line: "Two short videos on making your sets last 4 to 8 weeks.",
    href: "/gel-x-retention?access=gelx#course",
    cta: "Watch the course",
  },
  {
    number: "03",
    title: "AI Starter Pack",
    line: "10 copy-and-paste prompts for captions, DMs and your booking policy.",
    href: "/ai-starter-pack?access=ai#pack",
    cta: "Open the prompts",
  },
];

/** The house font: one Swiss grotesk for everything on this page. */
const SWISS = '"Helvetica Neue", Helvetica, Arial, sans-serif';

const label = "text-[11px] font-medium uppercase tracking-[0.02em] text-[#7b7d7b]";
const headline = "[font-family:inherit] font-medium uppercase tracking-[-0.06em] leading-[0.88]";
const inputClass =
  "w-full rounded-lg border bg-white px-4 py-3.5 text-base text-[#111] placeholder:text-[#9a9c9a] focus:outline-none focus:border-[#111]";

function unlockAll() {
  try {
    for (const key of UNLOCK_KEYS) window.localStorage.setItem(key, "1");
  } catch {
    // Private browsing: the links below still carry ?access, so they open.
  }
}

/** The approved Vynl Academy lockup: VYNL over ACADEMY, tight and left aligned. */
function Mark() {
  return (
    <p className="text-[19px] font-medium uppercase leading-none tracking-[-0.075em]" aria-label="Vynl Academy">
      <span className="block">Vynl</span>
      <span className="block mt-[-0.14em]">Academy</span>
    </p>
  );
}

export function StarterKit() {
  const [unlocked, setUnlocked] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState(""); // honeypot: people never see it
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [emailed, setEmailed] = useState(true);
  const [error, setError] = useState("");
  const mountedAt = useRef<number | null>(null);

  // Already signed up on this device, or arrived from the welcome email.
  useEffect(() => {
    mountedAt.current = Date.now();
    let fromLink = false;
    try {
      fromLink = new URLSearchParams(window.location.search).get("access") === "kit";
      if (fromLink) unlockAll();
      if (fromLink || window.localStorage.getItem(KIT_KEY) === "1") setUnlocked(true);
    } catch {
      if (fromLink) setUnlocked(true);
    }
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      setError("Please enter your first and last name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setStatus("loading");
    try {
      const res = await fetch("/api/starter-kit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          company,
          elapsedMs: mountedAt.current ? Date.now() - mountedAt.current : undefined,
          source: getVisitSource(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; emailed?: boolean };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
      setEmailed(data.emailed !== false);
      setStatus("done");
      setUnlocked(true);
      unlockAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
      track("starter_kit_signup", { emailed: data.emailed !== false });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <div className="mx-auto w-full max-w-md flex flex-col min-h-[100svh] px-6 pt-8 pb-8" style={{ fontFamily: SWISS }}>
      <div className="flex items-end justify-between">
        <Mark />
        <p className={label}>Free for nail techs</p>
      </div>

      {unlocked ? (
        <div className="flex flex-col flex-1 pt-10">
          <p className={label}>{status === "done" ? "You’re in" : "Welcome back"}</p>
          <h1 className={`${headline} mt-3 text-[48px] md:text-[60px]`}>
            {status === "done" ? (
              <>
                Start here,
                <br />
                {firstName.trim()}.
              </>
            ) : (
              <>
                Your kit
                <br />
                is ready.
              </>
            )}
          </h1>
          <p className="mt-5 text-[15px] leading-[1.45] tracking-[-0.01em] text-[#555755]">
            {status === "done"
              ? emailed
                ? `We’ve emailed all three to ${email.trim()} too. Pick the one you need most right now.`
                : "We couldn’t send your email just now, but you’re signed up, and this page will remember you on this device. Pick the one you need most right now."
              : "All three are unlocked. Pick the one you need most right now."}
          </p>

          <ul className="mt-9 border-t border-[#111]">
            {TOOLS.map((tool) => (
              <li key={tool.number} className="border-b border-[#111]/15">
                <Link
                  href={tool.href}
                  onClick={() => track("starter_kit_open", { tool: tool.title })}
                  className="group flex items-center gap-4 py-5"
                >
                  <span className="w-7 shrink-0 text-[13px] font-medium tracking-[-0.01em] text-[#7b7d7b]">
                    {tool.number}
                  </span>
                  <span className="flex flex-col flex-1 min-w-0">
                    <span className="text-[20px] font-medium uppercase leading-none tracking-[-0.045em]">{tool.cta}</span>
                    <span className="mt-1.5 text-[13px] tracking-[-0.01em] text-[#7b7d7b]">{tool.title}</span>
                  </span>
                  <span
                    aria-hidden
                    className="shrink-0 text-[20px] leading-none transition-transform group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <Link
            href="/academy"
            className="mt-8 self-start text-[13px] tracking-[-0.01em] text-[#555755] underline underline-offset-4 hover:text-[#111]"
          >
            See what’s inside Vynl Academy
          </Link>
        </div>
      ) : (
        <div className="flex flex-col flex-1 pt-10">
          <h1 className={`${headline} text-[50px] md:text-[64px]`}>
            Your free
            <br />
            starter kit.
          </h1>
          <p className="mt-4 text-[15px] leading-[1.45] tracking-[-0.01em] text-[#555755]">
            Three tools from my Gel-X studio to yours. One sign-up, all three.
          </p>

          <ul className="mt-6 border-t border-[#111]">
            {TOOLS.map((tool) => (
              <li key={tool.number} className="flex gap-4 border-b border-[#111]/15 py-3">
                <span className="w-7 shrink-0 text-[13px] font-medium tracking-[-0.01em] text-[#7b7d7b]">
                  {tool.number}
                </span>
                <span className="flex flex-col">
                  <span className="text-[15px] font-medium uppercase tracking-[-0.03em]">{tool.title}</span>
                  <span className="mt-0.5 text-[13px] leading-[1.35] tracking-[-0.01em] text-[#7b7d7b]">{tool.line}</span>
                </span>
              </li>
            ))}
          </ul>

          <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="sr-only" htmlFor="kit-first">First name</label>
                <input
                  id="kit-first"
                  type="text"
                  autoComplete="given-name"
                  placeholder="First name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className={cn(inputClass, "border-[#dcd9d2]")}
                />
              </div>
              <div>
                <label className="sr-only" htmlFor="kit-last">Last name</label>
                <input
                  id="kit-last"
                  type="text"
                  autoComplete="family-name"
                  placeholder="Last name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className={cn(inputClass, "border-[#dcd9d2]")}
                />
              </div>
            </div>
            <div>
              <label className="sr-only" htmlFor="kit-email">Email address</label>
              <input
                id="kit-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={cn(inputClass, error ? "border-red-500" : "border-[#dcd9d2]")}
              />
            </div>
            <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
              <label htmlFor="kit-hp">Leave this empty</label>
              <input id="kit-hp" type="text" tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
            {error && <p className="text-[13px] text-red-600" role="alert">{error}</p>}
            <button
              type="submit"
              disabled={status === "loading"}
              className="mt-1 w-full rounded-full bg-[#111] py-4 text-[14px] font-medium uppercase tracking-[-0.01em] text-white transition-opacity hover:opacity-85 disabled:opacity-60"
            >
              {status === "loading" ? "Unlocking…" : "Get all three free"}
            </button>
            <p className="text-[12px] leading-[1.45] tracking-[-0.005em] text-[#7b7d7b]">
              You’ll also join the Vynl Academy waitlist and hear about our launch on 29 January. Unsubscribe any time.
              See our{" "}
              <a href="/privacy-policy" className="underline underline-offset-2">privacy policy</a>.
            </p>
          </form>
        </div>
      )}

      <p className={cn(label, "mt-12 border-t border-[#111]/15 pt-4")}>Vynl Academy · Cranebrook, Sydney</p>
    </div>
  );
}
