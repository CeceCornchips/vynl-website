import { HeroSection } from "@/components/sections/HeroSection";
import { Container } from "@/components/layout/Container";
import { Heading, LabelText, BodyText } from "@/components/ui/Typography";
import { PrimaryButton } from "@/components/ui/Buttons";
import { SUPPORT_EMAIL } from "@/lib/email-config";
import { pageMetadata } from "@/lib/seo";
import { PolaroidCollage } from "@/components/ui/PolaroidCollage";
import { sitePhotos } from "@/data";

const PATH = "/contact";
const TITLE = "Book a Gel-X Appointment in Cranebrook, Penrith";
const DESCRIPTION =
  "Book your Gel-X nail appointment at Vynl in Cranebrook, NSW, close to Penrith and Jordan Springs. Online booking only — pick your service and time, pay your deposit via Square.";

export const metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION });

const SQUARE_URL = "https://vynl.square.site/s/appointments";

export default function ContactPage() {
  return (
    <>
      {/* ── Page hero ── */}
      <HeroSection
        data={{
          eyebrow: "Book · Contact",
          title: "Book an",
          titleAccent: "appointment.",
          subtitle: 
            "Select your service and preferred time below — all powered by Square so your booking is confirmed instantly.",
          colorScheme: "dark",
        }}
        variant="compact"
      />

      {/* ── Content ── */}
      <section className="py-20 md:py-28 bg-vynl-white">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-16 lg:gap-24">
            <div className="flex flex-col gap-12">
              {/* Booking card */}
              <div className="rounded-3xl border border-vynl-petal bg-vynl-smoke/60 p-8 md:p-12 flex flex-col gap-10">
                <div className="flex flex-col gap-4">
                  <Heading as="h2" size="md">Ready to book?</Heading>
                  <BodyText className="text-vynl-gray-600">
                    Choose your service and time directly through our Square booking
                    page — your appointment is confirmed instantly with a deposit.
                  </BodyText>
                </div>

                <div className="flex flex-col gap-4">
                  <PrimaryButton
                    href={SQUARE_URL}
                    external
                    fullWidth
                  >
                    Open Booking Page
                  </PrimaryButton>
                  <p className="text-xs font-sans text-vynl-gray-500 text-center">
                    You&apos;ll be taken to Square to complete your booking securely.
                  </p>
                </div>
              </div>

              {/* Recent sets */}
              <div className="flex flex-col gap-6">
                <p className="font-display text-2xl text-vynl-rose-deep">
                  <span aria-hidden className="text-vynl-rose mr-2">✿</span>
                  Recent sets
                </p>
                <PolaroidCollage photos={sitePhotos.contact} layout="row" sizes="(max-width: 1024px) 30vw, 220px" />
              </div>
            </div>

            {/* Sidebar info */}
            <div className="flex flex-col gap-10 lg:pt-2">
              {/* Booking info */}
              <div className="flex flex-col gap-5">
                <LabelText>Before You Book</LabelText>
                <ul className="flex flex-col gap-4">
                  {[
                    "All appointments are online bookings only — no walk-ins.",
                    "A deposit is required at the time of booking via Square.",
                    "Please arrive with bare nails or have removal booked.",
                    "After booking, DM your inspo photos to @au.vynl on Instagram.",
                    "We'll always advise on what works best for your nails before we start.",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span aria-hidden className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-vynl-rose-deep" />
                      <BodyText size="sm" className="text-vynl-gray-600">{item}</BodyText>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Social */}
              <div className="flex flex-col gap-5 pt-6 border-t border-vynl-gray-100">
                <LabelText>Find Us</LabelText>
                <div className="flex flex-col gap-3">
                  <a
                    href="https://instagram.com/au.vynl"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-sm font-sans text-vynl-gray-700 hover:text-vynl-black transition-colors"
                  >
                    <span className="text-vynl-rose-deep text-xs">→</span>
                    @au.vynl
                  </a>
                  <a
                    href="https://instagram.com/vynlacademy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-sm font-sans text-vynl-gray-700 hover:text-vynl-black transition-colors"
                  >
                    <span className="text-vynl-rose-deep text-xs">→</span>
                    @vynlacademy
                  </a>
                  <a
                    href="https://tiktok.com/@vynlacademy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-sm font-sans text-vynl-gray-700 hover:text-vynl-black transition-colors"
                  >
                    <span className="text-vynl-rose-deep text-xs">→</span>
                    TikTok · @vynlacademy
                  </a>
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="flex items-center gap-3 text-sm font-sans text-vynl-gray-700 hover:text-vynl-black transition-colors"
                  >
                    <span className="text-vynl-rose-deep text-xs">→</span>
                    {SUPPORT_EMAIL}
                  </a>
                </div>
              </div>

              {/* Location */}
              <div className="flex flex-col gap-3 pt-6 border-t border-vynl-gray-100">
                <LabelText>Location</LabelText>
                <p className="text-sm font-sans text-vynl-gray-600 leading-relaxed">
                  Cranebrook, NSW
                </p>
                <p className="text-2xs font-sans text-vynl-gray-500 tracking-widest uppercase">
                  By appointment only
                </p>
              </div>

              {/* Post-booking instructions */}
              <div className="rounded-3xl bg-vynl-smoke p-6 flex flex-col gap-3">
                <Heading as="h3" size="xs">After you book</Heading>
                <BodyText size="sm" muted>
                  Once your booking is confirmed, send your inspo photos via
                  Instagram DM to{" "}
                  <a
                    href="https://instagram.com/au.vynl"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-vynl-rose-deep hover:underline"
                  >
                    @au.vynl
                  </a>
                  . The more reference the better — we&apos;ll confirm what&apos;s
                  achievable before your appointment.
                </BodyText>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
