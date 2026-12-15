"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { PrimaryButton } from "../ui/Buttons";
import { getVisitSource } from "@/lib/visit-source";

/**
 * The free Starter Kit on /free, the Instagram bio link: one sign-up for all
 * three freebies, so a visitor makes one decision instead of three.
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

const inputClass =
  "w-full rounded-xl border bg-white px-4 py-3 text-base text-vynl-black placeholder:text-vynl-gray-400 focus:outline-none focus:border-vynl-black";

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
      track("starter_kit_signup", { emailed: data.emailed !== false });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <p className="text-2xs font-medium tracking-widest uppercase text-vynl-champagne">Free for nail techs</p>
        <h1 className="font-display text-5xl md:text-6xl leading-[1.05]">
          Your free <span className="italic text-vynl-champagne-light">starter kit.</span>
        </h1>
        <p className="text-base md:text-lg leading-relaxed text-vynl-gray-300">
          Three tools from my Gel-X studio to yours: know what to charge, make your sets last, and spend less time on
          captions and DMs.
        </p>
      </div>

      <div className="rounded-3xl bg-white/5 border border-white/10 p-6 md:p-8 flex flex-col gap-6">
        {unlocked ? (
          <>
            <div className="flex flex-col gap-2">
              <p className="text-2xs font-medium tracking-widest uppercase text-vynl-champagne">
                {status === "done" ? "You’re in" : "Welcome back"}
              </p>
              <h2 className="font-display text-3xl leading-tight">
                {status === "done" ? `Start here, ${firstName.trim()}.` : "Your kit is ready."}
              </h2>
              <p className="text-sm leading-relaxed text-vynl-gray-300">
                {status === "done"
                  ? emailed
                    ? `We’ve emailed all three to ${email.trim()} too. Pick the one you need most right now.`
                    : "We couldn’t send your email just now, but you’re signed up, and this page will remember you on this device. Pick the one you need most right now."
                  : "All three are unlocked. Pick the one you need most right now."}
              </p>
            </div>
            <ul className="flex flex-col gap-3">
              {TOOLS.map((tool) => (
                <li key={tool.number}>
                  <Link
                    href={tool.href}
                    onClick={() => track("starter_kit_open", { tool: tool.title })}
                    className="group flex items-center gap-4 rounded-2xl bg-vynl-champagne-light text-vynl-black px-5 py-4 hover:bg-vynl-nude transition-colors"
                  >
                    <span className="font-display text-xl text-vynl-rose-deep w-7 shrink-0">{tool.number}</span>
                    <span className="flex flex-col flex-1 min-w-0">
                      <span className="text-base font-medium">{tool.cta}</span>
                      <span className="text-xs text-vynl-gray-600">{tool.title}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/academy"
              className="text-center text-sm text-vynl-gray-300 underline underline-offset-4 hover:text-vynl-white"
            >
              See what’s inside Vynl Academy
            </Link>
          </>
        ) : (
          <>
            <ul className="flex flex-col gap-4">
              {TOOLS.map((tool) => (
                <li key={tool.number} className="flex gap-3">
                  <Check className="h-5 w-5 mt-0.5 shrink-0 text-vynl-champagne" aria-hidden />
                  <span className="flex flex-col">
                    <span className="text-base font-medium text-vynl-white">{tool.title}</span>
                    <span className="text-sm text-vynl-gray-300">{tool.line}</span>
                  </span>
                </li>
              ))}
            </ul>
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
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
                    className={cn(inputClass, "border-transparent")}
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
                    className={cn(inputClass, "border-transparent")}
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
                  className={cn(inputClass, error ? "border-red-400" : "border-transparent")}
                />
              </div>
              <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
                <label htmlFor="kit-hp">Leave this empty</label>
                <input id="kit-hp" type="text" tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
              </div>
              {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
              <PrimaryButton
                type="submit"
                fullWidth
                disabled={status === "loading"}
                className="mt-1 bg-vynl-champagne-light text-vynl-black hover:bg-vynl-nude border-none"
              >
                {status === "loading" ? "Unlocking…" : "Get all three free"}
              </PrimaryButton>
              <p className="text-xs leading-relaxed text-vynl-gray-400">
                You’ll also join the Vynl Academy waitlist and hear about our launch on 29 January. Unsubscribe any
                time. See our{" "}
                <a href="/privacy-policy" className="underline underline-offset-2">privacy policy</a>.
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
