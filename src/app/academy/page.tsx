import Image from "next/image";
import { FAQSection } from "@/components/sections/FAQSection";
import { Heading, Subheading, BodyText, LabelText } from "@/components/ui/Typography";
import { PrimaryButton, GhostButton, PetalButton } from "@/components/ui/Buttons";
import { Container } from "@/components/layout/Container";
import { WaitlistForm } from "@/components/forms/Forms";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, courseSchema, faqSchema, pageMetadata } from "@/lib/seo";
import { academyWaitlistConfig, academyFAQs, sitePhotos } from "@/data";
import { getSitePhotos } from "@/lib/site-photos";

/**
 * The Vynl Academy page. Styled to match the owner's Academia site
 * (vynlacademy.com), her ask on 16 Dec 2026: the studio photo hero with a
 * pink, the VYNL ACADEMY banner, then alternating blush, white and
 * black sections. Until doors open it collects waitlist sign-ups instead of
 * linking to the courses. The owner asked on 16 Dec 2026 to keep the launch
 * date off the site for now, so don't add one back until she announces it.
 */

const PATH = "/academy";
const TITLE = "Nail Course Australia | Gel-X Training & Nail Education";
const DESCRIPTION =
  "Online nail course for Australian nail artists. Gel-X application, advanced nail art, pricing and brand building from Vynl Academy. Doors open soon. Join the waitlist for founding member pricing.";

export const metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION });

const COURSES = [
  {
    title: "Introduction to Gel-X",
    level: "Start here",
    body: "Nail anatomy, hygiene, tools and your station, colour theory, and the business basics of pricing, clients and aftercare.",
    image: "/images/academy/course-introduction.jpg",
  },
  {
    title: "Gel-X Masterclass",
    level: "The full service",
    body: "The full Gel-X service, step by step: sizing and shapes, prep, application, nail art technique by technique, maintenance and safe removal.",
    image: "/images/academy/course-masterclass.jpg",
  },
  {
    title: "Advanced Gel-X Artistry",
    level: "For working artists",
    body: "Surface science, top coat chemistry, French, ombré, blooming gel and the finishing detail that sets your work apart.",
    image: "/images/academy/course-advanced.jpg",
  },
];

const CURRICULUM = [
  {
    title: "Foundations and hygiene",
    body: "Nail anatomy, health assessments, client consultations and the three levels of decontamination.",
  },
  {
    title: "Sizing, prep and application",
    body: "Tip sizing and shape selection, the complete prep sequence, then Gel-X application step by step.",
  },
  {
    title: "Nail art technique",
    body: "French tips, chrome, cat eye, blooming gel, foils, 3D gel flowers and embellishments, one technique at a time.",
  },
  {
    title: "Advanced artistry",
    body: "Surface science, top coat chemistry, gradients and the finishing detail clients happily pay more for.",
  },
  {
    title: "Maintenance and removal",
    body: "Maintenance at two to three weeks, a safe full soak-off and fixing the problems every artist meets.",
  },
  {
    title: "The business of nails",
    body: "Pricing your work, managing clients, liability and aftercare, and building a brand people book for.",
  },
];

const STATS = [
  { big: "Gel-X", small: "Specialist education, nothing else" },
  { big: "All levels", small: "From your first set to advanced art" },
  { big: "Online", small: "Self-paced, on any device" },
  { big: "Certified", small: "A certificate when you finish" },
];

const AUDIENCE = [
  {
    title: "You’re brand new",
    body: "No experience needed. Introduction to Gel-X starts at the very beginning and builds from there.",
  },
  {
    title: "You’re already practising",
    body: "You’ve been doing nails and want to sharpen your technique, your art and your prices.",
  },
  {
    title: "You want to build a brand",
    body: "You’re not only here for technique. You want to build something real, with your name on it.",
  },
];

const OUTCOMES = [
  "Confident, consistent Gel-X technique.",
  "Advanced nail art that stands out.",
  "Pricing that reflects your skill.",
  "A brand, not just a service.",
];

export default async function AcademyPage() {
  // Her newest photos, which she edits herself at /edit-photos.
  const photos = await getSitePhotos();

  return (
    <>
      <JsonLd
        data={[
          courseSchema({
            name: "Vynl Academy — Gel-X and nail art training",
            description: DESCRIPTION,
            path: PATH,
            teaches: CURRICULUM.map((module) => module.title),
          }),
          faqSchema(academyFAQs),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Academy", path: PATH },
          ]),
        ]}
      />

      {/* ── Hero: the studio photo, darkened, with the banner below ── */}
      <section className="relative overflow-hidden bg-vynl-black">
        <Image
          src="/images/academy/academia-hero.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div aria-hidden className="absolute inset-0 bg-black/55" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent to-vynl-black" />

        <Container className="relative pt-36 md:pt-44">
          <div className="flex flex-col gap-7 max-w-3xl">
            <LabelText light>Online · Self-paced · All levels</LabelText>
            <h1 className="font-display font-medium text-vynl-white text-[2.5rem] sm:text-6xl md:text-7xl lg:text-8xl leading-[1.05] tracking-tight">
              Gel-X education,
              <br />
              <span className="text-vynl-petal">refined.</span>
            </h1>
            <p className="text-base md:text-lg font-sans text-vynl-gray-100 max-w-xl leading-relaxed">
              Professional nail education from a specialist Gel-X studio. Learn the technique, the art and the
              business behind a fully booked chair, at your own pace. Doors open soon.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <PetalButton href="#waitlist" size="lg" className="btn-shimmer">
                Join the waitlist
              </PetalButton>
              <GhostButton href="#courses" size="lg" className="text-vynl-white border-white/30 hover:border-white/60">
                See the courses
              </GhostButton>
            </div>
          </div>
        </Container>

        <Container className="relative pt-14 md:pt-20 pb-16 md:pb-24">
          <div className="relative mx-auto max-w-5xl aspect-[16/9] overflow-hidden rounded-3xl">
            <Image
              src="/images/academy/academy-banner.jpg"
              alt="Vynl Academy: three Gel-X sets"
              fill
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover"
            />
          </div>
        </Container>
      </section>

      {/* ── Quote ── */}
      <section className="py-20 md:py-28 bg-white">
        <Container>
          <div className="mx-auto max-w-3xl flex flex-col items-center text-center gap-7">
            <p className="font-display text-2xl md:text-3xl lg:text-4xl leading-snug text-vynl-black">
              “Not a weekend workshop. Not a playlist of scattered tutorials. Specialist Gel-X education, where detail
              is the only standard.”
            </p>
            <LabelText>Vynl Academy</LabelText>
          </div>
        </Container>
      </section>

      {/* ── The courses ── */}
      <section id="courses" className="scroll-mt-20 py-20 md:py-28 bg-vynl-smoke">
        <Container>
          <div className="flex flex-col gap-5 mb-12 md:mb-14">
            <LabelText>The courses</LabelText>
            <Heading as="h2" size="section">Start where you are.</Heading>
            <Subheading>
              From your very first set to advanced nail art, each course builds on the last.
            </Subheading>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
            {COURSES.map((course) => (
              <article key={course.title} className="overflow-hidden rounded-3xl bg-white border border-vynl-petal flex flex-col">
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Image
                    src={course.image}
                    alt={`${course.title} course banner`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-6 md:p-7 flex flex-col gap-3 flex-1">
                  <Heading as="h3" size="xs">{course.title}</Heading>
                  <BodyText size="sm" className="flex-1">{course.body}</BodyText>
                  <LabelText className="pt-1">{course.level}</LabelText>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* ── Why Vynl ── */}
      <section className="py-20 md:py-28 bg-white">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="relative aspect-[4/3] lg:aspect-[4/5] overflow-hidden rounded-3xl">
              <Image
                src="/images/academy/studio-room.jpg"
                alt="Inside the Vynl studio: an arched mirror, an olive tree and a cream sofa"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col gap-6">
              <LabelText>Why Vynl</LabelText>
              <Heading as="h2" size="section">Taught from the chair, not a classroom.</Heading>
              <Subheading>
                Vynl is a Gel-X specialist studio in Cranebrook, a few minutes from Penrith in Western Sydney. No
                acrylic, no gel polish only, no compromises.
              </Subheading>
              <Subheading>
                Every lesson in the academy comes from that chair: the same products, prep, application and finishing
                standards used on every client set, broken down so you can repeat them on your own clients.
              </Subheading>
              <div className="pt-2">
                <PrimaryButton href="/" size="lg">
                  Visit the studio
                </PrimaryButton>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── The work ── */}
      <section className="pt-20 md:pt-28 pb-16 md:pb-20 bg-vynl-black">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 items-end mb-12 md:mb-14">
            <div className="flex flex-col gap-5">
              <LabelText light>The work</LabelText>
              <Heading as="h2" size="section" className="text-vynl-white">Sets that speak for themselves.</Heading>
            </div>
            <Subheading className="text-vynl-gray-300 md:max-w-sm">
              Every technique in the courses is one we use on real clients, every week, in the studio.
            </Subheading>
          </div>
        </Container>
        {/* The same 12 photos as the Academia gallery, in the same order, sliding
            slowly in a loop (the list is drawn twice so the loop has no seam). */}
        <div
          className="overflow-hidden"
          style={{
            maskImage: "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)",
            WebkitMaskImage: "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)",
          }}
        >
          <div className="marquee-track flex w-max" style={{ ["--marquee-duration" as string]: "60s" }}>
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 gap-3 pr-3">
                {photos.map((photo) => (
                  <li key={photo.src} className="group relative h-72 w-56 sm:h-96 sm:w-72 shrink-0 overflow-hidden rounded-3xl bg-white/5">
                    <Image
                      src={photo.src}
                      alt={copy === 0 ? photo.alt : ""}
                      fill
                      sizes="(max-width: 640px) 224px, 288px"
                      className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
                    />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      {/* ── The curriculum (the menu's "What You'll Learn" links here) ── */}
      <section id="curriculum" className="scroll-mt-20 py-20 md:py-28 bg-vynl-smoke">
        <Container>
          <div className="flex flex-col gap-5 mb-12 md:mb-14">
            <LabelText>The curriculum</LabelText>
            <Heading as="h2" size="section">Everything a working nail artist needs.</Heading>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {CURRICULUM.map((module, i) => (
              <li key={module.title} className="rounded-3xl bg-white p-6 md:p-7 flex flex-col gap-3">
                <span className="font-display text-3xl text-vynl-rose-deep">0{i + 1}</span>
                <Heading as="h3" size="xs">{module.title}</Heading>
                <BodyText size="sm">{module.body}</BodyText>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* ── At a glance ── */}
      <section className="py-14 md:py-20 bg-white">
        <Container>
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            {STATS.map((stat) => (
              <div key={stat.big} className="flex flex-col items-center text-center gap-2">
                <dt className="font-display text-3xl md:text-5xl text-vynl-rose-deep">{stat.big}</dt>
                <dd className="text-sm font-sans text-vynl-gray-600">
                  {stat.small}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* ── Who it's for ── */}
      <section className="py-20 md:py-28 bg-vynl-black">
        <Container>
          <div className="flex flex-col gap-5 mb-12 md:mb-14">
            <LabelText light>Who it’s for</LabelText>
            <Heading as="h2" size="section" className="text-vynl-white">The academy is for you if…</Heading>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
            {AUDIENCE.map((item) => (
              <div key={item.title} className="rounded-3xl bg-vynl-gray-900 p-6 md:p-7 flex flex-col gap-3">
                <Heading as="h3" size="xs" className="text-vynl-white">{item.title}</Heading>
                <BodyText size="sm" className="text-vynl-gray-300">{item.body}</BodyText>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── The outcome ── */}
      <section className="py-20 md:py-28 bg-vynl-smoke">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="flex flex-col gap-6">
              <LabelText>The outcome</LabelText>
              <Heading as="h2" size="section">
                From learning
                <br />
                to fully booked.
              </Heading>
              <Subheading>
                Vynl Academy takes you from wherever you are now to work you can charge your worth for.
              </Subheading>
              <ul className="flex flex-col gap-3">
                {OUTCOMES.map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <span aria-hidden className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-vynl-rose-deep" />
                    <BodyText size="sm">{line}</BodyText>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <PrimaryButton href="#waitlist" size="lg">
                  Join the waitlist
                </PrimaryButton>
              </div>
            </div>
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
              <Image
                src={sitePhotos.academyOutcome.src}
                alt={sitePhotos.academyOutcome.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* ── FAQ ── */}
      <FAQSection
        meta={{
          label: "FAQ",
          title: "Questions about the academy.",
          colorScheme: "light",
        }}
        items={academyFAQs}
      />

      {/* ── Ready? The waitlist ── */}
      <section id="waitlist" className="scroll-mt-20 py-20 md:py-28 bg-vynl-black">
        <Container>
          <div className="mx-auto max-w-xl flex flex-col items-center text-center gap-5 mb-10">
            <LabelText light>Ready?</LabelText>
            <Heading as="h2" size="section" className="text-vynl-white">
              Your nail brand starts <span className="text-vynl-petal">here.</span>
            </Heading>
            <Subheading className="text-vynl-gray-300">
              Doors open soon. Join the waitlist to hear the date first, plus a free course, early access and
              founding member pricing.
            </Subheading>
          </div>
          <div className="max-w-lg mx-auto">
            <WaitlistForm {...academyWaitlistConfig} colorScheme="dark" />
          </div>
        </Container>
      </section>
    </>
  );
}
