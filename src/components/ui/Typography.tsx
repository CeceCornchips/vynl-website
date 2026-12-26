import { cn } from "@/lib/utils";

type HeadingLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

type HeadingSize = "xs" | "sm" | "md" | "lg" | "section";

interface HeadingProps {
  children: React.ReactNode;
  as?: HeadingLevel;
  size?: HeadingSize;
  className?: string;
}

// One scale for the whole site: every section title is "section", every card
// title is "xs", and they all share the same weight.
const sizeMap: Record<HeadingSize, string> = {
  xs: "text-xl leading-snug",
  sm: "text-2xl leading-snug",
  md: "text-2xl md:text-3xl leading-snug",
  lg: "text-3xl md:text-4xl leading-tight",
  section: "text-4xl md:text-[3.25rem] md:leading-[1.12] leading-tight",
};

export function Heading({
  children,
  as: Tag = "h2",
  size = "lg",
  className,
}: HeadingProps) {
  return (
    <Tag
      className={cn(
        "font-display font-medium tracking-tight text-balance",
        sizeMap[size],
        className
      )}
    >
      {children}
    </Tag>
  );
}

interface SubheadingProps {
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg";
  muted?: boolean;
}

const subSizeMap = {
  sm: "text-sm",
  md: "text-base md:text-lg",
  lg: "text-lg md:text-xl",
};

export function Subheading({
  children,
  className,
  size = "md",
  muted = true,
}: SubheadingProps) {
  return (
    <p
      className={cn(
        subSizeMap[size],
        "font-sans leading-relaxed text-pretty",
        muted ? "text-vynl-gray-600" : "text-current",
        className
      )}
    >
      {children}
    </p>
  );
}

interface BodyTextProps {
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "base" | "lg";
  as?: "p" | "span" | "div";
  muted?: boolean;
}

export function BodyText({
  children,
  className,
  size = "base",
  as: Tag = "p",
  muted = false,
}: BodyTextProps) {
  return (
    <Tag
      className={cn(
        size === "sm" && "text-sm",
        size === "base" && "text-base",
        size === "lg" && "text-lg",
        "font-sans leading-relaxed",
        muted ? "text-vynl-gray-500" : "text-vynl-gray-600",
        className
      )}
    >
      {children}
    </Tag>
  );
}

interface LabelTextProps {
  children: React.ReactNode;
  className?: string;
  as?: "span" | "p" | "div";
  light?: boolean;
}

export function LabelText({
  children,
  className,
  as: Tag = "span",
  light = false,
}: LabelTextProps) {
  return (
    <Tag
      className={cn(
        "text-xs font-sans font-semibold tracking-label uppercase",
        light ? "text-vynl-petal" : "text-vynl-rose-deep",
        className
      )}
    >
      {children}
    </Tag>
  );
}
