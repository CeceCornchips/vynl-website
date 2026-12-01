import { SITE_URL } from "@/lib/seo";
import {
  GST_THRESHOLD,
  calculatePricing,
  formatAUD,
  type PricingInputs,
} from "@/lib/pricing-calculator";

/** The "here are your numbers" email sent from /pricing-calculator. */

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function row(label: string, value: string, strong = false): string {
  return `<tr>
    <td style="padding:10px 0;border-bottom:1px solid #eee;color:#555;">${escapeHtml(label)}</td>
    <td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right;${strong ? "font-weight:600;color:#111;" : "color:#111;"}">${escapeHtml(value)}</td>
  </tr>`;
}

export function buildPricingEmail(name: string | null, inputs: PricingInputs): string {
  const r = calculatePricing(inputs);
  const money = (n: number) => formatAUD(n, { cents: true });
  const whole = (n: number) => formatAUD(Math.round(n), { cents: false });
  const b = r.breakdown;

  const currentLine = r.current
    ? `<p style="color:#444;">You told us you charge <b>${formatAUD(r.current.price)}</b> now. At that price you pay yourself about <b>${whole(r.current.hourlyPay)} an hour</b>${
        r.current.gap < 0 ? `, and you are ${formatAUD(-r.current.gap)} under the price your numbers need.` : "."
      }</p>`
    : "";

  const gstLine =
    !inputs.gstRegistered && r.yearlyRevenue >= GST_THRESHOLD
      ? `<p style="color:#444;">At this price and workload you would take about ${whole(r.yearlyRevenue)} a year. Once you reach ${formatAUD(GST_THRESHOLD)} you must register for GST, so recalculate with GST on.</p>`
      : "";

  return `
<!DOCTYPE html>
<html>
<body style="font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#111;max-width:560px;margin:0 auto;padding:24px;">
  <p style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#A8873F;margin:0 0 20px;">Vynl Academy · Pricing calculator</p>
  <h1 style="margin:0 0 8px;font-size:24px;font-weight:600;">${name ? `${escapeHtml(name)}, here` : "Here"} are your numbers.</h1>
  <p style="color:#444;margin:0 0 24px;">Charge at least</p>
  <p style="font-size:48px;line-height:1;margin:0 0 8px;font-family:Georgia,serif;">${formatAUD(r.price)}</p>
  <p style="color:#666;margin:0 0 28px;font-size:14px;">per set${inputs.gstRegistered ? ", including GST" : ""} (exactly ${money(r.exactPrice)}, rounded up to the next A$5)</p>

  <h2 style="font-size:16px;margin:0 0 4px;">Where each set’s money goes</h2>
  <table style="border-collapse:collapse;width:100%;font-size:15px;margin-bottom:24px;">
    ${row("Your pay", money(b.pay), true)}
    ${row("Business profit", money(b.profit))}
    ${row("Rent and monthly costs", money(b.overhead))}
    ${row("Product", money(b.product))}
    ${row("Card fees", money(b.fees))}
    ${inputs.gstRegistered ? row("GST", money(b.gst)) : ""}
  </table>

  <h2 style="font-size:16px;margin:0 0 4px;">Your month at this price (${Math.round(r.setsPerMonth)} sets)</h2>
  <table style="border-collapse:collapse;width:100%;font-size:15px;margin-bottom:24px;">
    ${row("Takings", whole(r.monthly.revenue))}
    ${row("Your pay, before tax", whole(r.monthly.pay), true)}
    ${row("Business profit, before tax", whole(r.monthly.profit))}
  </table>

  <p style="color:#444;">Extra art time at your rate: <b>${formatAUD(r.artPerHalfHour)}</b> for 30 minutes, <b>${formatAUD(r.artPerHour)}</b> for an hour.</p>
  <p style="color:#444;">For a A$10K month at this price: <b>${r.setsForTenK} sets</b>, about ${Math.ceil(r.setsForTenKPerWeek)} a week.</p>
  <p style="color:#444;">Below ${whole(r.floorPrice)} a set you are paying to work: that only covers product and monthly costs.</p>
  ${currentLine}
  ${gstLine}

  <h2 style="font-size:16px;margin:28px 0 4px;">What you entered</h2>
  <p style="color:#666;font-size:14px;margin:0;">
    Product ${money(inputs.productCost)} a set · ${inputs.hoursPerSet} hours a set · fees ${inputs.feePct}% ·
    rent ${whole(inputs.monthlyRent)} and other costs ${whole(inputs.monthlyOther)} a month ·
    ${inputs.clientsPerDay} clients a day, ${inputs.daysPerWeek} days a week ·
    pay ${formatAUD(inputs.hourlyPay)} an hour · ${inputs.profitPct}% profit · GST ${inputs.gstRegistered ? "on" : "off"}
  </p>

  <p style="color:#444;margin-top:28px;">Change any number and recalculate at <a href="${SITE_URL}/pricing-calculator" style="color:#B9677F;">vynl.com.au/pricing-calculator</a>.</p>
  <p style="color:#444;">Want the full system: pricing, content, booking and the AI tools that run my studio? Vynl Academy opens in the New Year. <a href="${SITE_URL}/academy" style="color:#B9677F;">See what’s inside</a>.</p>
  <p style="color:#111;font-weight:600;margin-top:24px;">Vynl Academy</p>
  <hr style="border:none;border-top:1px solid #eee;margin:32px 0;" />
  <p style="font-size:11px;color:#999;">
    You asked for these numbers at vynl.com.au/pricing-calculator. They are a guide, not financial or tax advice.
    Reply to this email if you have questions.
  </p>
</body>
</html>`.trim();
}
