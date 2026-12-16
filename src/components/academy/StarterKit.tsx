"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { PrimaryButton } from "../ui/Buttons";
import { LabelText, Rule } from "../ui/Typography";
import { getVisitSource } from "@/lib/visit-source";

/**
 * The free Starter Kit on /free, the Instagram bio link: one sign-up for all
 * three freebies, so a visitor makes one decision instead of three.
 *
 * Styled exactly like the pricing calculator (her pick, 15 Dec 2026): its
 * black top section with the blush glow (serif heading, petal italic, gold
 * rule), then its blush section with a white petal-bordered card, the
 * calculator's fields and the petal "Start calculating" button.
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

/** The calculator's field label and box. */
const fieldLabel = "text-2xs font-sans font-medium tracking-widest uppercase text-vynl-gray-600";
const inputClass =
  "w-full rounded-xl border bg-white px-4 py-3 text-base font-sans text-vynl-black placeholder:text-vynl-gray-300 focus:outline-none focus:border-vynl-black transition-colors";

/** The calculator's petal "Start calculating" button. */
const petalButton = "bg-vynl-petal text-vynl-black hover:bg-vynl-rose border-none btn-shimmer";

function unlockAll() {
  try {
    for (const key of UNLOCK_KEYS) window.localStorage.setItem(key, "1");
  } catch {
    // Private browsing: the links below still carry ?access, so they open.
  }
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

  const done = status === "done";

  return (
    <>
      {/* The calculator's black top section with its blush glow on the right. */}
      <section className="relative overflow-hidden bg-vynl-black">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_85%_at_92%_30%,rgba(232,162,180,0.26),transparent)]" />
        <div className="relative mx-auto w-full max-w-xl px-6 pt-8 pb-12 md:pb-16">
          <p className="font-display text-xl tracking-ultra-wide text-vynl-white" aria-label="Vynl">
            VYNL
          </p>
          <div className="flex flex-col gap-6 pt-14">
            <div className="flex items-center gap-4">
              <Rule className="w-8" />
              <LabelText light>{unlocked ? (done ? "You’re in" : "Welcome back") : "Free for nail techs"}</LabelText>
            </div>
            <h1 className="font-display font-medium text-vynl-white text-balance leading-[1.0] tracking-tighter text-4xl md:text-5xl">
              {unlocked ? (
                done ? (
                  <>
                    Start here, <span className="italic text-vynl-petal">{firstName.trim()}.</span>
                  </>
                ) : (
                  <>
                    Your kit is <span className="italic text-vynl-petal">ready.</span>
                  </>
                )
              ) : (
                <>
                  Your free <span className="italic text-vynl-petal">starter kit.</span>
                </>
              )}
            </h1>
            <p className="text-base md:text-lg font-sans font-light text-vynl-gray-300 leading-relaxed">
              {!unlocked
                ? "Three tools from my Gel-X studio to yours. One sign-up, all three."
                : done
                  ? emailed
                    ? `We’ve emailed all three to ${email.trim()} too. Pick the one you need most right now.`
                    : "We couldn’t send your email just now, but you’re signed up, and this page will remember you on this device. Pick the one you need most right now."
                  : "All three are unlocked. Pick the one you need most right now."}
            </p>
          </div>
        </div>
      </section>

      {/* The calculator's blush section, with its white card. */}
      <section className="bg-vynl-smoke">
        <div className="mx-auto w-full max-w-xl flex flex-col px-6 pt-8 pb-10">
          {unlocked ? (
            <div className="flex flex-col">
            <ul className="flex flex-col gap-3">
              {TOOLS.map((tool) => (
                <li key={tool.number}>
                  <Link
                    href={tool.href}
                    onClick={() => track("starter_kit_open", { tool: tool.title })}
                    className="group flex items-center gap-4 bg-white rounded-3xl border border-vynl-petal px-6 py-5 hover:border-vynl-rose transition-colors"
                  >
                    <span className="font-display text-2xl text-vynl-rose-deep shrink-0">{tool.number}</span>
                    <span className="flex flex-col flex-1 min-w-0">
                      <span className="font-display text-xl text-vynl-black">{tool.cta}</span>
                      <span className="text-sm text-vynl-gray-500">{tool.title}</span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-vynl-rose-deep transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>

            <Link
              href="/academy"
              className="mt-8 self-center text-sm text-vynl-gray-600 underline underline-offset-4 hover:text-vynl-black"
            >
              See what’s inside Vynl Academy
            </Link>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-vynl-petal p-6 md:p-8 flex flex-col gap-6">
            <ul className="flex flex-col divide-y divide-vynl-petal">
              {TOOLS.map((tool) => (
                <li key={tool.number} className="flex items-baseline gap-3 py-3.5 first:pt-0">
                  <span className="font-display text-2xl text-vynl-rose-deep shrink-0">{tool.number}</span>
                  <span className="flex flex-col gap-1">
                    <span className="font-display text-lg leading-snug text-vynl-black">{tool.title}</span>
                    <span className="text-sm text-vynl-gray-500">{tool.line}</span>
                  </span>
                </li>
              ))}
            </ul>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-2">
                  <label htmlFor="kit-first" className={fieldLabel}>First name</label>
                  <input
                    id="kit-first"
                    type="text"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className={cn(inputClass, "border-vynl-gray-200")}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="kit-last" className={fieldLabel}>Last name</label>
                  <input
                    id="kit-last"
                    type="text"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={cn(inputClass, "border-vynl-gray-200")}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="kit-email" className={fieldLabel}>Email address</label>
                <input
                  id="kit-email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={cn(inputClass, error ? "border-red-400" : "border-vynl-gray-200")}
                />
              </div>
              <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
                <label htmlFor="kit-hp">Leave this empty</label>
                <input id="kit-hp" type="text" tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
              </div>
              {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
              <PrimaryButton type="submit" fullWidth disabled={status === "loading"} className={cn("mt-1", petalButton)}>
                {status === "loading" ? "Unlocking…" : "Get all three free"}
              </PrimaryButton>
              <p className="text-xs leading-relaxed text-vynl-gray-500">
                You’ll also join the Vynl Academy waitlist and be the first to hear when doors open. Unsubscribe
                any time. See our{" "}
                <a href="/privacy-policy" className="underline underline-offset-2">privacy policy</a>.
              </p>
            </form>
            </div>
          )}

          <p className="mt-12 text-center text-2xs font-sans font-medium tracking-widest uppercase text-vynl-gray-500">
            Vynl Academy · Cranebrook, Sydney
          </p>
        </div>
      </section>
    </>
  );
}
