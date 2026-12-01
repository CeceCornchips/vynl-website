/**
 * Nail tech pricing calculator: the maths, shared by the page (live results)
 * and the API route (the "email me my numbers" summary), so both always agree.
 *
 * The price is worked out so that, after card fees and GST come off what the
 * client pays, what's left covers product, a fair share of the month's fixed
 * costs, the tech's own hourly pay and a profit margin on top.
 *
 * All money is in Australian dollars. Prices are what the client pays: they
 * include GST when the tech is registered for it.
 */

export interface PricingInputs {
  /** Product used on one set (tips, gel, primer, files, wipes, art supplies). */
  productCost: number;
  /** Full appointment length in hours, including prep and clean-up. */
  hoursPerSet: number;
  /** Card and booking fees, as a percentage of what the client pays. */
  feePct: number;
  /** Room or chair rent per month. */
  monthlyRent: number;
  /** Everything else per month: insurance, apps, marketing, phone, power. */
  monthlyOther: number;
  clientsPerDay: number;
  daysPerWeek: number;
  /** What the tech pays themself per hour, before tax. */
  hourlyPay: number;
  /** Profit kept in the business on top of costs and pay. */
  profitPct: number;
  gstRegistered: boolean;
  /** Optional: what the tech charges for this set today. 0 = not given. */
  currentPrice: number;
}

export const DEFAULT_INPUTS: PricingInputs = {
  productCost: 10,
  hoursPerSet: 2,
  feePct: 2,
  monthlyRent: 600,
  monthlyOther: 300,
  clientsPerDay: 3,
  daysPerWeek: 4,
  hourlyPay: 40,
  profitPct: 10,
  gstRegistered: false,
  currentPrice: 0,
};

/** Upper bounds keep a typo (or a hostile API call) from producing nonsense. */
const LIMITS: Record<Exclude<keyof PricingInputs, "gstRegistered">, [number, number]> = {
  productCost: [0, 500],
  hoursPerSet: [0.25, 8],
  feePct: [0, 10],
  monthlyRent: [0, 20000],
  monthlyOther: [0, 20000],
  clientsPerDay: [0.5, 12],
  daysPerWeek: [0.5, 7],
  hourlyPay: [0, 500],
  profitPct: [0, 100],
  currentPrice: [0, 2000],
};

export const GST_THRESHOLD = 75000;
export const TEN_K = 10000;
const WEEKS_PER_MONTH = 52 / 12;
const GST_SHARE = 1 / 11; // the GST inside a GST-inclusive price

/** Coerces untrusted values (form fields, JSON bodies) into safe inputs. */
export function sanitizeInputs(raw: Partial<Record<keyof PricingInputs, unknown>>): PricingInputs {
  const out = { ...DEFAULT_INPUTS };
  for (const key of Object.keys(LIMITS) as Array<keyof typeof LIMITS>) {
    const value = Number(raw[key]);
    if (!Number.isFinite(value)) continue;
    const [min, max] = LIMITS[key];
    // currentPrice 0 means "not given", so it may sit below its minimum.
    out[key] = key === "currentPrice" && value <= 0 ? 0 : Math.min(max, Math.max(min, value));
  }
  out.gstRegistered = raw.gstRegistered === true || raw.gstRegistered === "true";
  return out;
}

export interface PricingResult {
  setsPerMonth: number;
  /** Rent and other monthly costs shared across every set. */
  overheadPerSet: number;
  /** The tech's pay for the time one set takes. */
  payPerSet: number;
  /** The exact price that covers everything, before rounding. */
  exactPrice: number;
  /** exactPrice rounded up to the next A$5: the price to charge. */
  price: number;
  /** Below this the tech pays to work: costs covered, nothing left for them. */
  floorPrice: number;
  /** Where each dollar of `price` goes. Sums to `price`. */
  breakdown: {
    product: number;
    overhead: number;
    pay: number;
    profit: number;
    fees: number;
    gst: number;
  };
  monthly: {
    revenue: number;
    pay: number;
    profit: number;
  };
  /** Price of extra art time, rounded up to the next A$5. */
  artPerHalfHour: number;
  artPerHour: number;
  /** Sets needed for A$10,000 of takings in a month at `price`. */
  setsForTenK: number;
  setsForTenKPerWeek: number;
  /** Takings a year at `price`, to compare with the GST threshold. */
  yearlyRevenue: number;
  /** Only when a current price was given. */
  current: null | {
    price: number;
    /** What the tech actually earns per hour at that price (can be negative). */
    hourlyPay: number;
    /** How far the current price is under (negative) or over the price to charge. */
    gap: number;
  };
}

const roundUpTo5 = (n: number) => Math.ceil(n / 5 - 1e-9) * 5;

export function calculatePricing(inputs: PricingInputs): PricingResult {
  const {
    productCost, hoursPerSet, feePct, monthlyRent, monthlyOther,
    clientsPerDay, daysPerWeek, hourlyPay, profitPct, gstRegistered, currentPrice,
  } = inputs;

  const setsPerMonth = clientsPerDay * daysPerWeek * WEEKS_PER_MONTH;
  const overheadPerSet = setsPerMonth > 0 ? (monthlyRent + monthlyOther) / setsPerMonth : 0;
  const payPerSet = hourlyPay * hoursPerSet;
  const fee = feePct / 100;
  const gstShare = gstRegistered ? GST_SHARE : 0;
  // Share of the client's payment the business keeps after fees and GST.
  const kept = 1 - fee - gstShare;

  const needed = (productCost + overheadPerSet + payPerSet) * (1 + profitPct / 100);
  const exactPrice = needed / kept;
  const price = roundUpTo5(exactPrice);
  const floorPrice = (productCost + overheadPerSet) / kept;

  const fees = price * fee;
  const gst = price * gstShare;
  const profit = price - fees - gst - productCost - overheadPerSet - payPerSet;

  const artHour = (hourlyPay * (1 + profitPct / 100)) / kept;

  const setsForTenK = Math.ceil(TEN_K / price);

  const current =
    currentPrice > 0
      ? {
          price: currentPrice,
          hourlyPay:
            (currentPrice * kept - productCost - overheadPerSet) / hoursPerSet,
          gap: currentPrice - price,
        }
      : null;

  return {
    setsPerMonth,
    overheadPerSet,
    payPerSet,
    exactPrice,
    price,
    floorPrice,
    breakdown: { product: productCost, overhead: overheadPerSet, pay: payPerSet, profit, fees, gst },
    monthly: {
      revenue: price * setsPerMonth,
      pay: payPerSet * setsPerMonth,
      profit: profit * setsPerMonth,
    },
    artPerHalfHour: roundUpTo5(artHour / 2),
    artPerHour: roundUpTo5(artHour),
    setsForTenK,
    setsForTenKPerWeek: setsForTenK / WEEKS_PER_MONTH,
    yearlyRevenue: price * setsPerMonth * 12,
    current,
  };
}

/** "A$125" for whole dollars, "A$17.31" otherwise; negatives as "−A$4". */
export function formatAUD(value: number, opts: { cents?: boolean } = {}): string {
  const cents = opts.cents ?? !Number.isInteger(Math.round(value * 100) / 100);
  const abs = Math.abs(value);
  const text = abs.toLocaleString("en-AU", {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
  return `${value < 0 ? "−" : ""}A$${text}`;
}
