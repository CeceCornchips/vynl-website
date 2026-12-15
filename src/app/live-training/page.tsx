import { notFound } from "next/navigation";
import { HeroSection } from "@/components/sections/HeroSection";
import { CTASection } from "@/components/sections/CTASection";
import { LiveTrainingSignup } from "@/components/academy/LiveTrainingSignup";
import { Container } from "@/components/layout/Container";
import { Heading, LabelText, BodyText, Rule } from "@/components/ui/Typography";
import { JsonLd } from "@/components/seo/JsonLd";
import { BUSINESS, SITE_URL, breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { LIVE_TRAINING, LIVE_TRAINING_LESSONS, LIVE_TRAINING_URL } from "@/data/live-training";

const PATH = LIVE_TRAINING.path;
const TITLE = "Free Live Training for Nail Techs | Your First $10K Month in 2027";
const DESCRIPTION =
  `A free 60-minute live training for nail techs on ${LIVE_TRAINING.dayLabel} at ${LIVE_TRAINING.timeLabel}: pricing for profit, Gel-X that lasts 4 to 8 weeks, and getting booked out. From Vynl Academy.`;

// While the training is a draft, the not-found page carries no title, date or description of it.
export const metadata = LIVE_TRAINING.published
  ? pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION })
  : { robots: { index: false, follow: false } };

const DETAILS = [
  { label: "When", value: `${LIVE_TRAINING.dayLabel}, ${LIVE_TRAINING.timeLabel}` },
  { label: "Where", value: "Online. Join from your phone or laptop" },
  { label: "How long", value: LIVE_TRAINING.length },
  { label: "Cost", value: "Free" },
];

const ON_THE_NIGHT = [
  {
    title: "Check your email",
    body: "Your join link arrives the moment you register. We’ll send it again the day before, an hour before and ten minutes before.",
  },
  {
    title: "Tap the link at 7 pm",
    body: "It opens the live room on your phone or laptop. You can keep your camera off.",
  },
  {
    title: "Stay to the end",
    body: "I’ll finish by showing you what’s coming on 29 January, when Vynl Academy opens.",
  },
];

export default function LiveTrainingPage() {
  if (!LIVE_TRAINING.published) notFound();
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Academy", path: "/academy" },
            { name: "Live Training", path: PATH },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Event",
            name: `Free live training: ${LIVE_TRAINING.title}`,
            description: DESCRIPTION,
            startDate: LIVE_TRAINING.startsAt,
            endDate: LIVE_TRAINING.endsAt,
            eventStatus: "https://schema.org/EventScheduled",
            eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
            location: { "@type": "VirtualLocation", url: LIVE_TRAINING_URL },
            isAccessibleForFree: true,
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "AUD",
              availability: "https://schema.org/InStock",
              url: LIVE_TRAINING_URL,
            },
            organizer: { "@type": "Organization", name: BUSINESS.academyName, url: `${SITE_URL}/academy` },
          },
        ]}
      />

      <HeroSection
        data={{
          eyebrow: "Free live training for nail techs",
          title: "Your first $10K",
          titleItalic: "month in 2027.",
          subtitle: `A free, hour-long live class on ${LIVE_TRAINING.dayLabel} at ${LIVE_TRAINING.timeLabel}. Pricing, Gel-X that lasts, and getting booked out, from my studio to yours.`,
          primaryCTA: { label: "Save my free seat", href: "#register" },
          secondaryCTA: { label: "What you’ll learn", href: "#learn" },
          colorScheme: "dark",
        }}
        variant="compact"
      />

      {/* ── What you'll learn + sign-up ── */}
      <section id="learn" className="py-16 md:py-24 bg-vynl-smoke scroll-mt-20">
        <Container size="xl">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-10 lg:gap-14 items-start">
            <div className="order-2 lg:order-1 flex flex-col gap-10">
              <div className="flex flex-col gap-4 max-w-2xl">
                <div className="flex items-center gap-4">
                  <Rule />
                  <LabelText>Free live training</LabelText>
                </div>
                <Heading as="h2" size="xl">
                  Three things, <span className="italic text-vynl-rose-deep">one hour.</span>
                </Heading>
                <BodyText className="text-vynl-gray-600">
                  This is what I wish someone had shown me when I started: how to price so the numbers work, how to
                  make sets last, and how to stay booked without living on your phone.
                </BodyText>
              </div>
              <ol className="flex flex-col gap-5">
                {LIVE_TRAINING_LESSONS.map((lesson, i) => (
                  <li key={lesson.title} className="bg-vynl-white rounded-3xl p-6 md:p-7 flex gap-5">
                    <span className="font-display text-3xl text-vynl-rose-deep shrink-0">0{i + 1}</span>
                    <div className="flex flex-col gap-1.5">
                      <p className="font-display text-2xl">{lesson.title}</p>
                      <BodyText size="sm" className="text-vynl-gray-600">{lesson.body}</BodyText>
                    </div>
                  </li>
                ))}
              </ol>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {DETAILS.map((d) => (
                  <div key={d.label} className="border-t border-vynl-black/10 pt-4">
                    <dt className="text-2xs font-medium tracking-widest uppercase text-vynl-gray-500">{d.label}</dt>
                    <dd className="mt-1 text-vynl-black">{d.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <LiveTrainingSignup className="order-1 lg:order-2" />
          </div>
        </Container>
      </section>

      {/* ── On the night ── */}
      <section id="join" className="py-20 md:py-28 bg-vynl-white scroll-mt-20">
        <Container size="xl">
          <div className="flex flex-col items-center text-center gap-5 mb-14">
            <div className="flex items-center gap-4 justify-center">
              <Rule />
              <LabelText>On the night</LabelText>
              <Rule />
            </div>
            <Heading as="h2" size="xl" className="max-w-2xl">
              How to <span className="italic text-vynl-rose-deep">join.</span>
            </Heading>
            <BodyText className="max-w-xl text-vynl-gray-600">
              Can’t find your link? Reply to any of our emails and we’ll send it straight to you.
            </BodyText>
          </div>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
            {ON_THE_NIGHT.map((step, i) => (
              <li key={step.title} className="bg-vynl-smoke rounded-3xl p-6 md:p-7 flex flex-col gap-3">
                <span className="font-display text-3xl text-vynl-rose-deep">0{i + 1}</span>
                <p className="font-display text-2xl">{step.title}</p>
                <BodyText size="sm" className="text-vynl-black">{step.body}</BodyText>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <CTASection
        label="Vynl Academy"
        title="Doors open"
        titleItalic="29 January."
        subtitle="The training is the start. Inside Vynl Academy I show you, step by step, how I run my Gel-X studio, plus feedback on your own sets."
        primaryCTA={{ label: "Explore the Academy", href: "/academy" }}
        secondaryCTA={{ label: "Free Gel-X mini-course", href: "/gel-x-retention" }}
        variant="black"
      />
    </>
  );
}
