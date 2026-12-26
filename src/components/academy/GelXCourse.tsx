"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { Lock, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { PrimaryButton } from "../ui/Buttons";
import { getVisitSource } from "@/lib/visit-source";
import { LIVE_TRAINING } from "@/data/live-training";

/**
 * The free Gel-X Retention Mini-Course on /gel-x-retention.
 *
 * Visitors sign up with their first name, last name and email (saved as a lead
 * and added to the Academy waitlist by /api/gel-x-course), then both videos
 * unlock on the page. The unlock is remembered on this device, and the link in
 * the welcome email (?access=gelx) unlocks it on any other device.
 */

const STORAGE_KEY = "vynl-gelx-access";

// The course videos live in the "vynl-academy-videos" Cloudflare R2 bucket:
// R2 doesn't charge for downloads, so views can't use up a hosting allowance.
const VIDEO_BASE = "https://pub-d84d141f38ff486b87cca41d0db6296a.r2.dev/Gel-X%20videos%20for%20Cloudflare";

const LESSONS = [
  {
    id: "intro",
    number: "01",
    title: "Welcome, and why your Gel-X lifts",
    length: "2½ min",
    body: "The three big reasons sets lift, don’t last or pop off: nail bed shape and size, oily nail beds, and a nail plate that isn’t properly clean.",
    video: `${VIDEO_BASE}/gelx-intro.mp4`,
    poster: "/images/academy/gelx-intro-poster.jpg",
  },
  {
    id: "tutorial",
    number: "02",
    title: "Watch me do a full set",
    length: "12 min",
    body: "A full Gel-X set from start to finish, with the products I use in my studio. Pause whenever you need to.",
    video: `${VIDEO_BASE}/gelx-tutorial.mp4`,
    poster: "/images/academy/gelx-tutorial-poster.jpg",
  },
] as const;

const inputClass =
  "w-full rounded-xl border bg-white px-4 py-3 text-base text-vynl-black placeholder:text-vynl-gray-400 focus:outline-none focus:border-vynl-black";

export function GelXCourse() {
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
  const [failed, setFailed] = useState<string[]>([]); // lessons whose video wouldn't load

  // Already signed up on this device, or arrived from the welcome email.
  useEffect(() => {
    let fromLink = false;
    try {
      fromLink = new URLSearchParams(window.location.search).get("access") === "gelx";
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
      const res = await fetch("/api/gel-x-course", {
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
      track("gelx_course_signup", { emailed: data.emailed !== false });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] gap-8 lg:gap-x-12 items-start">
      {/* ── The two lessons ── */}
      <ol className="flex flex-col gap-6 order-2 lg:order-1">
        {LESSONS.map((lesson) => (
          <li key={lesson.id} className="bg-white rounded-3xl border border-vynl-petal p-4 md:p-5 flex flex-col gap-5">
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-vynl-black">
              {unlocked ? (
                <video
                  className="absolute inset-0 h-full w-full"
                  src={lesson.video}
                  poster={lesson.poster}
                  controls
                  playsInline
                  preload="none"
                  controlsList="nodownload"
                  onPlay={() => track("gelx_course_play", { video: lesson.id })}
                  onError={() => setFailed((ids) => (ids.includes(lesson.id) ? ids : [...ids, lesson.id]))}
                />
              ) : (
                <>
                  <Image
                    src={lesson.poster}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 60vw, 100vw"
                    className="object-cover opacity-60 blur-[2px] scale-105"
                  />
                  <a
                    href="#get-access"
                    className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-vynl-white"
                  >
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-vynl-white/15 backdrop-blur-sm border border-white/30">
                      <Lock className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="text-2xs font-medium tracking-widest uppercase">Sign up free to watch</span>
                  </a>
                </>
              )}
            </div>
            <div className="flex flex-col gap-2 px-1 md:px-2 pb-1">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-2xl text-vynl-rose-deep">{lesson.number}</span>
                <h3 className="font-display font-medium tracking-tight text-2xl text-vynl-black">{lesson.title}</h3>
              </div>
              <p className="text-2xs font-medium tracking-widest uppercase text-vynl-rose-deep">
                {unlocked ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Play className="h-3 w-3" aria-hidden /> {lesson.length}
                  </span>
                ) : (
                  lesson.length
                )}
              </p>
              {failed.includes(lesson.id) && (
                <p className="text-sm leading-relaxed text-vynl-rose-deep" role="alert">
                  This video isn’t loading right now. Please refresh the page or try again a little later.
                </p>
              )}
              <p className="text-sm md:text-base leading-relaxed text-vynl-gray-600">{lesson.body}</p>
            </div>
          </li>
        ))}
      </ol>

      {/* ── Sign up, or what's next ── */}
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
                {status === "done" ? `Enjoy the course, ${firstName.trim()}.` : "Your videos are ready."}
              </h3>
              <p className="text-sm leading-relaxed text-vynl-gray-300">
                {status === "done"
                  ? emailed
                    ? `We’ve emailed a link to ${email.trim()} so you can come back any time. Start with video 1: it’s only two minutes.`
                    : "We couldn’t send your email just now, but you’re signed up, and this page will remember you on this device. Start with video 1: it’s only two minutes."
                  : "Start with video 1: it’s only two minutes, and it’ll probably explain exactly why your last set lifted."}
              </p>
            </div>
            {LIVE_TRAINING.published && (
              <Link
                href="/live-training"
                onClick={() => track("training_box_click", { from: "gelx" })}
                className="rounded-2xl bg-white/5 border border-white/10 p-5 flex flex-col gap-2 hover:bg-white/10 transition-colors"
              >
                <p className="text-2xs font-medium tracking-widest uppercase text-vynl-rose">Free live training</p>
                <p className="font-display text-xl">Your first $10K month in 2027</p>
                <p className="text-sm text-vynl-gray-300">{LIVE_TRAINING.dayLabel}, {LIVE_TRAINING.timeLabel}.</p>
                <p className="text-sm text-vynl-petal underline underline-offset-4">Save your free seat →</p>
              </Link>
            )}
            {/* The videos mention the Academy's weekly live calls, which only start once the doors open. */}
            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 flex flex-col gap-2">
              <p className="text-2xs font-medium tracking-widest uppercase text-vynl-rose">Weekly live calls</p>
              <p className="text-sm leading-relaxed text-vynl-gray-300">
                I mention our weekly live calls in the videos. They start when Vynl Academy opens, and you’re on the
                waitlist, so you’ll be the first to know.
              </p>
            </div>
            <Link
              href="/academy"
              className="inline-flex items-center justify-center min-h-[3rem] bg-vynl-petal px-8 py-2 text-xs font-medium uppercase tracking-widest text-vynl-black hover:bg-vynl-rose transition-colors"
            >
              See what’s inside Vynl Academy
            </Link>
          </>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <p className="text-2xs font-medium tracking-widest uppercase text-vynl-rose">Free access</p>
              <h3 className="font-display font-medium tracking-tight text-3xl leading-tight">Watch both videos free</h3>
              <p className="text-sm leading-relaxed text-vynl-gray-300">
                Pop in your name and email and the videos unlock straight away. We’ll email you a link so you can come
                back to them any time.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="sr-only" htmlFor="gelx-first">First name</label>
                <input
                  id="gelx-first"
                  type="text"
                  autoComplete="given-name"
                  placeholder="First name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className={cn(inputClass, "border-transparent")}
                />
              </div>
              <div>
                <label className="sr-only" htmlFor="gelx-last">Last name</label>
                <input
                  id="gelx-last"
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
              <label className="sr-only" htmlFor="gelx-email">Email address</label>
              <input
                id="gelx-email"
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
              <label htmlFor="gelx-hp">Leave this empty</label>
              <input id="gelx-hp" type="text" tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
            {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
            <PrimaryButton
              type="submit"
              fullWidth
              disabled={status === "loading"}
              className="bg-vynl-petal text-vynl-black hover:bg-vynl-rose border-none"
            >
              {status === "loading" ? "Unlocking…" : "Unlock the free course"}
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
