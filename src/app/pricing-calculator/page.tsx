import { HeroSection } from "@/components/sections/HeroSection";
import { FAQSection } from "@/components/sections/FAQSection";
import { CTASection } from "@/components/sections/CTASection";
import { PricingCalculator } from "@/components/calculator/PricingCalculator";
import { Container } from "@/components/layout/Container";
import { Heading, LabelText, BodyText, Rule } from "@/components/ui/Typography";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, faqSchema, pageMetadata } from "@/lib/seo";
import { pricingCalculatorFAQs } from "@/data";

const PATH = "/pricing-calculator";
const TITLE = "Nail Tech Pricing Calculator (Australia) | Free Gel-X Price Tool";
const DESCRIPTION =
  "Free pricing calculator for Australian nail techs. Work out what to charge for a Gel-X set from your product costs, rent, time, card fees, GST and the hourly pay you want. By Vynl Academy.";

export const metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION });

const STEPS = [
  {
    title: "Your costs per set",
    body: "Product for one set, plus a fair share of your rent and monthly costs, spread across every set you do in a month.",
  },
  {
    title: "Your pay",
    body: "Your hourly rate multiplied by how long the appointment really takes, including prep, consultation and cleaning up.",
  },
  {
    title: "Profit on top",
    body: "A margin the business keeps, so new products, quiet weeks and courses don’t come out of your pay.",
  },
  {
    title: "Fees and GST",
    body: "Built in so card fees and GST come out of the client’s payment, not out of your pay. Then rounded up to the next A$5.",
  },
];

export default function PricingCalculatorPage() {
  return (
    <>
      <JsonLd
        data={[
          faqSchema(pricingCalculatorFAQs),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Academy", path: "/academy" },
            { name: "Pricing calculator", path: PATH },
          ]),
        ]}
      />

      <HeroSection
        data={{
          eyebrow: "Free tool for nail techs",
          title: "What should you",
          titleItalic: "really charge?",
          subtitle:
            "Work out your price for a Gel-X set from your real costs, your time and the pay you deserve. Made for Australian nail techs by Vynl Academy.",
          primaryCTA: { label: "Start calculating", href: "#calculator" },
          secondaryCTA: { label: "How it works", href: "#how-it-works" },
          colorScheme: "dark",
        }}
        variant="compact"
      />

      {/* ── Calculator ── */}
      <section id="calculator" className="py-16 md:py-24 bg-vynl-smoke scroll-mt-20">
        <Container size="xl">
          <div className="flex flex-col gap-4 mb-10 md:mb-12 max-w-2xl">
            <div className="flex items-center gap-4">
              <Rule />
              <LabelText>Pricing calculator</LabelText>
            </div>
            <Heading as="h2" size="xl">
              Your numbers, <span className="italic text-vynl-rose-deep">your price.</span>
            </Heading>
            <BodyText className="text-vynl-gray-600">
              The example numbers are a starting point. Change each one to match your business and your price
              updates as you type.
            </BodyText>
          </div>
          <PricingCalculator />
        </Container>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" className="py-20 md:py-28 bg-vynl-white scroll-mt-20">
        <Container size="xl">
          <div className="flex flex-col items-center text-center gap-5 mb-14">
            <div className="flex items-center gap-4 justify-center">
              <Rule />
              <LabelText>How it works</LabelText>
              <Rule />
            </div>
            <Heading as="h2" size="xl" className="max-w-2xl">
              A price built from the bottom up
            </Heading>
            <BodyText className="max-w-xl text-vynl-gray-600">
              Most new techs copy the salon down the road. This works the other way: it starts with what a set
              costs you, then adds the pay you need.
            </BodyText>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
            {STEPS.map((step, i) => (
              <li key={step.title} className="bg-vynl-smoke rounded-3xl p-6 md:p-7 flex flex-col gap-3">
                <span className="font-display text-3xl text-vynl-rose-deep">0{i + 1}</span>
                <Heading as="h3" size="xs">{step.title}</Heading>
                <BodyText size="sm" className="text-vynl-gray-600">{step.body}</BodyText>
              </li>
            ))}
          </ol>
          <p className="mt-10 text-center text-xs text-vynl-gray-500 max-w-xl mx-auto">
            A guide to help you price with confidence, not financial or tax advice. Talk to your accountant about
            tax, super and GST.
          </p>
        </Container>
      </section>

      <FAQSection
        meta={{
          label: "Pricing questions",
          title: "Pricing your nail services",
        }}
        items={pricingCalculatorFAQs}
        className="bg-vynl-smoke"
      />

      <CTASection
        label="Vynl Academy"
        title="Learn the whole system,"
        titleItalic="not just the price."
        subtitle="Pricing, content, booking and the AI tools that run a fully booked Gel-X studio. Vynl Academy opens in the New Year."
        primaryCTA={{ label: "Explore the Academy", href: "/academy" }}
        secondaryCTA={{ label: "Join the waitlist", href: "/academy#waitlist" }}
        variant="black"
      />
    </>
  );
}
