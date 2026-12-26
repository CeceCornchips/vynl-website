import { HeroSection } from "@/components/sections/HeroSection";
import { CTASection } from "@/components/sections/CTASection";
import { GelXCourse } from "@/components/academy/GelXCourse";
import { Container } from "@/components/layout/Container";
import { Heading, LabelText, BodyText, Subheading } from "@/components/ui/Typography";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

const PATH = "/gel-x-retention";
const TITLE = "Free Gel-X Retention Mini-Course | Stop Your Gel-X Lifting";
const DESCRIPTION =
  "Free mini-course for nail techs: why Gel-X lifts, doesn't last or pops off, and a full Gel-X set from start to finish. Two short videos from Vynl, a Gel-X studio in Western Sydney.";

export const metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION });

const LEARN = [
  {
    title: "Size every nail on its own",
    body: "Nail beds are different on every client, and on every finger. Why one tip size for everyone causes lifting, and how a tip should sit.",
  },
  {
    title: "Handle oily nail beds",
    body: "Why two clients can get the same set and one lifts in days, and the prep step that matters most for oily nails.",
  },
  {
    title: "Clean the nail plate properly",
    body: "Pushing the cuticle back isn’t enough. What to remove, how matte is matte enough, and what not to touch once you’re prepped.",
  },
  {
    title: "Watch a full set",
    body: "Every step of a real Gel-X set from start to finish, with the products I use in my studio.",
  },
];

export default function GelXRetentionPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Academy", path: "/academy" },
            { name: "Gel-X Retention Mini-Course", path: PATH },
          ]),
        ]}
      />

      <HeroSection
        data={{
          eyebrow: "Free mini-course for nail techs",
          title: "Stop your Gel-X",
          titleAccent: "lifting.",
          subtitle:
            "Two short videos from a working Gel-X studio: why sets lift, then a full set from start to finish. How I get my retention to last 4 to 8 weeks.",
          primaryCTA: { label: "Watch it free", href: "#course" },
          secondaryCTA: { label: "What you’ll learn", href: "#learn" },
          colorScheme: "dark",
        }}
        variant="compact"
      />

      {/* ── The course ── */}
      <section id="course" className="py-20 md:py-28 bg-vynl-smoke scroll-mt-20">
        <Container>
          <div className="flex flex-col gap-5 mb-12 md:mb-14 max-w-2xl">
            <div className="flex items-center gap-4">
              <LabelText>Gel-X Retention Mini-Course</LabelText>
            </div>
            <Heading as="h2" size="section">
              Two videos, <span className="text-vynl-rose-deep">better retention.</span>
            </Heading>
            <Subheading>
              About 15 minutes in total. Watch video 1 first: it’ll probably explain exactly why your last set lifted.
            </Subheading>
          </div>
          <GelXCourse />
        </Container>
      </section>

      {/* ── What you'll learn ── */}
      <section id="learn" className="py-20 md:py-28 bg-vynl-white scroll-mt-20">
        <Container>
          <div className="flex flex-col items-center text-center gap-5 mb-12 md:mb-14">
            <div className="flex items-center gap-4 justify-center">
              <LabelText>What you’ll learn</LabelText>
            </div>
            <Heading as="h2" size="section" className="max-w-2xl">
              It’s almost never the product
            </Heading>
            <Subheading className="max-w-xl">
              If your sets lift after a week, it’s usually a couple of small things in your prep. These are the ones
              I see most.
            </Subheading>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
            {LEARN.map((item, i) => (
              <li key={item.title} className="bg-vynl-smoke rounded-3xl p-6 md:p-7 flex flex-col gap-3">
                <span className="font-display text-3xl text-vynl-rose-deep">0{i + 1}</span>
                <Heading as="h3" size="xs">{item.title}</Heading>
                <BodyText size="sm" className="text-vynl-gray-600">{item.body}</BodyText>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <CTASection
        label="Vynl Academy"
        title="Ready for the"
        titleAccent="full Masterclass?"
        subtitle="Every step broken down properly: sizing, prep, how much gel, curing and fixing lifting, plus feedback on your own sets. Doors open soon."
        primaryCTA={{ label: "Explore the Academy", href: "/academy" }}
        secondaryCTA={{ label: "Free pricing calculator", href: "/pricing-calculator" }}
        variant="black"
      />
    </>
  );
}
