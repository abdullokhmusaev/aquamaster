import Link from "next/link";

import { cn } from "./cn";

type Variant = "primary" | "secondary" | "light" | "ghost";
type Size = "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-coral-600 text-white hover:bg-coral-700 shadow-sm",
  secondary: "border-2 border-sea-700 text-sea-800 hover:bg-sea-50",
  light: "bg-white text-sea-900 hover:bg-sea-50 shadow-sm",
  ghost: "text-sea-800 hover:bg-sea-50",
};

const sizes: Record<Size, string> = {
  md: "min-h-11 px-4 text-[0.95rem]",
  lg: "min-h-13 px-6 text-base",
};

interface ButtonLinkProps {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  icon?: React.ReactNode;
  /** Data attribute for analytics (M5): which CTA was clicked. */
  ctaId?: string;
}

/** A link styled as a button (≥ 44 px tap target). External/tel links render a plain <a>. */
export function ButtonLink({ href, children, variant = "primary", size = "md", className, icon, ctaId }: ButtonLinkProps) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-bold transition-colors",
    variants[variant],
    sizes[size],
    className,
  );
  const content = (
    <>
      {icon}
      <span>{children}</span>
    </>
  );
  const isInternal = href.startsWith("/");
  return isInternal ? (
    <Link href={href} className={classes} data-cta={ctaId}>
      {content}
    </Link>
  ) : (
    <a href={href} className={classes} data-cta={ctaId}>
      {content}
    </a>
  );
}
