import { AnimatedSection } from "@/components/ui/AnimatedSection";
import { Container } from "@/components/layout/Container";
import { SupplyNotifyForm } from "@/components/forms/SupplyNotifyForm";
import { pageMetadata } from "@/lib/seo";

const PATH = "/supply";
const TITLE = "Nail Supplies for Professionals — Coming Soon";
const DESCRIPTION =
  "Nail supplies and tools curated by a working nail artist: Gel-X kits, tips, brushes and gels. Coming soon to Vynl Supply — join the list for early access.";

export const metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION });

export default function SupplyPage() {
  return (
    <div className="relative min-h-screen bg-vynl-black overflow-hidden flex flex-col">

      {/* ── Ambient background blobs ──────────────────────────────────────── */}
      <div className="pointer-events-none select-none" aria-hidden="true">
        {/* Top-left warm glow */}
        <div
          className="supply-blob-1 absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full opacity-[0.12]"
          style={{
            background: "radial-gradient(circle, rgba(248,220,227,1) 0%, transparent 70%)",
            filter: "blur(72px)",
          }}
        />
        {/* Bottom-right blush glow */}
        <div
          className="supply-blob-2 absolute -bottom-60 -right-40 w-[700px] h-[700px] rounded-full opacity-[0.08]"
          style={{
            background: "radial-gradient(circle, rgba(232,162,180,1) 0%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />
        {/* Centre accent — very subtle */}
        <div
          className="supply-blob-3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full opacity-[0.04]"
          style={{
            background: "radial-gradient(circle, rgba(255,235,241,1) 0%, transparent 65%)",
            filter: "blur(60px)",
          }}
        />
        {/* Fine grid texture */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
      </div>

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <Container className="relative z-10 flex-1 flex flex-col items-center justify-center text-center gap-0 py-40">

        {/* Badge */}
        <AnimatedSection delay={0.05}>
          <div className="inline-flex items-center gap-2.5 border border-vynl-rose/25 bg-vynl-rose/5 px-5 py-2 mb-10">
            <span className="w-1.5 h-1.5 rounded-full bg-vynl-rose animate-pulse" />
            <span className="text-xs font-sans font-semibold text-vynl-petal tracking-label uppercase">
              Coming Soon
            </span>
          </div>
        </AnimatedSection>

        {/* Main headline */}
        <AnimatedSection delay={0.1}>
          <h1 className="font-display font-medium text-vynl-white tracking-tight leading-[1.05] text-balance text-[2.5rem] sm:text-6xl md:text-7xl lg:text-8xl">
            <span className="block">
              Supply
            </span>
            <span className="block text-vynl-petal">
              Drop.
            </span>
          </h1>
        </AnimatedSection>

        {/* Subtext */}
        <AnimatedSection delay={0.22}>
          <p className="text-base md:text-lg font-sans text-vynl-gray-100 max-w-sm leading-relaxed mt-7 mb-10">
            Carefully curated nail supplies and tools,
            built by a working nail artist.{" "}
            Coming soon to Vynl.
          </p>
        </AnimatedSection>

        {/* Email capture */}
        <AnimatedSection delay={0.3} className="w-full max-w-md">
          <div id="waitlist" className="flex scroll-mt-28 flex-col gap-3">
            <SupplyNotifyForm />
            <p className="text-xs font-sans text-vynl-gray-300">
              No spam. Just an alert when the drop happens.
            </p>
          </div>
        </AnimatedSection>

      </Container>

      {/* ── Bottom tag ───────────────────────────────────────────────────── */}
      <AnimatedSection delay={0.4}>
        <footer className="relative z-10 py-8 border-t border-white/5">
          <p className="text-center text-xs font-sans text-vynl-gray-300">
            Vynl Supply · Tools built for artists who give a damn
          </p>
        </footer>
      </AnimatedSection>

    </div>
  );
}
