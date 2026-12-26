import Image from "next/image";
import { cn } from "@/lib/utils";
import type {
  FeatureCardData,
  ServiceCardData,
  ProductCardData,
  TestimonialCardData,
} from "@/types";
import { PrimaryButton, GhostButton, SecondaryButton } from "../ui/Buttons";
import { LabelText, Heading, BodyText } from "../ui/Typography";
import { MediaPlaceholder } from "../ui/Media";

// ── FeatureCard ───────────────────────────────────────────────────────────

interface FeatureCardProps {
  card: FeatureCardData;
  variant?: "default" | "minimal" | "bordered" | "dark";
  className?: string;
}

export function FeatureCard({ card, variant = "default", className }: FeatureCardProps) {
  const isDark = variant === "dark";
  return (
    <div
      className={cn(
        "group flex flex-col gap-5 p-6 md:p-7",
        variant === "default" && "bg-vynl-smoke hover:bg-vynl-gray-100 transition-colors duration-300",
        variant === "minimal" && "bg-transparent",
        variant === "bordered" && "rounded-3xl bg-white/80 border border-vynl-petal hover:border-vynl-rose hover:shadow-[0_18px_40px_-20px_rgba(185,103,127,0.45)] transition-all duration-300",
        variant === "dark" && "bg-vynl-gray-800 hover:bg-vynl-gray-700 transition-colors duration-300",
        className
      )}
    >
      {card.media && (
        <div className="relative -mx-2 -mt-2 aspect-[4/3] overflow-hidden rounded-2xl bg-vynl-petal">
          <Image
            src={card.media.src}
            alt={card.media.alt}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </div>
      )}

      {card.icon && (
        <span className={cn(
          "font-display text-sm tracking-widest",
            isDark ? "text-vynl-rose" : "text-vynl-rose-deep"
        )}>
          {card.icon}
        </span>
      )}

      <div className="flex flex-col gap-3">
        {card.tag && (
          <LabelText className={isDark ? "text-vynl-rose" : undefined}>
            {card.tag}
          </LabelText>
        )}
        <Heading
          as="h3"
          size="xs"
          className={isDark ? "text-vynl-white" : "text-vynl-black"}
        >
          {card.title}
        </Heading>
        {card.description && (
          <BodyText
            size="sm"
            className={isDark ? "text-vynl-gray-300" : undefined}
          >
            {card.description}
          </BodyText>
        )}
      </div>

      {card.cta && (
        <div className="mt-auto pt-2">
          <GhostButton
            href={card.cta.href}
            size="sm"
            className={cn(
              "text-xs",
              isDark ? "text-vynl-rose border-vynl-rose/30 hover:border-vynl-rose/60" : "text-vynl-black"
            )}
          >
            {card.cta.label} →
          </GhostButton>
        </div>
      )}
    </div>
  );
}

// ── ServiceCard ───────────────────────────────────────────────────────────

interface ServiceCardProps {
  card: ServiceCardData;
  className?: string;
}

export function ServiceCard({ card, className }: ServiceCardProps) {
  return (
    <div
      className={cn(
        "group flex flex-col border border-vynl-gray-100 hover:border-vynl-rose/40 transition-colors duration-300",
        className
      )}
    >
      {/* Level tag strip */}
      {card.level && (
        <div className="px-7 py-3 border-b border-vynl-gray-100 group-hover:border-vynl-rose/20 transition-colors">
          <LabelText className="text-vynl-rose-deep">{card.level}</LabelText>
        </div>
      )}

      <div className="flex flex-col gap-5 p-7 flex-1">
        <div className="flex items-start justify-between gap-4">
          <Heading as="h3" size="sm" className="flex-1">
            {card.title}
          </Heading>
          {card.price && (
            <span className="shrink-0 font-display text-sm text-vynl-rose-deep">
              {card.price}
            </span>
          )}
        </div>

        {card.description && (
          <BodyText size="sm" muted>{card.description}</BodyText>
        )}

        {card.includes && card.includes.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {card.includes.map((item, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-vynl-rose-deep" />
                <span className="text-xs font-sans text-vynl-gray-500">{item}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-5 border-t border-vynl-gray-100 flex items-center justify-between">
          {card.duration && (
            <span className="text-2xs font-sans text-vynl-gray-500 tracking-widest uppercase">
              {card.duration}
            </span>
          )}
          <SecondaryButton
            href="https://vynl.square.site/s/appointments"
            external
            size="sm"
          >
            Book
          </SecondaryButton>
        </div>
      </div>
    </div>
  );
}

// ── ProductCard ───────────────────────────────────────────────────────────

interface ProductCardProps {
  card: ProductCardData;
  className?: string;
}

export function ProductCard({ card, className }: ProductCardProps) {
  return (
    <div className={cn("group flex flex-col", className)}>
      {/* Image area */}
      <div className="relative overflow-hidden">
        {card.media ? (
          <div className="relative aspect-square overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element -- dynamic product URLs; avoid Image domain config */}
            <img
              src={card.media.src}
              alt={card.media.alt}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        ) : (
          <MediaPlaceholder
            aspect="square"
            label={card.category}
            sublabel="Product Photography"
            mood="petal"
          />
        )}
        {card.badge && (
          <span className="absolute top-4 left-4 bg-vynl-black text-vynl-white text-xs font-sans font-semibold tracking-label uppercase px-3 py-1.5">
            {card.badge}
          </span>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col gap-2 pt-5 pb-3">
        {card.category && (
          <LabelText className="text-vynl-rose-deep text-2xs">{card.category}</LabelText>
        )}
        <Heading as="h3" size="xs">{card.title}</Heading>
        {card.description && (
          <BodyText size="sm" muted className="text-vynl-gray-500 line-clamp-2">
            {card.description}
          </BodyText>
        )}
        <div className="flex items-center justify-between pt-2">
          {card.price ? (
            <span className="font-display text-sm text-vynl-black">{card.price}</span>
          ) : (
            <span className="text-2xs font-sans text-vynl-gray-500 tracking-widest uppercase">Price TBA</span>
          )}
        </div>
      </div>
    </div>
  );
}

// ── TestimonialCard ───────────────────────────────────────────────────────

interface TestimonialCardProps {
  card: TestimonialCardData;
  className?: string;
  colorScheme?: "light" | "dark";
}

export function TestimonialCard({
  card, className, colorScheme = "dark",
}: TestimonialCardProps) {
  const isDark = colorScheme === "dark";
  return (
    <div
      className={cn(
        "flex h-full flex-col gap-6 rounded-3xl p-6 md:p-8",
        isDark ? "bg-vynl-gray-900" : "bg-white border border-vynl-petal",
        className
      )}
    >
      {card.rating && (
        <div className="flex gap-1.5">
          {Array.from({ length: card.rating }).map((_, i) => (
            <span key={i} className={cn("text-xs", isDark ? "text-vynl-rose" : "text-vynl-rose-deep")}>★</span>
          ))}
        </div>
      )}

      <blockquote
        className={cn(
          "font-display text-lg md:text-xl leading-relaxed",
          isDark ? "text-vynl-gray-200" : "text-vynl-gray-700"
        )}
      >
        &ldquo;{card.quote}&rdquo;
      </blockquote>

      <div className="mt-auto flex items-center gap-4">
        <div className="w-10 h-10 flex items-center justify-center rounded-full bg-vynl-rose/20">
          <span className={cn("text-xs font-display", isDark ? "text-vynl-rose" : "text-vynl-rose-deep")}>{card.author[0]}</span>
        </div>
        <div>
          <p className={cn("text-sm font-sans font-medium", isDark ? "text-vynl-white" : "text-vynl-black")}>
            {card.author}
          </p>
          {card.role && (
            <p className={cn("text-xs font-sans", isDark ? "text-vynl-gray-300" : "text-vynl-gray-500")}>
              {card.role}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
