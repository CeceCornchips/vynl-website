"use client";

import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { track } from "@vercel/analytics";
import { isEmail } from "@/lib/spam-guard";
import { cn } from "@/lib/utils";
import {
  DEFAULT_INPUTS,
  GST_THRESHOLD,
  calculatePricing,
  formatAUD,
  sanitizeInputs,
  type PricingInputs,
  type PricingResult,
} from "@/lib/pricing-calculator";
import { LabelText } from "../ui/Typography";
import { PrimaryButton } from "../ui/Buttons";
import { getVisitSource } from "@/lib/visit-source";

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

interface HelpContext {
  inputs: PricingInputs;
  result: PricingResult;
}

interface FieldSpec {
  key: NumberKey;
  label: string;
  hint: string;
  prefix?: string;
  suffix?: string;
  step?: number;
  placeholder?: string;
  /** In-depth explanation behind the ? beside the label. Gets the live numbers. */
  help?: {
    title: string;
    render: (ctx: HelpContext) => ReactNode;
  };
}

function HelpHeading({ children }: { children: ReactNode }) {
  return <p className="text-2xs font-medium tracking-widest uppercase text-vynl-gray-700">{children}</p>;
}

/** The live example at the bottom of each bubble, worked out from what's typed in. */
function LiveLine({ children }: { children: ReactNode }) {
  return <p className="rounded-xl bg-vynl-petal/60 px-3 py-2.5 text-vynl-gray-800">{children}</p>;
}

function B({ children }: { children: ReactNode }) {
  return <b className="font-medium text-vynl-black">{children}</b>;
}

const cents = (n: number) => formatAUD(n, { cents: true });
const setsText = (result: PricingResult) => `${Math.round(result.setsPerMonth)} sets`;

const productHelp: FieldSpec["help"] = {
  title: "What counts as product?",
  render: ({ inputs, result }) => (
    <>
      <p>
        Everything one set uses up: tips, gel, primer, dehydrator, files, buffers, wipes, gloves and any art like
        chrome, charms or gems. Leave out tools that last for years, like your lamp and e-file. Your profit pays
        for those.
      </p>
      <HelpHeading>What to put in the box</HelpHeading>
      <p>
        Dollars per set. The easy way: add up what you spent on product last month and divide by the sets you did.
        For example, <B>A$300 ÷ 30 sets = 10</B>. Not sure yet? Put 10.
      </p>
      <LiveLine>
        At {formatAUD(inputs.productCost)} a set, product costs you about{" "}
        {whole(inputs.productCost * result.setsPerMonth)} a month ({setsText(result)}).
      </LiveLine>
    </>
  ),
};

const hoursHelp: FieldSpec["help"] = {
  title: "How long is an appointment?",
  render: ({ inputs, result }) => (
    <>
      <p>
        The real time a set takes you: from the client sitting down to your station being clean and ready for the
        next one. That includes the chat, prep, application, art, photos, payment and cleaning.
      </p>
      <HelpHeading>What to put in the box</HelpHeading>
      <ul className="flex flex-col gap-1">
        <li><B>1.5</B> for 1 hour 30 minutes</li>
        <li><B>1.75</B> for 1 hour 45 minutes</li>
        <li><B>2.25</B> for 2 hours 15 minutes</li>
      </ul>
      <p>Not sure? Time your next three sets and use the average.</p>
      <LiveLine>
        At {inputs.hoursPerSet} hours and {formatAUD(inputs.hourlyPay)} an hour, one set pays you{" "}
        {whole(result.payPerSet)}.
      </LiveLine>
    </>
  ),
};

const feesHelp: FieldSpec["help"] = {
  title: "Where do I find my card fees?",
  render: ({ inputs, result }) => (
    <>
      <p>
        Your card reader or booking app keeps a small percentage of every payment. Look on its pricing or fees
        page, or compare a payment with what landed in your bank.
      </p>
      <HelpHeading>What to put in the box</HelpHeading>
      <p>
        The percentage only. If a A$100 payment pays out A$98.40, the fee is <B>1.6</B>. If your booking app takes
        a cut too, add it on. Cash only? Put 0.
      </p>
      <LiveLine>
        At {inputs.feePct}%, fees take about {cents(result.breakdown.fees)} of each set at your price.
      </LiveLine>
    </>
  ),
};

const rentHelp: FieldSpec["help"] = {
  title: "What goes in rent?",
  render: ({ inputs, result }) => (
    <>
      <p>
        What you pay each month for your room, chair or studio. It gets shared across every set you do, so busy
        months make each set cheaper to run.
      </p>
      <HelpHeading>What to put in the box</HelpHeading>
      <ul className="flex flex-col gap-1">
        <li>Rent paid weekly: times it by 52, then divide by 12. <B>A$150 a week = 650</B></li>
        <li>Working from home: <B>0</B>, and add a share of power to Other costs</li>
        <li>Paying a salon a percentage instead: roughly what it came to last month</li>
      </ul>
      <LiveLine>
        Rent adds about {cents(inputs.monthlyRent / result.setsPerMonth)} to each set, shared across{" "}
        {setsText(result)} a month.
      </LiveLine>
    </>
  ),
};

const otherHelp: FieldSpec["help"] = {
  title: "What are other costs?",
  render: ({ result }) => (
    <>
      <p>
        Every other bill the business pays in a month, apart from product and rent: insurance, booking software,
        apps, ads, phone, internet, power, laundry, your accountant and courses.
      </p>
      <HelpHeading>What to put in the box</HelpHeading>
      <p>
        Dollars per month, all added together. Pay something yearly, like insurance? Divide it by 12. For example,
        <B> A$600 a year = 50 a month</B>.
      </p>
      <LiveLine>
        Rent and other costs together add {cents(result.overheadPerSet)} to each set.
      </LiveLine>
    </>
  ),
};

const clientsHelp: FieldSpec["help"] = {
  title: "How do I count clients per day?",
  render: ({ inputs, result }) => (
    <>
      <p>
        How many sets you do on a normal working day. Use an average, not your busiest day, so your price still
        works in a quiet week.
      </p>
      <HelpHeading>What to put in the box</HelpHeading>
      <p>
        Count last month&rsquo;s sets and divide by the days you worked. For example, <B>48 sets ÷ 16 days = 3</B>.
        Halves are fine, like 2.5.
      </p>
      <LiveLine>
        {inputs.clientsPerDay} a day, {inputs.daysPerWeek} days a week comes to about {setsText(result)} a month.
      </LiveLine>
    </>
  ),
};

const daysHelp: FieldSpec["help"] = {
  title: "What counts as a working day?",
  render: ({ inputs, result }) => (
    <>
      <p>
        A day you do clients&rsquo; nails. Days spent only on admin, content or cleaning don&rsquo;t count here.
      </p>
      <HelpHeading>What to put in the box</HelpHeading>
      <p>
        Days a week, on a normal week. A half day counts as 0.5, so <B>four full days and a Saturday morning =
        4.5</B>.
      </p>
      <LiveLine>
        {inputs.daysPerWeek} days a week at {inputs.clientsPerDay} a day comes to about {setsText(result)} a month.
      </LiveLine>
    </>
  ),
};

const payHelp: FieldSpec["help"] = {
  title: "How much should I pay myself?",
  render: ({ inputs, result }) => (
    <>
      <p>
        Your wage for every hour you spend on a client. Tax comes out of this, and so does super if you pay
        yourself any.
      </p>
      <HelpHeading>What to put in the box</HelpHeading>
      <p>
        Dollars per hour, before tax. Start with what you&rsquo;d want to earn working for someone else, then add a
        bit. Working for yourself, you also cover your own sick days and holidays.
      </p>
      <LiveLine>
        At {formatAUD(inputs.hourlyPay)} an hour, a {inputs.hoursPerSet}-hour set pays you {whole(result.payPerSet)}.
        That&rsquo;s about {whole(result.monthly.pay)} a month before tax.
      </LiveLine>
    </>
  ),
};

const profitHelp: FieldSpec["help"] = {
  title: "What is profit on top?",
  render: ({ result }) => (
    <>
      <p>
        Your hourly pay is your wage. Profit is extra money the business keeps once everything is paid, for a new
        lamp, courses, a slow January or a bigger studio. It&rsquo;s added as a percentage on top of your product,
        rent share and pay for each set.
      </p>
      <HelpHeading>What to put in the box</HelpHeading>
      <ul className="flex flex-col gap-1">
        <li><B>10</B> if you&rsquo;re starting out or still filling your books</li>
        <li><B>15 to 20</B> if you&rsquo;re booked out most weeks</li>
        <li><B>20 or more</B> if you&rsquo;re saving for a studio or big equipment</li>
      </ul>
      <p>Type the number only. Avoid 0: it leaves the business nothing.</p>
      <LiveLine>
        With your numbers right now, about {whole(result.breakdown.profit)} of every set stays in the business.
        That&rsquo;s about {whole(result.monthly.profit)} a month.
      </LiveLine>
    </>
  ),
};

const currentHelp: FieldSpec["help"] = {
  title: "What do I charge now?",
  render: ({ result }) => (
    <>
      <p>
        The price clients pay you today for the same set you&rsquo;ve described above. The calculator works out
        what that price really pays you an hour once product, rent and fees come out.
      </p>
      <HelpHeading>What to put in the box</HelpHeading>
      <p>
        Dollars, the full price the client pays, including GST if you charge it. For example, <B>90</B>. Leave it
        empty to skip.
      </p>
      <LiveLine>
        {result.current
          ? `At ${whole(result.current.price)} you're paying yourself about ${whole(result.current.hourlyPay)} an hour.`
          : "Type your price to see what it really pays you an hour."}
      </LiveLine>
    </>
  ),
};

function gstHelp({ inputs, result }: HelpContext) {
  return (
    <>
      <p>
        Say yes only if your ABN is registered for GST with the ATO. You must register once your turnover reaches{" "}
        {formatAUD(GST_THRESHOLD)} a year.
      </p>
      <HelpHeading>What to choose</HelpHeading>
      <p>
        <B>Yes</B> adds 10% GST to your price. You keep none of it: it goes to the ATO. <B>No</B> if you
        aren&rsquo;t registered.
      </p>
      <LiveLine>
        {inputs.gstRegistered
          ? `GST is about ${cents(result.breakdown.gst)} of each set at your price.`
          : `At this price you'd take about ${whole(result.yearlyRevenue)} a year${
              result.yearlyRevenue >= GST_THRESHOLD ? ", which means you'd need to register." : "."
            }`}
      </LiveLine>
    </>
  );
}

const GROUPS: Array<{ title: string; intro: string; fields: FieldSpec[] }> = [
  {
    title: "Your set",
    intro: "One full set, from prep to the last coat of oil.",
    fields: [
      {
        key: "productCost",
        label: "Product per set",
        hint: "Dollars of product one set uses: tips, gel, primer, files, wipes and art. Not sure? Put 10.",
        prefix: "A$",
        step: 1,
        help: productHelp,
      },
      {
        key: "hoursPerSet",
        label: "Appointment length",
        hint: "From the client sitting down to your station being clean, in hours. 1.5 means 1 hour 30 minutes.",
        suffix: "hours",
        step: 0.25,
        help: hoursHelp,
      },
      {
        key: "feePct",
        label: "Card and booking fees",
        hint: "The % your card reader or booking app keeps from each payment. Cash only? Put 0.",
        suffix: "%",
        step: 0.1,
        help: feesHelp,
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
        hint: "Room or chair rent for one month. Working from home? Put 0.",
        prefix: "A$",
        suffix: "/ month",
        step: 50,
        help: rentHelp,
      },
      {
        key: "monthlyOther",
        label: "Other costs",
        hint: "Every other monthly bill added together: insurance, apps, ads, phone, power, courses.",
        prefix: "A$",
        suffix: "/ month",
        step: 10,
        help: otherHelp,
      },
      {
        key: "clientsPerDay",
        label: "Clients per day",
        hint: "Sets on a normal working day, not your busiest. Halves are fine, like 2.5.",
        step: 0.5,
        help: clientsHelp,
      },
      {
        key: "daysPerWeek",
        label: "Days you work",
        hint: "Days you do clients each week. A half day counts as 0.5.",
        suffix: "/ week",
        step: 0.5,
        help: daysHelp,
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
        hint: "The wage you want for every hour with a client, before tax.",
        prefix: "A$",
        suffix: "/ hour",
        step: 1,
        help: payHelp,
      },
      {
        key: "profitPct",
        label: "Profit on top",
        hint: "The extra % added on top of your costs and your pay, kept by the business. Not sure? Put 10.",
        suffix: "%",
        step: 1,
        help: profitHelp,
      },
      {
        key: "currentPrice",
        label: "What you charge now",
        hint: "Optional. What clients pay you today for this same set. Leave it empty to skip.",
        prefix: "A$",
        step: 5,
        placeholder: "e.g. 90",
        help: currentHelp,
      },
    ],
  },
];

/**
 * The ? beside a label. Mouse: opens on hover. Touch and keyboard: tap or
 * press to open, tap outside or press Escape to close. The bubble is placed
 * against the screen, so it stays readable and on screen at any width: below
 * the ? when there's room, above it when there isn't.
 */
const BUBBLE_WIDTH = 320;
const BUBBLE_WIDTH_LARGE = 400;
const SCREEN_GAP = 16;

function HelpTip({ id, field, title, children }: { id: string; field: string; title: string; children: ReactNode }) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [place, setPlace] = useState<CSSProperties | null>(null);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const open = hovered || pinned;
  const close = () => {
    setPinned(false);
    setHovered(false);
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Position the bubble from the button's place on screen, and keep it there
  // while the page scrolls or resizes.
  useLayoutEffect(() => {
    if (!open) {
      setPlace(null);
      return;
    }
    const measure = () => {
      const button = buttonRef.current;
      if (!button) return;
      const r = button.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const width = Math.min(vw >= 1024 ? BUBBLE_WIDTH_LARGE : BUBBLE_WIDTH, vw - SCREEN_GAP * 2);
      // Start the bubble a little left of the ?, then pull it back on screen. On large
      // screens, keep it inside the inputs card so it doesn't sit over the black results card.
      const card = button.closest("fieldset")?.getBoundingClientRect();
      const rightLimit = vw >= 1024 && card ? card.right - 8 : vw - SCREEN_GAP;
      const left = Math.max(SCREEN_GAP, Math.min(r.left - 24, rightLimit - width));
      // Below the large-screen layout, the floating price bar covers the bottom of the screen.
      const bottomReserve = vw < 1024 ? 96 : SCREEN_GAP;
      const below = vh - r.bottom - 8 - bottomReserve;
      const above = r.top - 8 - SCREEN_GAP;
      // Measure the bubble at the width it will have.
      const bubble = bubbleRef.current;
      if (bubble) bubble.style.width = `${width}px`;
      const needed = bubble?.scrollHeight ?? 0;
      const placeBelow = { left, width, top: r.bottom + 8, maxHeight: below };
      const placeAbove = { left, width, bottom: vh - r.top + 8, maxHeight: above };
      if (needed <= below) setPlace(placeBelow);
      else if (needed <= above) setPlace(placeAbove);
      else if (vw < 640) {
        // A phone with no room beside the ?: slide up from the bottom of the screen instead.
        setPlace({ left: SCREEN_GAP, width: vw - SCREEN_GAP * 2, bottom: SCREEN_GAP, maxHeight: vh - SCREEN_GAP - 96 });
      } else {
        // Larger screens: beside the ?, centred on it and kept on screen.
        const top = Math.max(96, Math.min(r.top + r.height / 2 - needed / 2, vh - needed - SCREEN_GAP));
        const maxHeight = vh - top - SCREEN_GAP;
        // Left of the ? first, so the bubble sits over the light inputs, not the black results card.
        if (r.left - 12 - width >= SCREEN_GAP) setPlace({ left: r.left - 12 - width, width, top, maxHeight });
        else if (r.right + 12 + width <= vw - SCREEN_GAP) setPlace({ left: r.right + 12, width, top, maxHeight });
        else setPlace(below >= above ? placeBelow : placeAbove);
      }
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const onEnter = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer.current);
    setHovered(true);
  };
  const onLeave = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    // A short grace period lets the mouse cross the gap into the bubble.
    closeTimer.current = window.setTimeout(() => setHovered(false), 150);
  };

  return (
    <span ref={wrapRef} onPointerEnter={onEnter} onPointerLeave={onLeave} className="inline-flex">
      <button
        ref={buttonRef}
        type="button"
        aria-label={title}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          if (!pinned) track("pricing_calculator_help", { field });
          setPinned((p) => !p);
        }}
        className={cn(
          "-m-1.5 rounded-full p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vynl-rose",
          open ? "text-vynl-black" : "text-vynl-gray-500 hover:text-vynl-black"
        )}
      >
        <span
          aria-hidden
          className="flex h-[18px] w-[18px] items-center justify-center rounded-full border border-current text-[11px] font-semibold leading-none"
        >
          ?
        </span>
      </button>
      <div
        id={id}
        ref={bubbleRef}
        style={place ?? { top: 0, left: 0, width: BUBBLE_WIDTH, visibility: "hidden" }}
        className={cn(
          // Blush and slightly see-through, with only a light blur, so the page shows through softly.
          "fixed z-50 flex-col gap-2.5 [&>*]:shrink-0 overflow-y-auto overscroll-contain rounded-2xl p-4 text-xs leading-relaxed",
          "bg-vynl-smoke/[0.72] text-vynl-gray-700 ring-1 ring-vynl-petal backdrop-blur-[3px] shadow-[0_16px_48px_-16px_rgba(185,103,127,0.45)]",
          open ? "flex" : "hidden"
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="font-display text-lg leading-snug text-vynl-black">{title}</p>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="-m-1.5 shrink-0 rounded-full p-1.5 text-vynl-gray-500 hover:text-vynl-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vynl-rose"
          >
            <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </span>
  );
}

function NumberField({
  spec, value, onChange, helpContext,
}: {
  spec: FieldSpec;
  value: string;
  onChange: (v: string) => void;
  helpContext: HelpContext;
}) {
  const id = `calc-${spec.key}`;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="text-2xs font-sans font-medium tracking-widest uppercase text-vynl-gray-600">
          {spec.label}
        </label>
        {spec.help && (
          <HelpTip id={`${id}-help`} field={spec.key} title={spec.help.title}>
            {spec.help.render(helpContext)}
          </HelpTip>
        )}
      </div>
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
  { key: "pay", label: "Your pay", color: "bg-vynl-rose" },
  { key: "profit", label: "Business profit", color: "bg-vynl-petal" },
  { key: "overhead", label: "Rent and monthly costs", color: "bg-vynl-gray-400" },
  { key: "product", label: "Product", color: "bg-vynl-white" },
  { key: "fees", label: "Card fees", color: "bg-vynl-gray-300" },
  { key: "gst", label: "GST", color: "bg-vynl-rose-deep" },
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
              <h3 className="font-display font-medium tracking-tight text-2xl text-vynl-black">{group.title}</h3>
            </div>
            <p className="text-sm text-vynl-gray-500 mb-6">{group.intro}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6">
              {group.fields.map((spec) => (
                <NumberField
                  key={spec.key}
                  spec={spec}
                  value={raw[spec.key]}
                  onChange={set(spec.key)}
                  helpContext={{ inputs, result }}
                />
              ))}
              {group.title === "Your pay" && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <span id="calc-gst-label" className="text-2xs font-sans font-medium tracking-widest uppercase text-vynl-gray-600">
                      Registered for GST
                    </span>
                    <HelpTip id="calc-gst-help" field="gstRegistered" title="Should I say yes to GST?">
                      {gstHelp({ inputs, result })}
                    </HelpTip>
                  </div>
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
                        gst ? "bg-vynl-rose" : "bg-vynl-gray-200"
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
        <div className="bg-vynl-black text-vynl-white rounded-3xl p-6 md:p-8 lg:p-7 flex flex-col gap-7 lg:gap-5 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto overscroll-contain [scrollbar-width:thin] [scrollbar-color:#4B4849_transparent]">
          <div className="flex flex-col gap-2">
            <LabelText light>Charge at least</LabelText>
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
        <span className="text-2xs font-medium tracking-widest uppercase text-vynl-rose">Your price</span>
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
  // How long the form was open before it was sent (bots send it instantly).
  const mountedAt = useRef(0);
  useEffect(() => { mountedAt.current = Date.now(); }, []);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [emailed, setEmailed] = useState(true);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setStatus("loading");
    const elapsedMs = mountedAt.current ? Date.now() - mountedAt.current : undefined;
    try {
      const res = await fetch("/api/pricing-calculator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, company, elapsedMs, inputs, source: getVisitSource() }),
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
        <h3 className="font-display font-medium tracking-tight text-2xl text-vynl-black">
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
        <h3 className="font-display font-medium tracking-tight text-2xl md:text-3xl text-vynl-black">Email me my numbers</h3>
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
          <label htmlFor="calc-hp">Leave this empty</label>
          <input id="calc-hp" type="text" tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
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

