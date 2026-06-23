import { cn } from "@/lib/cn";

/** Editorial content width for the marketing site (the app is a 480px frame). */
export function Container({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-6xl px-5 sm:px-6 lg:px-8", className)}>
      {children}
    </div>
  );
}

type SectionTone = "plain" | "sunken";

/**
 * A semantic <section> with consistent vertical rhythm and an optional sunken
 * band to separate it from neighbours. Children are wrapped in a Container by
 * default.
 */
export function Section({
  id,
  children,
  className,
  innerClassName,
  tone = "plain",
  withContainer = true,
  ariaLabel,
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  tone?: SectionTone;
  withContainer?: boolean;
  ariaLabel?: string;
}) {
  return (
    <section
      id={id}
      aria-label={ariaLabel}
      className={cn(
        "scroll-mt-20 py-16 sm:py-20 lg:py-24",
        tone === "sunken" && "bg-surface-sunken",
        className,
      )}
    >
      {withContainer ? (
        <Container className={innerClassName}>{children}</Container>
      ) : (
        children
      )}
    </section>
  );
}

/** Small gold eyebrow label with a leading hairline (RTL: hairline at the start). */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-caption font-semibold text-gold-600",
        className,
      )}
    >
      <span aria-hidden className="h-px w-6 bg-gold-500/60" />
      {children}
    </span>
  );
}

/**
 * Section heading block: eyebrow + title (+ optional lead). `as` controls the
 * heading level so pages keep a correct h1→h2 hierarchy.
 */
export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "start",
  as: Heading = "h2",
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: "start" | "center";
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
      <Heading
        className={cn(
          "text-balance font-extrabold text-ink",
          Heading === "h1"
            ? "text-[1.9rem] leading-[1.25] sm:text-[2.5rem]"
            : "text-display leading-[1.3] sm:text-[2rem]",
        )}
      >
        {title}
      </Heading>
      {lead && (
        <p
          className={cn(
            "mt-4 text-balance text-ink-muted",
            "text-[1.0625rem] leading-8",
            align === "center" && "mx-auto",
          )}
        >
          {lead}
        </p>
      )}
    </div>
  );
}
