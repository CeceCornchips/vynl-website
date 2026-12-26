"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { HeroSectionData } from "@/types";
import { Container } from "../layout/Container";
import { LabelText } from "../ui/Typography";
import { PrimaryButton, GhostButton } from "../ui/Buttons";
import { HeroMedia } from "../ui/Media";
import { PolaroidCollage } from "../ui/PolaroidCollage";
import { EASE } from "@/lib/animations";

interface HeroSectionProps {
  data: HeroSectionData;
  className?: string;
  /** Full-page hero vs compact sub-page hero */
  variant?: "full" | "compact";
}

/** Each text child fades up in sequence */
const textChild = {
  hidden: { opacity: 0, y: 28 },
  show: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.85, ease: EASE, delay },
  }),
};

/** Stagger container for the hero text block */
const textContainer = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12, delayChildren: 0.25 },
  },
};

export function HeroSection({ data, className, variant = "full" }: HeroSectionProps) {
  const { eyebrow, title, titleAccent, subtitle, primaryCTA, secondaryCTA, media, collage } = data;
  const isFull = variant === "full";

  return (
    <section
      className={cn(
        "relative flex items-end overflow-hidden bg-vynl-black",
        isFull ? "min-h-screen" : "min-h-[55vh]",
        className
      )}
    >
      {/* ── Background: zoom-in on load, no parallax to prevent black gaps ── */}
      <motion.div
        className="absolute inset-0 origin-center"
        initial={{ scale: 1.12 }}
        animate={{ scale: 1.06 }}
        transition={{ duration: 2.4, ease: EASE }}
      >
        <HeroMedia media={media} />
      </motion.div>

      {/* Two-layer overlay for text legibility, with a blush glow top-right */}
      <div className="absolute inset-0 bg-gradient-to-t from-vynl-black via-vynl-black/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-vynl-black/70 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_85%_20%,rgba(232,162,180,0.22),transparent)] pointer-events-none" />

      {/* Floating photo collage — wide screens only, where it can sit clear of the headline */}
      {collage?.length ? (
        <motion.div
          className="hidden xl:block absolute z-10 right-[5%] top-[16%] w-[30vw] max-w-[440px]"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.6 }}
        >
          <PolaroidCollage photos={collage} sizes="240px" priority />
        </motion.div>
      ) : null}

      <Container className="relative z-10 pb-20 md:pb-28 pt-40">
        {/* Staggered text reveal */}
        <motion.div
          className={cn("max-w-3xl flex flex-col gap-7", collage?.length && "xl:max-w-[44rem]")}
          variants={textContainer}
          initial="hidden"
          animate="show"
        >
          {eyebrow && (
            <motion.div className="flex items-center gap-4" variants={textChild} custom={0}>
              <LabelText light>{eyebrow}</LabelText>
            </motion.div>
          )}

          <motion.h1
            variants={textChild}
            custom={0}
            className={cn(
              "font-display font-medium text-vynl-white text-balance tracking-tight",
              isFull
                ? "text-[2.5rem] sm:text-6xl md:text-7xl lg:text-8xl"
                : "text-[2.5rem] md:text-5xl lg:text-6xl",
              "leading-[1.05] sm:leading-[1.05] md:leading-[1.05] lg:leading-[1.05]"
            )}
          >
            {title}{" "}
            {titleAccent && (
              <span className="text-vynl-petal">{titleAccent}</span>
            )}
          </motion.h1>

          {subtitle && (
            <motion.p
              variants={textChild}
              custom={0}
              className="text-base md:text-lg font-sans text-vynl-gray-100 max-w-xl leading-relaxed"
            >
              {subtitle}
            </motion.p>
          )}

          {(primaryCTA || secondaryCTA) && (
            <motion.div
              variants={textChild}
              custom={0}
              className="flex flex-col sm:flex-row gap-4 pt-2"
            >
              {primaryCTA && (
                <PrimaryButton
                  href={primaryCTA.href}
                  external={primaryCTA.external}
                  size="lg"
                  className="bg-vynl-petal text-vynl-black hover:bg-vynl-rose border-none btn-shimmer"
                >
                  {primaryCTA.label}
                </PrimaryButton>
              )}
              {secondaryCTA && (
                <GhostButton
                  href={secondaryCTA.href}
                  external={secondaryCTA.external}
                  size="lg"
                  className="text-vynl-white border-white/30 hover:border-white/60"
                >
                  {secondaryCTA.label}
                </GhostButton>
              )}
            </motion.div>
          )}
        </motion.div>
      </Container>

    </section>
  );
}
