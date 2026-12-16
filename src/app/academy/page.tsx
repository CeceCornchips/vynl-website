import Image from "next/image";
import Link from "next/link";
import { FAQSection } from "@/components/sections/FAQSection";
import { Container } from "@/components/layout/Container";
import { WaitlistForm } from "@/components/forms/Forms";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, courseSchema, faqSchema, pageMetadata } from "@/lib/seo";
import { academyWaitlistConfig, academyFAQs, sitePhotos } from "@/data";
import { cn } from "@/lib/utils";

/**
 * The Vynl Academy page. Styled to match the owner's Academia site
 * (vynlacademy.com), her ask on 16 Dec 2026: the studio photo hero with a
 * champagne italic, the VYNL ACADEMY banner, then alternating stone, white and
 * black sections. Until doors open on 29 January it collects waitlist
 * sign-ups instead of linking to the courses.
 */

const PATH = "/academy";
const TITLE = "Nail Course Australia | Gel-X Training & Nail Education";
const DESCRIPTION =
  "Online nail course for Australian nail artists. Gel-X application, advanced nail art, pricing and brand building from Vynl Academy. Doors open 29 January 2027. Join the waitlist for founding member pricing.";

export const metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION });

// The Academia site's colours: a warm stone, white and near-black sections,
// with champagne in place of pink.
const STONE = "bg-[#F4F2EF]";
const INK = "bg-[#0A0A0B]";

const buttonBase =
  "inline-flex items-center justify-center h-12 px-8 text-xs font-sans font-medium uppercase tracking-[0.2em] transition-colors duration-300";
const champagneLight = cn(buttonBase, "bg-vynl-champagne-light text-[#111113] hover:bg-white");
const champagne = cn(buttonBase, "bg-vynl-champagne text-[#111113] hover:bg-vynl-champagne-light");
const ghostLight = cn(buttonBase, "bg-white/10 border border-white/30 text-white hover:bg-white/20");

const headingClass = "font-display font-normal text-4xl md:text-5xl leading-[1.08] tracking-tight";

function Eyebrow({ children, dark, center }: { children: React.ReactNode; dark?: boolean; center?: boolean }) {
  return (
    <div className={cn("flex items-center gap-4", center && "justify-center")}>
      <span aria-hidden className={cn("h-px w-8", dark ? "bg-vynl-champagne/70" : "bg-vynl-gray-300")} />
      <p
        className={cn(
          "text-[11px] font-sans font-medium uppercase tracking-[0.24em]",
          dark ? "text-vynl-champagne-light" : "text-vynl-gray-600"
        )}
      >
        {children}
      </p>
    </div>
  );
}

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

/** "Sets that speak for themselves": the owner's Academia gallery photos, same order. */
const WORK_PHOTOS = [
  { file: "work-01", alt: "Mismatched almond Gel-X set with zebra print, pearls, a 3D shell and painted flowers" },
  { file: "work-02", alt: "Nude almond Gel-X nails with a soft gold chrome fade and gold studs" },
  { file: "work-03", alt: "Sheer nude almond Gel-X nails with lilac chrome French tips, gold linework and 3D flowers" },
  { file: "work-04", alt: "Stiletto Gel-X set with 3D lilies, gold swirls and pearl accents" },
  { file: "work-05", alt: "Pink almond Gel-X nails with zebra, leopard and orange French tips" },
  { file: "work-06", alt: "Sheer almond Gel-X nails with pink French tips, gold swirls and painted flowers" },
  { file: "work-07", alt: "Square Gel-X nails with orange tiger stripe French tips and gold accents" },
  { file: "work-08", alt: "Almond Gel-X set with bright airbrushed flames and white linework" },
  { file: "work-09", alt: "Stiletto Gel-X nails with green ombré tips, gold linework and 3D flowers" },
  { file: "work-10", alt: "Almond Gel-X nails with black star French tips and silver studs" },
  { file: "work-11", alt: "Stiletto Gel-X set with 3D pink flowers, gold charms and zebra tips" },
  { file: "work-12", alt: "Almond Gel-X set mixing gold 3D swirls, a painted hibiscus and green chrome" },
].map(({ file, alt }) => ({ src: `/images/academy/work/${file}.jpg`, alt }));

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

export default function AcademyPage() {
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
      <section className={cn("relative overflow-hidden", INK)}>
        <Image
          src="/images/academy/academia-hero.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div aria-hidden className="absolute inset-0 bg-black/55" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent to-[#0A0A0B]" />

        <Container className="relative pt-36 md:pt-44">
          <div className="flex flex-col gap-7 max-w-3xl">
            <div className="flex items-center gap-4">
              <span aria-hidden className="h-px w-8 bg-white/60" />
              <p className="text-[11px] font-sans font-medium uppercase tracking-[0.24em] text-white/85">
                Online · Self-paced · All levels
              </p>
            </div>
            <h1 className="font-display font-medium text-white text-[2.5rem] sm:text-6xl md:text-7xl lg:text-8xl leading-[1.02] tracking-tight">
              Gel-X education,
              <br />
              <span className="italic text-vynl-champagne-light">refined.</span>
            </h1>
            <p className="text-base md:text-lg font-sans font-light text-white/85 leading-relaxed max-w-2xl">
              Professional nail education from a specialist Gel-X studio. Learn the technique, the art and the
              business behind a fully booked chair, at your own pace. Doors open Friday 29 January 2027.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Link href="#waitlist" className={champagneLight}>
                Join the waitlist
              </Link>
              <Link href="#courses" className={ghostLight}>
                See the courses
              </Link>
            </div>
          </div>
        </Container>

        <Container className="relative pt-14 md:pt-20 pb-16 md:pb-24">
          <div className="relative mx-auto max-w-5xl aspect-[16/9] overflow-hidden">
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
            <span aria-hidden className="h-px w-10 bg-vynl-champagne" />
            <p className="font-display italic text-2xl md:text-4xl leading-snug text-vynl-black">
              “Not a weekend workshop. Not a playlist of scattered tutorials. Specialist Gel-X education, where detail
              is the only standard.”
            </p>
            <p className="text-[11px] font-sans font-medium uppercase tracking-[0.24em] text-vynl-gray-600">
              Vynl Academy
            </p>
          </div>
        </Container>
      </section>

      {/* ── The courses ── */}
      <section id="courses" className={cn("scroll-mt-20 py-20 md:py-28", STONE)}>
        <Container>
          <div className="flex flex-col gap-5 mb-12">
            <Eyebrow>The courses</Eyebrow>
            <h2 className={cn(headingClass, "text-vynl-black")}>Start where you are.</h2>
            <p className="text-[15px] font-sans font-light text-vynl-gray-600">
              From your very first set to advanced nail art, each course builds on the last.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {COURSES.map((course) => (
              <article key={course.title} className="bg-white border border-black/5 flex flex-col">
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Image
                    src={course.image}
                    alt={`${course.title} course banner`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-6 flex flex-col gap-2.5 flex-1">
                  <h3 className="font-display text-xl text-vynl-black">{course.title}</h3>
                  <p className="text-sm font-sans font-light leading-relaxed text-vynl-gray-600 flex-1">{course.body}</p>
                  <p className="pt-2 text-[11px] font-sans font-medium uppercase tracking-[0.2em] text-vynl-champagne-muted">
                    {course.level}
                  </p>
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
            <div className="relative aspect-[4/3] lg:aspect-[4/5] overflow-hidden">
              <Image
                src="/images/academy/studio-room.jpg"
                alt="Inside the Vynl studio: an arched mirror, an olive tree and a cream sofa"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col gap-6">
              <Eyebrow>Why Vynl</Eyebrow>
              <h2 className={cn(headingClass, "text-vynl-black")}>Taught from the chair, not a classroom.</h2>
              <p className="text-[15px] font-sans font-light leading-relaxed text-vynl-gray-600">
                Vynl is a Gel-X specialist studio in Cranebrook, a few minutes from Penrith in Western Sydney. No
                acrylic, no gel polish only, no compromises.
              </p>
              <p className="text-[15px] font-sans font-light leading-relaxed text-vynl-gray-600">
                Every lesson in the academy comes from that chair: the same products, prep, application and finishing
                standards used on every client set, broken down so you can repeat them on your own clients.
              </p>
              <div className="pt-2">
                <Link href="/" className={champagne}>
                  Visit the studio
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── The work ── */}
      <section className={cn("pt-20 md:pt-28 pb-16 md:pb-20", INK)}>
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 items-end mb-12">
            <div className="flex flex-col gap-5">
              <Eyebrow dark>The work</Eyebrow>
              <h2 className={cn(headingClass, "text-white")}>Sets that speak for themselves.</h2>
            </div>
            <p className="text-[15px] font-sans font-light leading-relaxed text-vynl-gray-400 md:max-w-sm">
              Every technique in the courses is one we use on real clients, every week, in the studio.
            </p>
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
                {WORK_PHOTOS.map((photo) => (
                  <li key={photo.src} className="group relative h-72 w-56 sm:h-96 sm:w-72 shrink-0 overflow-hidden bg-white/5">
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

      {/* ── The curriculum ── */}
      <section className={cn("py-20 md:py-28", STONE)}>
        <Container>
          <div className="flex flex-col gap-5 mb-12">
            <Eyebrow>The curriculum</Eyebrow>
            <h2 className={cn(headingClass, "text-vynl-black")}>Everything a working nail artist needs.</h2>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
            {CURRICULUM.map((module, i) => (
              <li key={module.title} className="border-t border-black/10 pt-6 flex flex-col gap-3">
                <span className="text-xs font-sans tracking-[0.2em] text-vynl-gray-500">0{i + 1}</span>
                <h3 className="font-display text-lg text-vynl-black">{module.title}</h3>
                <p className="text-sm font-sans font-light leading-relaxed text-vynl-gray-600">{module.body}</p>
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
              <div key={stat.big} className="border-t border-black/10 pt-5 flex flex-col items-center text-center gap-2">
                <dt className="font-display text-3xl md:text-4xl text-vynl-black">{stat.big}</dt>
                <dd className="text-[10px] font-sans font-medium uppercase tracking-[0.18em] text-vynl-gray-500">
                  {stat.small}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* ── Who it's for ── */}
      <section className={cn("py-20 md:py-28", INK)}>
        <Container>
          <div className="flex flex-col gap-5 mb-12">
            <Eyebrow dark>Who it’s for</Eyebrow>
            <h2 className={cn(headingClass, "text-white")}>The academy is for you if…</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {AUDIENCE.map((item) => (
              <div key={item.title} className="bg-white/[0.06] border border-white/10 p-6 md:p-7 flex flex-col gap-3">
                <h3 className="font-display text-xl text-white">{item.title}</h3>
                <p className="text-sm font-sans font-light leading-relaxed text-vynl-gray-400">{item.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── The outcome ── */}
      <section className={cn("py-20 md:py-28", STONE)}>
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="flex flex-col gap-6">
              <Eyebrow>The outcome</Eyebrow>
              <h2 className={cn(headingClass, "text-vynl-black")}>
                From learning
                <br />
                to fully booked.
              </h2>
              <p className="text-[15px] font-sans font-light leading-relaxed text-vynl-gray-600">
                Vynl Academy takes you from wherever you are now to work you can charge your worth for.
              </p>
              <ul className="flex flex-col gap-1.5 text-[15px] font-sans font-light text-vynl-black">
                {OUTCOMES.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <div className="pt-2">
                <Link href="#waitlist" className={champagne}>
                  Join the waitlist
                </Link>
              </div>
            </div>
            <div className="relative aspect-[4/5] overflow-hidden">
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
      <section id="waitlist" className={cn("scroll-mt-20 py-20 md:py-28", INK)}>
        <Container>
          <div className="mx-auto max-w-xl flex flex-col items-center text-center gap-5 mb-10">
            <Eyebrow dark center>Ready?</Eyebrow>
            <h2 className={cn(headingClass, "text-white")}>
              Your nail brand starts <span className="italic text-vynl-champagne-light">here.</span>
            </h2>
            <p className="text-[15px] font-sans font-light leading-relaxed text-vynl-gray-400">
              Doors open Friday 29 January 2027. Join the waitlist for a free course, early access and founding member
              pricing, which ends Thursday 4 February.
            </p>
          </div>
          <div className="max-w-lg mx-auto">
            <WaitlistForm {...academyWaitlistConfig} colorScheme="dark" />
          </div>
        </Container>
      </section>
    </>
  );
}
