"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { CalendarPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { PrimaryButton } from "../ui/Buttons";
import { getVisitSource } from "@/lib/visit-source";
import { LIVE_TRAINING, googleCalendarUrl } from "@/data/live-training";

/**
 * The "save my seat" card on /live-training. Registering saves the person,
 * emails their join link and books three reminders (see /api/live-training).
 * The page remembers a registration on this device, and switches to a
 * "finished" message once the training is over.
 */

const STORAGE_KEY = "vynl-training-registered";

const inputClass =
  "w-full rounded-xl border bg-white px-4 py-3 text-base text-vynl-black placeholder:text-vynl-gray-400 focus:outline-none focus:border-vynl-black";

function CalendarButtons() {
  return (
    <div className="flex flex-col gap-3">
      <a
        href={googleCalendarUrl()}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track("training_calendar", { kind: "google" })}
        className="inline-flex items-center justify-center gap-2 min-h-[3rem] bg-vynl-petal px-8 py-2 text-xs font-medium uppercase tracking-widest text-vynl-black hover:bg-vynl-rose transition-colors"
      >
        <CalendarPlus className="h-4 w-4" aria-hidden /> Add to Google Calendar
      </a>
      <a
        href={LIVE_TRAINING.calendarPath}
        onClick={() => track("training_calendar", { kind: "ics" })}
        className="inline-flex items-center justify-center gap-2 min-h-[3rem] border border-white/30 px-8 py-2 text-xs font-medium uppercase tracking-widest text-vynl-white hover:bg-white/10 transition-colors"
      >
        Apple or Outlook calendar
      </a>
    </div>
  );
}

export function LiveTrainingSignup({ className }: { className?: string }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [struggle, setStruggle] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [emailed, setEmailed] = useState(true);
  const [registered, setRegistered] = useState(false);
  const [finished, setFinished] = useState(false);
  const mountedAt = useRef(0);

  useEffect(() => {
    mountedAt.current = Date.now();
    setFinished(Date.now() > new Date(LIVE_TRAINING.endsAt).getTime());
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") setRegistered(true);
    } catch {
      // Private browsing: show the form.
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
      const res = await fetch("/api/live-training", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          struggle,
          company,
          elapsedMs: mountedAt.current ? Date.now() - mountedAt.current : undefined,
          source: getVisitSource(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; emailed?: boolean };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
      setEmailed(data.emailed !== false);
      setStatus("done");
      setRegistered(true);
      try {
        window.localStorage.setItem(STORAGE_KEY, "1");
      } catch {
        // Private browsing: they're still registered.
      }
      track("training_signup", { emailed: data.emailed !== false });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <div
      id="register"
      className={cn(
        "scroll-mt-28 bg-vynl-black text-vynl-white rounded-3xl p-6 md:p-8 flex flex-col gap-6 lg:sticky lg:top-28",
        className
      )}
    >
      {finished ? (
        <div className="flex flex-col gap-3">
          <p className="text-2xs font-medium tracking-widest uppercase text-vynl-rose">Free live training</p>
          <h3 className="font-display font-medium tracking-tight text-3xl leading-tight">This training has finished.</h3>
          <p className="text-sm leading-relaxed text-vynl-gray-300">
            Thank you to everyone who came. Vynl Academy is where we keep going, step by step.
          </p>
          <Link
            href="/academy"
            className="mt-2 inline-flex items-center justify-center min-h-[3rem] bg-vynl-petal px-8 py-2 text-xs font-medium uppercase tracking-widest text-vynl-black hover:bg-vynl-rose transition-colors"
          >
            See Vynl Academy
          </Link>
        </div>
      ) : registered ? (
        <>
          <div className="flex flex-col gap-3">
            <p className="text-2xs font-medium tracking-widest uppercase text-vynl-rose">
              {status === "done" ? "You’re in" : "Welcome back"}
            </p>
            <h3 className="font-display font-medium tracking-tight text-3xl leading-tight">
              {status === "done" ? `Your seat is saved, ${firstName.trim()}.` : "Your seat is saved."}
            </h3>
            <p className="text-sm leading-relaxed text-vynl-gray-300">
              {status === "done"
                ? emailed
                  ? `We’ve emailed your join link to ${email.trim()}. We’ll remind you the day before, an hour before and ten minutes before.`
                  : "You’re registered, but we couldn’t send your email just now. Come back to this page on the night: the join link will be here."
                : `${LIVE_TRAINING.dayLabel}, ${LIVE_TRAINING.timeLabel}. Your join link is in your email.`}
            </p>
          </div>
          <CalendarButtons />
          <Link
            href="/gel-x-retention"
            className="text-center text-sm text-vynl-gray-300 underline underline-offset-4 hover:text-vynl-white"
          >
            While you wait: the free Gel-X mini-course
          </Link>
        </>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <p className="text-2xs font-medium tracking-widest uppercase text-vynl-rose">Free live training</p>
            <h3 className="font-display font-medium tracking-tight text-3xl leading-tight">Save your free seat</h3>
            <p className="text-sm leading-relaxed text-vynl-gray-300">
              {LIVE_TRAINING.dayLabel}, {LIVE_TRAINING.timeLabel}. We’ll email your join link and remind you before we
              start.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="sr-only" htmlFor="lt-first">First name</label>
              <input
                id="lt-first"
                type="text"
                autoComplete="given-name"
                placeholder="First name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className={cn(inputClass, "border-transparent")}
              />
            </div>
            <div>
              <label className="sr-only" htmlFor="lt-last">Last name</label>
              <input
                id="lt-last"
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
            <label className="sr-only" htmlFor="lt-email">Email address</label>
            <input
              id="lt-email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={cn(inputClass, error ? "border-red-400" : "border-transparent")}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="lt-struggle" className="text-sm text-vynl-gray-300">
              What’s your biggest struggle right now? <span className="text-vynl-gray-500">(optional)</span>
            </label>
            <textarea
              id="lt-struggle"
              rows={2}
              maxLength={500}
              placeholder="Pricing, lifting, getting booked…"
              value={struggle}
              onChange={(e) => setStruggle(e.target.value)}
              className={cn(inputClass, "border-transparent resize-none")}
            />
          </div>
          <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
            <label htmlFor="lt-hp">Leave this empty</label>
            <input id="lt-hp" type="text" tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
          </div>
          {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
          <PrimaryButton
            type="submit"
            fullWidth
            disabled={status === "loading"}
            className="bg-vynl-petal text-vynl-black hover:bg-vynl-rose border-none"
          >
            {status === "loading" ? "Saving your seat…" : "Save my free seat"}
          </PrimaryButton>
          <p className="text-xs leading-relaxed text-vynl-gray-300">
            You’ll also join the Vynl Academy waitlist and be the first to hear when doors open. Unsubscribe any time.
            See our{" "}
            <a href="/privacy-policy" className="underline underline-offset-2">privacy policy</a>.
          </p>
        </form>
      )}
    </div>
  );
}
