"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { Check, Copy, Download, ExternalLink, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { AI_PACK_PARTS, AI_PACK_STEPS, type AIPackPrompt } from "@/data/ai-starter-pack";
import { PrimaryButton } from "../ui/Buttons";
import { getVisitSource } from "@/lib/visit-source";
import { LIVE_TRAINING } from "@/data/live-training";

/**
 * The free AI Starter Pack on /ai-starter-pack.
 *
 * Visitors sign up with their first name, last name and email (saved as a lead
 * and added to the Academy waitlist by /api/ai-starter-pack), then all 10
 * prompts unlock on the page with copy buttons, plus the PDF to download. The
 * unlock is remembered on this device, and the link in the welcome email
 * (?access=ai) unlocks it on any other device.
 */

const STORAGE_KEY = "vynl-ai-access";
const PDF_URL = "/api/media/ai-starter-pack";

const inputClass =
  "w-full rounded-xl border bg-white px-4 py-3 text-base text-vynl-black placeholder:text-vynl-gray-400 focus:outline-none focus:border-vynl-black";

/** Highlights the [fill this in] parts of a prompt. */
function PromptText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\])/).map((piece, i) =>
        piece.startsWith("[") ? (
          <span key={i} className="text-vynl-rose-deep">
            {piece}
          </span>
        ) : (
          piece
        )
      )}
    </>
  );
}

/** The first few words of a prompt, shown before sign-up. Stops before any [fill-in] part. */
function teaser(text: string): string {
  const words: string[] = [];
  for (const word of text.split(" ")) {
    if (words.length >= 9 || word.includes("[")) break;
    words.push(word);
  }
  return `${words.join(" ").replace(/[,.:]$/, "")}…`;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers, or the clipboard API blocked: fall back to a hidden textarea.
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.setAttribute("readonly", "");
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(el);
      return ok;
    } catch {
      return false;
    }
  }
}

function PromptCard({ prompt, unlocked }: { prompt: AIPackPrompt; unlocked: boolean }) {
  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");

  async function handleCopy() {
    const ok = await copyText(prompt.prompt);
    setCopied(ok ? "copied" : "failed");
    if (ok) track("ai_pack_copy", { prompt: prompt.number });
    window.setTimeout(() => setCopied("idle"), 2200);
  }

  return (
    <li className="bg-white rounded-3xl border border-vynl-petal p-5 md:p-6 flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-3xl text-vynl-rose-deep">{prompt.number}</span>
          <h4 className="font-display font-medium tracking-tight text-2xl text-vynl-black leading-tight">{prompt.title}</h4>
        </div>
        <p className="text-sm text-vynl-gray-500">Use it: {prompt.useIt}</p>
      </div>

      <div className="relative rounded-2xl bg-vynl-smoke p-4 md:p-5">
        <div className="flex items-center justify-between gap-3 mb-2">
          <p className="text-2xs font-medium tracking-widest uppercase text-vynl-rose-deep">Copy and paste</p>
          {unlocked && (
            <button
              type="button"
              onClick={handleCopy}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                copied === "copied"
                  ? "bg-vynl-black text-vynl-white"
                  : "bg-white text-vynl-black border border-vynl-petal hover:border-vynl-black"
              )}
              aria-label={`Copy prompt ${prompt.number}`}
            >
              {copied === "copied" ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden /> Copied
                </>
              ) : copied === "failed" ? (
                "Press and hold to copy"
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden /> Copy
                </>
              )}
            </button>
          )}
        </div>
        {unlocked ? (
          <p className="text-[15px] md:text-base leading-relaxed text-vynl-black select-text">
            <PromptText text={prompt.prompt} />
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-[15px] md:text-base leading-relaxed text-vynl-black">
              <PromptText text={teaser(prompt.prompt)} />
            </p>
            <div className="flex flex-col gap-2 blur-[3px] select-none" aria-hidden>
              <span className="h-3 rounded-full bg-vynl-petal w-full" />
              <span className="h-3 rounded-full bg-vynl-petal w-11/12" />
              <span className="h-3 rounded-full bg-vynl-petal w-2/3" />
            </div>
            <a
              href="#get-access"
              className="inline-flex items-center gap-2 self-start text-2xs font-medium tracking-widest uppercase text-vynl-black hover:text-vynl-rose-deep transition-colors"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden /> Sign up free to unlock
            </a>
          </div>
        )}
      </div>

      <p className="flex gap-3 text-sm leading-relaxed text-vynl-gray-600">
        <span className="pt-0.5 text-2xs font-medium tracking-widest uppercase text-vynl-rose-deep shrink-0">Tip</span>
        <span>
          {prompt.tip}
          {prompt.tipLink && (
            <>
              {" "}
              <Link href={prompt.tipLink.href} className="underline underline-offset-2 text-vynl-black hover:text-vynl-rose-deep">
                {prompt.tipLink.label}
              </Link>
            </>
          )}
        </span>
      </p>
    </li>
  );
}

export function AIStarterPack() {
  const [unlocked, setUnlocked] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState(""); // honeypot: people never see it
  // How long the form was open before it was sent (bots send it instantly).
  const mountedAt = useRef(0);
  useEffect(() => { mountedAt.current = Date.now(); }, []);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [emailed, setEmailed] = useState(true);
  const [error, setError] = useState("");

  // Already signed up on this device, or arrived from the welcome email.
  useEffect(() => {
    let fromLink = false;
    try {
      fromLink = new URLSearchParams(window.location.search).get("access") === "ai";
      if (fromLink) window.localStorage.setItem(STORAGE_KEY, "1");
      if (fromLink || window.localStorage.getItem(STORAGE_KEY) === "1") setUnlocked(true);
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
    const elapsedMs = mountedAt.current ? Date.now() - mountedAt.current : undefined;
    try {
      const res = await fetch("/api/ai-starter-pack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, company, elapsedMs, source: getVisitSource() }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; emailed?: boolean };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
      setEmailed(data.emailed !== false);
      setStatus("done");
      setUnlocked(true);
      try {
        window.localStorage.setItem(STORAGE_KEY, "1");
      } catch {
        // Private browsing: they still get in for this visit.
      }
      track("ai_pack_signup", { emailed: data.emailed !== false });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] gap-8 lg:gap-x-12 items-start">
      {/* ── Start here, then the four parts ── */}
      <div className="flex flex-col gap-12 md:gap-14 order-2 lg:order-1">
        <div id="start" className="scroll-mt-28 bg-white rounded-3xl border border-vynl-petal p-5 md:p-7 flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <p className="text-2xs font-medium tracking-widest uppercase text-vynl-rose-deep">Before you begin</p>
            <h3 className="font-display font-medium tracking-tight text-3xl text-vynl-black">
              Start <span className="text-vynl-rose-deep">here.</span>
            </h3>
            <p className="text-sm md:text-base text-vynl-gray-600">Five minutes of set-up, then every prompt sounds like you.</p>
          </div>
          <ol className="flex flex-col gap-3">
            {AI_PACK_STEPS.map((step, i) => (
              <li key={step} className="flex gap-4 text-[15px] md:text-base leading-relaxed text-vynl-black">
                <span className="font-display text-xl text-vynl-rose-deep leading-snug w-7 shrink-0">0{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="rounded-2xl bg-vynl-petal/50 p-4 md:p-5">
            <p className="text-2xs font-medium tracking-widest uppercase text-vynl-rose-deep mb-1">Pro tip</p>
            <p className="text-[15px] leading-relaxed text-vynl-black">
              Not happy with an answer? Just reply with what to change, like “shorter”, “more casual” or “sound more
              like me”. You don’t need to start again.
            </p>
          </div>
        </div>

        <ol id="parts" className="scroll-mt-28 flex flex-col gap-12 md:gap-14">
          {AI_PACK_PARTS.map((part) => (
            <li key={part.id} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2 px-1">
                <p className="text-2xs font-medium tracking-widest uppercase text-vynl-rose-deep">{part.label}</p>
                <h3 className="font-display font-medium tracking-tight text-3xl md:text-4xl text-vynl-black leading-tight">
                  {part.title} <span className="text-vynl-rose-deep">{part.titleAccent}</span>
                </h3>
                <p className="text-sm md:text-base text-vynl-gray-600">{part.intro}</p>
              </div>
              <ol className="flex flex-col gap-5">
                {part.prompts.map((prompt) => (
                  <PromptCard key={prompt.number} prompt={prompt} unlocked={unlocked} />
                ))}
              </ol>
            </li>
          ))}
        </ol>
      </div>

      {/* ── Sign up, or the PDF and what's next ── */}
      <div
        id="get-access"
        className="order-1 lg:order-2 lg:sticky lg:top-28 scroll-mt-28 bg-vynl-black text-vynl-white rounded-3xl p-6 md:p-8 flex flex-col gap-6"
      >
        {unlocked ? (
          <>
            <div className="flex flex-col gap-3">
              <p className="text-2xs font-medium tracking-widest uppercase text-vynl-rose">
                {status === "done" ? "You’re in" : "Welcome back"}
              </p>
              <h3 className="font-display font-medium tracking-tight text-3xl leading-tight">
                {status === "done" ? `Enjoy the pack, ${firstName.trim()}.` : "Your prompts are ready."}
              </h3>
              <p className="text-sm leading-relaxed text-vynl-gray-300">
                {status === "done"
                  ? emailed
                    ? `We’ve emailed the pack to ${email.trim()} too. Start with prompt 1: it teaches Claude your prices and how you talk.`
                    : "We couldn’t send your email just now, but you’re signed up, and this page will remember you on this device. Start with prompt 1: it teaches Claude your prices and how you talk."
                  : "Tap Copy on any prompt, fill in the parts in [square brackets] and paste it into Claude. Start with prompt 1."}
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <a
                href={`${PDF_URL}?download=1`}
                onClick={() => track("ai_pack_download")}
                className="inline-flex items-center justify-center gap-2 min-h-[3rem] bg-vynl-petal px-8 py-2 text-xs font-medium uppercase tracking-widest text-vynl-black hover:bg-vynl-rose transition-colors"
              >
                <Download className="h-4 w-4" aria-hidden /> Download the PDF
              </a>
              <a
                href="https://claude.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[3rem] border border-white/30 px-8 py-2 text-xs font-medium uppercase tracking-widest text-vynl-white hover:bg-white/10 transition-colors"
              >
                Open Claude <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </a>
            </div>
            {LIVE_TRAINING.published && (
              <Link
                href="/live-training"
                onClick={() => track("training_box_click", { from: "ai-pack" })}
                className="rounded-2xl bg-white/5 border border-white/10 p-5 flex flex-col gap-2 hover:bg-white/10 transition-colors"
              >
                <p className="text-2xs font-medium tracking-widest uppercase text-vynl-rose">Free live training</p>
                <p className="font-display text-xl">Your first $10K month in 2027</p>
                <p className="text-sm text-vynl-gray-300">{LIVE_TRAINING.dayLabel}, {LIVE_TRAINING.timeLabel}.</p>
                <p className="text-sm text-vynl-petal underline underline-offset-4">Save your free seat →</p>
              </Link>
            )}
            <Link
              href="/academy"
              className="text-center text-sm text-vynl-gray-300 underline underline-offset-4 hover:text-vynl-white"
            >
              See what’s inside Vynl Academy
            </Link>
          </>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <p className="text-2xs font-medium tracking-widest uppercase text-vynl-rose">Free download</p>
              <h3 className="font-display font-medium tracking-tight text-3xl leading-tight">Get all 10 prompts free</h3>
              <p className="text-sm leading-relaxed text-vynl-gray-300">
                Pop in your name and email and the prompts unlock straight away, with copy buttons and the PDF to keep.
                We’ll email it to you too.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="sr-only" htmlFor="ai-first">First name</label>
                <input
                  id="ai-first"
                  type="text"
                  autoComplete="given-name"
                  placeholder="First name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className={cn(inputClass, "border-transparent")}
                />
              </div>
              <div>
                <label className="sr-only" htmlFor="ai-last">Last name</label>
                <input
                  id="ai-last"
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
              <label className="sr-only" htmlFor="ai-email">Email address</label>
              <input
                id="ai-email"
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
              <label htmlFor="ai-hp">Leave this empty</label>
              <input id="ai-hp" type="text" tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
            {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
            <PrimaryButton
              type="submit"
              fullWidth
              disabled={status === "loading"}
              className="bg-vynl-petal text-vynl-black hover:bg-vynl-rose border-none"
            >
              {status === "loading" ? "Unlocking…" : "Unlock the free pack"}
            </PrimaryButton>
            <p className="text-xs leading-relaxed text-vynl-gray-300">
              You’ll also join the Vynl Academy waitlist and be the first to hear when doors open. Unsubscribe any time.
              See our{" "}
              <a href="/privacy-policy" className="underline underline-offset-2">privacy policy</a>.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
