"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { GalleryGridItem, SectionMeta } from "@/types";
import { Container } from "../layout/Container";
import { Heading, LabelText } from "../ui/Typography";
import { GalleryGrid } from "../ui/Media";
import { EASE, VIEWPORT, staggerContainer, fadeUpVariants } from "@/lib/animations";

interface GallerySectionProps {
  meta: SectionMeta;
  items: GalleryGridItem[];
  columns?: 2 | 3 | 4;
  layout?: "grid" | "masonry";
  /** Anchor id — used for deep-link navigation (e.g. /nails#gallery) */
  id?: string;
  /** Optional CTA rendered top-right of the header */
  cta?: { label: string; href: string };
  /**
   * Render only this many images up front, with a "Load more" button for the
   * rest. Keep it a multiple of `columns` so the masonry stays balanced.
   * Omit to render everything.
   */
  pageSize?: number;
  className?: string;
}

export function GallerySection({
  meta,
  items,
  columns = 4,
  layout = "masonry",
  id,
  cta,
  pageSize,
  className,
}: GallerySectionProps) {
  const isDark = meta.colorScheme === "dark";
  const [visibleCount, setVisibleCount] = useState(pageSize ?? items.length);
  const visibleItems = items.slice(0, visibleCount);
  const hasMore = visibleCount < items.length;

  return (
    <section
      id={id}
      className={cn(
        isDark ? "bg-vynl-black" : "bg-vynl-white",
        className
      )}
    >
      {/* ── Header — staggered reveal ── */}
      <Container>
        <motion.div
          className="pt-20 md:pt-28 pb-10 md:pb-14 flex flex-col md:flex-row md:items-end md:justify-between gap-6 md:gap-16"
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="show"
          viewport={VIEWPORT}
        >
          {/* Left: label + title */}
          <motion.div className="flex flex-col gap-4 min-w-0" variants={fadeUpVariants}>
            {meta.label && (
              <div className="flex items-center gap-3">
                <LabelText light={isDark}>{meta.label}</LabelText>
              </div>
            )}
            <Heading
              as="h2"
              size="section"
              className={cn("max-w-xl", isDark && "text-vynl-white")}
            >
              {meta.title}
            </Heading>
          </motion.div>

          {/* Right: subtitle + CTA */}
          <motion.div
            className="flex flex-col items-start md:items-end gap-4 shrink-0"
            variants={fadeUpVariants}
            transition={{ duration: 0.8, ease: EASE, delay: 0.08 }}
          >
            {meta.subtitle && (
              <p
                className={cn(
                  "text-base md:text-lg font-sans leading-relaxed md:text-right max-w-sm",
                  isDark ? "text-vynl-gray-300" : "text-vynl-gray-600"
                )}
              >
                {meta.subtitle}
              </p>
            )}
            {cta && (
              <a
                href={cta.href}
                className={cn(
                  "group inline-flex items-center gap-3 text-xs font-sans font-semibold tracking-label uppercase transition-opacity duration-300 hover:opacity-70",
                  isDark ? "text-vynl-rose" : "text-vynl-black"
                )}
              >
                {cta.label}
                <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </a>
            )}
            {/* Image count */}
            <span
              className={cn(
                "text-2xs font-sans tracking-widest tabular-nums",
                isDark ? "text-vynl-gray-300" : "text-vynl-gray-600"
              )}
            >
              {String(items.length).padStart(2, "0")} images
            </span>
          </motion.div>
        </motion.div>

      </Container>

      {/* ── Full-bleed grid ── */}
      <GalleryGrid items={visibleItems} columns={columns} layout={layout} />

      {hasMore && (
        <Container>
          <div className="pt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((n) => n + (pageSize ?? items.length))}
              className={cn(
                "group inline-flex items-center gap-3 px-8 py-4 border text-xs font-sans font-semibold tracking-label uppercase transition-colors duration-300",
                isDark
                  ? "border-vynl-gray-700 text-vynl-white hover:border-vynl-rose hover:text-vynl-rose"
                  : "border-vynl-gray-200 text-vynl-black hover:border-vynl-black"
              )}
            >
              Load more work
              <span className="tabular-nums opacity-60">
                {visibleCount}/{items.length}
              </span>
            </button>
          </div>
        </Container>
      )}

      {/* Bottom CTA bar (when cta is present) */}
      {cta && (
        <Container>
          <div
            className={cn(
              "mt-1 py-8 border-t flex items-center justify-between",
              isDark ? "border-vynl-gray-800" : "border-vynl-gray-100"
            )}
          >
            <span
              className={cn(
                "text-xs font-sans",
                isDark ? "text-vynl-gray-300" : "text-vynl-gray-600"
              )}
            >
              Vynl Studio · Gel-X Specialist
            </span>
            <a
              href={cta.href}
              className={cn(
                "group inline-flex items-center gap-3 text-xs font-sans font-semibold tracking-label uppercase transition-opacity duration-300 hover:opacity-70",
                isDark ? "text-vynl-white" : "text-vynl-black"
              )}
            >
              {cta.label}
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </a>
          </div>
        </Container>
      )}

      {/* Bottom spacing when no CTA */}
      {!cta && <div className="pb-24 md:pb-32" />}
    </section>
  );
}
