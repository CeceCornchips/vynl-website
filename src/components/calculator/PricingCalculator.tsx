"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { cn } from "@/lib/utils";
import {
  DEFAULT_INPUTS,
  GST_THRESHOLD,
  calculatePricing,
  formatAUD,
  sanitizeInputs,
  type PricingInputs,
} from "@/lib/pricing-calculator";
import { LabelText } from "../ui/Typography";
import { PrimaryButton } from "../ui/Buttons";

type NumberKey = Exclude<keyof PricingInputs, "gstRegistered">;
type RawInputs = Record<NumberKey, string>;

const toRaw = (inputs: PricingInputs): RawInputs => ({
  productCost: String(inputs.productCost),
  hoursPerSet: String(inputs.hoursPerSet),
  feePct: String(inputs.feePct),
  monthlyRent: String(inputs.monthlyRent),
  monthlyOther: String(inputs.monthlyOther),
  clientsPerDay: String(inputs.clientsPerDay),
  daysPerWeek: String(inputs.daysPerWeek),
  hourlyPay: String(inputs.hourlyPay),
  profitPct: String(inputs.profitPct),
  currentPrice: inputs.currentPrice ? String(inputs.currentPrice) : "",
});

const whole = (n: number) => formatAUD(Math.round(n), { cents: false });

// ── Fields ─────────────────────────────────────────────────────────────────

interface FieldSpec {
  key: NumberKey;
  label: string;
  hint: string;
  prefix?: string;
  suffix?: string;
  step?: number;
  placeholder?: string;
}

const GROUPS: Array<{ title: string; intro: string; fields: FieldSpec[] }> = [
  {
    title: "Your set",
    intro: "One full set, from prep to the last coat of oil.",
    fields: [
      {
        key: "productCost",
        label: "Product per set",
        hint: "Tips, gel, primer, files, wipes and art supplies. Not sure? Start with A$10 and refine it later.",
        prefix: "A$",
        step: 1,
      },
      {
        key: "hoursPerSet",
        label: "Appointment length",
        hint: "The real time, including prep, consultation and cleaning your station.",
        suffix: "hours",
        step: 0.25,
      },
      {
        key: "feePct",
        label: "Card and booking fees",
        hint: "Check your card reader or booking app for its rate.",
        suffix: "%",
        step: 0.1,
      },
    ],
  },
  {
    title: "Your month",
    intro: "Fixed costs get shared across every set you do.",
    fields: [
      {
        key: "monthlyRent",
        label: "Rent",
        hint: "Room or chair rent. Working from home? Put 0 and add a share of power below.",
        prefix: "A$",
        suffix: "/ month",
        step: 50,
      },
      {
        key: "monthlyOther",
        label: "Other costs",
        hint: "Insurance, booking software, apps, marketing, phone, power and education.",
        prefix: "A$",
        suffix: "/ month",
        step: 10,
      },
      {
        key: "clientsPerDay",
        label: "Clients per day",
        hint: "On an average working day, not your busiest.",
        step: 0.5,
      },
      {
        key: "daysPerWeek",
        label: "Days you work",
        hint: "Days in the chair each week.",
        suffix: "/ week",
        step: 0.5,
      },
    ],
  },
  {
    title: "Your pay",
    intro: "You are not a cost to cut. Pay yourself first.",
    fields: [
      {
        key: "hourlyPay",
        label: "Your hourly pay",
        hint: "Before tax. Tax, and super if you pay yourself any, come out of this.",
        prefix: "A$",
        suffix: "/ hour",
        step: 1,
      },
      {
        key: "profitPct",
        label: "Profit on top",
        hint: "Kept in the business for new products, slow weeks and growth.",
        suffix: "%",
        step: 1,
      },
      {
        key: "currentPrice",
        label: "What you charge now",
        hint: "Optional. See what you are really paying yourself today.",
        prefix: "A$",
        step: 5,
        placeholder: "e.g. 90",
      },
    ],
  },
];

function NumberField({
  spec, value, onChange,
}: {
  spec: FieldSpec;
  value: string;
  onChange: (v: string) => void;
}) {
  const id = `calc-${spec.key}`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-2xs font-sans font-medium tracking-widest uppercase text-vynl-gray-600">
        {spec.label}
      </label>
      <div className="flex items-center gap-2 border border-vynl-gray-200 rounded-xl bg-white px-4 focus-within:border-vynl-black transition-colors">
        {spec.prefix && <span className="text-sm text-vynl-gray-500" aria-hidden>{spec.prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          step={spec.step}
          value={value}
          placeholder={spec.placeholder}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={`${id}-hint`}
          className="w-full min-w-0 bg-transparent py-3 text-base font-sans text-vynl-black placeholder:text-vynl-gray-300 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        {spec.suffix && <span className="text-sm text-vynl-gray-500 whitespace-nowrap" aria-hidden>{spec.suffix}</span>}
      </div>
      <p id={`${id}-hint`} className="text-xs leading-relaxed text-vynl-gray-500">{spec.hint}</p>
    </div>
  );
}

// ── Breakdown bar ────────────────────────────────────────────────────────────

const SEGMENTS = [
  { key: "pay", label: "Your pay", color: "bg-vynl-champagne" },
  { key: "profit", label: "Business profit", color: "bg-vynl-rose" },
  { key: "overhead", label: "Rent and monthly costs", color: "bg-vynl-gray-300" },
  { key: "product", label: "Product", color: "bg-vynl-petal" },
  { key: "fees", label: "Card fees", color: "bg-vynl-gray-500" },
  { key: "gst", label: "GST", color: "bg-vynl-nude" },
] as const;

// ── Main component ───────────────────────────────────────────────────────────

export function PricingCalculator() {
  const [raw, setRaw] = useState<RawInputs>(() => toRaw(DEFAULT_INPUTS));
  const [gst, setGst] = useState(DEFAULT_INPUTS.gstRegistered);

  const inputs = useMemo(() => sanitizeInputs({ ...raw, gstRegistered: gst }), [raw, gst]);
  const result = useMemo(() => calculatePricing(inputs), [inputs]);

  const set = (key: NumberKey) => (v: string) => setRaw((r) => ({ ...r, [key]: v }));

  // Mobile: a slim bar with the live price while the inputs are on screen.
  // It hides again once the results card itself scrolls into view.
  const inputsRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const [inputsVisible, setInputsVisible] = useState(false);
  const [resultsVisible, setResultsVisible] = useState(false);
  useEffect(() => {
    const inputsEl = inputsRef.current;
    const resultsEl = resultsRef.current;
    if (!inputsEl || !resultsEl) return;
    const inputsIo = new IntersectionObserver((entries) => setInputsVisible(entries[entries.length - 1].isIntersecting), {
      rootMargin: "0px 0px -35% 0px",
    });
    const resultsIo = new IntersectionObserver((entries) => setResultsVisible(entries[entries.length - 1].isIntersecting), {
      rootMargin: "0px 0px -15% 0px",
    });
    inputsIo.observe(inputsEl);
    resultsIo.observe(resultsEl);
    return () => {
      inputsIo.disconnect();
      resultsIo.disconnect();
    };
  }, []);
  const showBar = inputsVisible && !resultsVisible;

  const { breakdown, current } = result;
  const overGstThreshold = !gst && result.yearlyRevenue >= GST_THRESHOLD;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] gap-8 lg:gap-x-12 items-start">
      {/* ── Inputs ── */}
      <div ref={inputsRef} className="flex flex-col gap-6 lg:col-start-1 lg:row-start-1">
        {GROUPS.map((group, gi) => (
          <fieldset key={group.title} className="bg-white rounded-3xl border border-vynl-petal p-6 md:p-8">
            <legend className="sr-only">{group.title}</legend>
            <div className="flex items-baseline gap-3 mb-1">
              <span className="font-display text-2xl text-vynl-rose-deep">0{gi + 1}</span>
              <h3 className="font-display text-2xl text-vynl-black">{group.title}</h3>
            </div>
            <p className="text-sm text-vynl-gray-500 mb-6">{group.intro}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6">
              {group.fields.map((spec) => (
                <NumberField key={spec.key} spec={spec} value={raw[spec.key]} onChange={set(spec.key)} />
              ))}
              {group.title === "Your pay" && (
                <div className="flex flex-col gap-2">
                  <span id="calc-gst-label" className="text-2xs font-sans font-medium tracking-widest uppercase text-vynl-gray-600">
                    Registered for GST
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={gst}
                    aria-labelledby="calc-gst-label"
                    aria-describedby="calc-gst-hint"
                    onClick={() => setGst((g) => !g)}
                    className={cn(
                      "flex items-center justify-between rounded-xl border px-4 py-3 text-base transition-colors",
                      gst ? "border-vynl-black bg-vynl-black text-white" : "border-vynl-gray-200 bg-white text-vynl-black"
                    )}
                  >
                    <span>{gst ? "Yes, add GST" : "No"}</span>
                    <span
                      aria-hidden
                      className={cn(
                        "relative h-6 w-11 rounded-full transition-colors",
                        gst ? "bg-vynl-champagne" : "bg-vynl-gray-200"
                      )}
                    >
                      <span
                        className={cn(
                          "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
                          gst ? "translate-x-[22px]" : "translate-x-0.5"
                        )}
                      />
                    </span>
                  </button>
                  <p id="calc-gst-hint" className="text-xs leading-relaxed text-vynl-gray-500">
                    You must register once your turnover reaches {formatAUD(GST_THRESHOLD)} a year.
                  </p>
                </div>
              )}
            </div>
          </fieldset>
        ))}
      </div>

      {/* ── Results ── */}
      <div
        id="results"
        ref={resultsRef}
        className="flex flex-col gap-6 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-28 scroll-mt-28"
      >
        <div className="bg-vynl-black text-vynl-white rounded-3xl p-6 md:p-8 lg:p-7 flex flex-col gap-7 lg:gap-5 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto overscroll-contain [scrollbar-width:thin] [scrollbar-color:#4C4945_transparent]">
          <div className="flex flex-col gap-2">
            <LabelText>Charge at least</LabelText>
            <p className="font-display text-7xl md:text-8xl lg:text-7xl leading-none" aria-live="polite">
              {formatAUD(result.price)}
            </p>
            <p className="text-sm text-vynl-gray-300">
              per set{gst ? ", including GST" : ""}. The exact figure is {formatAUD(result.exactPrice, { cents: true })},
              rounded up to the next A$5.
            </p>
          </div>

          {/* Where the money goes */}
          <div className="flex flex-col gap-4">
            <p className="text-2xs font-medium tracking-widest uppercase text-vynl-gray-300">Where each set’s money goes</p>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/10" aria-hidden>
              {SEGMENTS.map(({ key, color }) => {
                const value = Math.max(0, breakdown[key]);
                if (!value) return null;
                return <div key={key} className={color} style={{ width: `${(value / result.price) * 100}%` }} />;
              })}
            </div>
            <ul className="flex flex-col gap-1.5 text-sm">
              {SEGMENTS.map(({ key, label, color }) => {
                if (key === "gst" && !gst) return null;
                return (
                  <li key={key} className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-2.5 text-vynl-gray-200">
                      <span className={cn("h-2.5 w-2.5 rounded-full shrink-0", color)} aria-hidden />
                      {label}
                    </span>
                    <span className="tabular-nums">{formatAUD(breakdown[key], { cents: true })}</span>
                  </li>
                );
              })}
            </ul>
            <p className="text-xs leading-relaxed text-vynl-gray-300">
              Below {whole(result.floorPrice)} you are paying to work: that only covers product and monthly costs.
            </p>
          </div>

          {/* Month */}
          <div className="flex flex-col gap-3 border-t border-white/10 pt-6">
            <p className="text-2xs font-medium tracking-widest uppercase text-vynl-gray-300">
              Your month at this price ({Math.round(result.setsPerMonth)} sets)
            </p>
            <dl className="grid grid-cols-3 gap-3">
              {[
                { label: "Takings", value: result.monthly.revenue },
                { label: "Your pay", value: result.monthly.pay },
                { label: "Profit", value: result.monthly.profit },
              ].map(({ label, value }) => (
                <div key={label} className="flex flex-col gap-1">
                  <dt className="text-xs text-vynl-gray-300">{label}</dt>
                  <dd className="font-display text-xl sm:text-2xl tabular-nums">{whole(value)}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs text-vynl-gray-300">Your pay and profit are before tax.</p>
          </div>

          {/* Art + A$10K */}
          <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
            <div className="flex flex-col gap-1">
              <p className="text-2xs font-medium tracking-widest uppercase text-vynl-gray-300">Extra art time</p>
              <p className="text-sm text-vynl-gray-100">
                +30 min: <b className="font-medium text-white">{formatAUD(result.artPerHalfHour)}</b>
                <br />
                +1 hour: <b className="font-medium text-white">{formatAUD(result.artPerHour)}</b>
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-2xs font-medium tracking-widest uppercase text-vynl-gray-300">A$10K month</p>
              <p className="text-sm text-vynl-gray-100">
                <b className="font-medium text-white">{result.setsForTenK} sets</b> a month, about{" "}
                {Math.ceil(result.setsForTenKPerWeek)} a week
              </p>
            </div>
          </div>

          {current && (
            <div
              className={cn(
                "rounded-2xl p-4 text-sm leading-relaxed",
                current.gap < 0 ? "bg-vynl-rose-deep/25 text-vynl-white" : "bg-white/10 text-vynl-white"
              )}
            >
              {current.hourlyPay < 0 ? (
                <>
                  At {formatAUD(current.price)} you lose {formatAUD(-current.hourlyPay * inputs.hoursPerSet, { cents: false })} on
                  every set before paying yourself anything.
                </>
              ) : current.gap < 0 ? (
                <>
                  At {formatAUD(current.price)} you are paying yourself about{" "}
                  <b className="font-medium">{whole(current.hourlyPay)} an hour</b>, not {formatAUD(inputs.hourlyPay)}, with
                  nothing left for profit. You are {formatAUD(-current.gap)} under.
                </>
              ) : (
                <>
                  At {formatAUD(current.price)} you are at or above your price, and paying yourself about{" "}
                  <b className="font-medium">{whole(current.hourlyPay)} an hour</b> before profit.
                </>
              )}
            </div>
          )}

          {overGstThreshold && (
            <p className="rounded-2xl bg-white/10 p-4 text-sm leading-relaxed">
              Heads up: about {whole(result.yearlyRevenue)} a year at this pace is over the{" "}
              {formatAUD(GST_THRESHOLD)} GST threshold, so you’d need to register. Turn on GST to see your price with it.
            </p>
          )}
        </div>
      </div>

      {/* Under the inputs on desktop (left column), after the results on phones. Keeping it out
          of the results column lets the price card stay pinned while every field is edited. */}
      <div className="lg:col-start-1 lg:row-start-2">
        <EmailNumbersForm inputs={inputs} price={result.price} />
      </div>

      {/* Mobile live price bar */}
      <a
        href="#results"
        className={cn(
          "lg:hidden fixed inset-x-4 bottom-4 z-40 flex items-center justify-between rounded-2xl bg-vynl-black px-5 py-4 text-vynl-white shadow-xl transition-all duration-300",
          showBar ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        )}
        aria-hidden={!showBar}
        tabIndex={showBar ? 0 : -1}
      >
        <span className="text-2xs font-medium tracking-widest uppercase text-vynl-champagne">Your price</span>
        <span className="flex items-center gap-3">
          <span className="font-display text-2xl">{formatAUD(result.price)}</span>
          <span className="text-xs text-vynl-gray-300">See breakdown ↓</span>
        </span>
      </a>
    </div>
  );
}

// ── Email capture ────────────────────────────────────────────────────────────

function EmailNumbersForm({ inputs, price }: { inputs: PricingInputs; price: number }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState(""); // honeypot: people never see it
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [emailed, setEmailed] = useState(true);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setStatus("loading");
    try {
      const res = await fetch("/api/pricing-calculator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, company, inputs }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; emailed?: boolean };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
      setEmailed(data.emailed !== false);
      setStatus("success");
      track("pricing_calculator_email", { price, emailed: data.emailed !== false });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <div className="bg-white rounded-3xl border border-vynl-petal p-6 md:p-8 flex flex-col gap-2">
        <h3 className="font-display text-2xl text-vynl-black">
          {emailed ? "Sent" : "You’re on the list"}{name.trim() ? `, ${name.trim()}` : ""}.
        </h3>
        <p className="text-sm leading-relaxed text-vynl-gray-600">
          {emailed
            ? `Your numbers are on their way to ${email}. Keep an eye out for pricing tips, and for Vynl Academy opening in the New Year.`
            : "We couldn’t send the email just now, so take a screenshot of your numbers to keep them. We’ll be in touch with pricing tips, and when Vynl Academy opens in the New Year."}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative bg-white rounded-3xl border border-vynl-petal p-6 md:p-8 grid grid-cols-1 xl:grid-cols-2 gap-6 xl:gap-10 items-center"
    >
      <div className="flex flex-col gap-2">
        <h3 className="font-display text-2xl md:text-3xl text-vynl-black">Email me my numbers</h3>
        <p className="text-sm md:text-base leading-relaxed text-vynl-gray-600">
          Get your price and breakdown in your inbox to keep, plus a few pricing tips from Vynl Academy.
        </p>
      </div>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="sr-only" htmlFor="calc-name">First name</label>
          <input
            id="calc-name"
            type="text"
            autoComplete="given-name"
            placeholder="First name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl border border-vynl-gray-200 px-4 py-3 text-base focus:outline-none focus:border-vynl-black"
          />
          <label className="sr-only" htmlFor="calc-email">Email address</label>
          <input
            id="calc-email"
            type="email"
            autoComplete="email"
            required
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={cn(
              "rounded-xl border px-4 py-3 text-base focus:outline-none focus:border-vynl-black",
              error ? "border-red-400" : "border-vynl-gray-200"
            )}
          />
        </div>
        <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
          <label htmlFor="calc-company">Company</label>
          <input id="calc-company" type="text" tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
        </div>
        {error && <p className="text-xs text-red-600" role="alert">{error}</p>}
        <PrimaryButton type="submit" fullWidth disabled={status === "loading"}>
          {status === "loading" ? "Sending…" : "Email my numbers"}
        </PrimaryButton>
        <p className="text-xs leading-relaxed text-vynl-gray-500">
          You’ll also hear from Vynl Academy about pricing and our course launch. Unsubscribe any time. See our{" "}
          <a href="/privacy-policy" className="underline underline-offset-2">privacy policy</a>.
        </p>
      </div>
    </form>
  );
}

