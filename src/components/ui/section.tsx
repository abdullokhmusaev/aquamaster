import { cn } from "./cn";
import { Container } from "./container";

interface SectionProps {
  id?: string;
  tone?: "white" | "surface" | "deep";
  className?: string;
  children: React.ReactNode;
}

const tones = {
  white: "bg-white",
  surface: "bg-surface",
  deep: "bg-sea-950 text-white",
} as const;

export function Section({ id, tone = "white", className, children }: SectionProps) {
  return (
    <section id={id} className={cn("py-14 sm:py-20", tones[tone], className)}>
      <Container>{children}</Container>
    </section>
  );
}

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  lead?: string;
  as?: "h1" | "h2";
  align?: "left" | "center";
  invert?: boolean;
}

export function SectionHeading({ eyebrow, title, lead, as: Tag = "h2", align = "left", invert }: SectionHeadingProps) {
  return (
    <div className={cn("mb-8 max-w-2xl sm:mb-10", align === "center" && "mx-auto text-center")}>
      {eyebrow && (
        <p className={cn("mb-2 text-sm font-bold tracking-wider uppercase", invert ? "text-sea-300" : "text-sea-700")}>
          {eyebrow}
        </p>
      )}
      <Tag className={cn("text-3xl font-extrabold tracking-tight text-balance sm:text-4xl", invert ? "text-white" : "text-ink")}>
        {title}
      </Tag>
      {lead && <p className={cn("mt-3 text-lg text-pretty", invert ? "text-sea-100" : "text-muted")}>{lead}</p>}
    </div>
  );
}
