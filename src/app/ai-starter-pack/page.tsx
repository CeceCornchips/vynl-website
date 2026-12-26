import { HeroSection } from "@/components/sections/HeroSection";
import { CTASection } from "@/components/sections/CTASection";
import { AIStarterPack } from "@/components/academy/AIStarterPack";
import { Container } from "@/components/layout/Container";
import { Heading, LabelText, BodyText, Subheading } from "@/components/ui/Typography";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { AI_PACK_RULES } from "@/data/ai-starter-pack";

const PATH = "/ai-starter-pack";
const TITLE = "Free AI Starter Pack for Nail Techs | 10 Claude Prompts";
const DESCRIPTION =
  "Free for nail techs: 10 copy-and-paste AI prompts for your captions, DM replies, booking policy, slow weeks, price rises and weekly numbers. From Vynl, a Gel-X studio in Western Sydney.";

export const metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION });

export default function AIStarterPackPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Academy", path: "/academy" },
            { name: "AI Starter Pack", path: PATH },
          ]),
        ]}
      />

      <HeroSection
        data={{
          eyebrow: "Free guide for nail techs",
          title: "The AI",
          titleAccent: "starter pack.",
          subtitle:
            "10 copy-and-paste prompts for your captions, DMs and admin, from my studio to yours. No tech skills needed.",
          primaryCTA: { label: "Get it free", href: "#pack" },
          secondaryCTA: { label: "What’s inside", href: "#parts" },
          colorScheme: "dark",
        }}
        variant="compact"
      />

      {/* ── The pack ── */}
      <section id="pack" className="py-20 md:py-28 bg-vynl-smoke scroll-mt-20">
        <Container>
          <div className="flex flex-col gap-5 mb-12 md:mb-14 max-w-2xl">
            <div className="flex items-center gap-4">
              <LabelText>AI Starter Pack</LabelText>
            </div>
            <Heading as="h2" size="section">
              10 prompts, <span className="text-vynl-rose-deep">less admin.</span>
            </Heading>
            <Subheading>
              These are the prompts I use to run the admin side of my studio. Copy one, fill in the parts in [square
              brackets] with your own details, and paste it into Claude, a free AI assistant.
            </Subheading>
          </div>
          <AIStarterPack />
        </Container>
      </section>

      {/* ── Keep it safe ── */}
      <section id="rules" className="py-20 md:py-28 bg-vynl-white scroll-mt-20">
        <Container>
          <div className="flex flex-col items-center text-center gap-5 mb-12 md:mb-14">
            <div className="flex items-center gap-4 justify-center">
              <LabelText>Keep it safe</LabelText>
            </div>
            <Heading as="h2" size="section" className="max-w-2xl">
              The <span className="text-vynl-rose-deep">rules.</span>
            </Heading>
            <Subheading className="max-w-xl">
              AI is your assistant. You’re still the one in charge.
            </Subheading>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
            {AI_PACK_RULES.map((rule, i) => (
              <li key={rule} className="bg-vynl-smoke rounded-3xl p-6 md:p-7 flex flex-col gap-3">
                <span className="font-display text-3xl text-vynl-rose-deep">0{i + 1}</span>
                <BodyText size="sm" className="text-vynl-black">{rule}</BodyText>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <CTASection
        label="Vynl Academy"
        title="Ready for"
        titleAccent="more?"
        subtitle="This pack is the start. Inside Vynl Academy I show you, step by step, how I run my Gel-X studio, plus feedback on your own sets. Doors open soon."
        primaryCTA={{ label: "Explore the Academy", href: "/academy" }}
        secondaryCTA={{ label: "Free Gel-X mini-course", href: "/gel-x-retention" }}
        variant="black"
      />
    </>
  );
}
