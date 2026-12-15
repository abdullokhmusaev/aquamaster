import { cn } from "../ui/cn";
import type { LanguageOption } from "./types";

/** Plain links to the same page in the other locale (no client JS). */
export function LanguageSwitch({ options, label, className }: { options: LanguageOption[]; label: string; className?: string }) {
  return (
    <nav aria-label={label} className={cn("flex items-center rounded-full bg-sea-50 p-1", className)}>
      {options.map((o) => (
        <a
          key={o.locale}
          href={o.href}
          hrefLang={o.locale}
          lang={o.locale}
          aria-current={o.current ? "true" : undefined}
          title={o.label}
          className={cn(
            "inline-flex min-h-9 min-w-11 items-center justify-center rounded-full px-2 text-sm font-bold",
            o.current ? "bg-white text-sea-900 shadow-sm" : "text-sea-700 hover:text-sea-900",
          )}
        >
          {o.short}
        </a>
      ))}
    </nav>
  );
}
