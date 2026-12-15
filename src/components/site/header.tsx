import Link from "next/link";

import { ButtonLink } from "../ui/button-link";
import { cn } from "../ui/cn";
import { Container } from "../ui/container";
import { MenuIcon, TelegramIcon } from "./icons";
import { LanguageSwitch } from "./language-switch";
import { Logo } from "./logo";
import type { CtaLink, LanguageOption, NavItem } from "./types";

interface HeaderProps {
  brand: string;
  homeHref: string;
  nav: NavItem[];
  languages: LanguageOption[];
  cta: CtaLink;
  labels: { openMenu: string; mainNav: string; language: string };
}

/** Site header. The mobile menu is a native <details> disclosure — no client JS. */
export function Header({ brand, homeHref, nav, languages, cta, labels }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <Container className="flex h-16 items-center justify-between gap-3">
        <Logo brand={brand} href={homeHref} />

        <nav aria-label={labels.mainNav} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={item.current ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-full px-3 text-[0.95rem] font-semibold",
                    item.current ? "bg-sea-50 text-sea-900" : "text-ink/80 hover:text-sea-800",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitch options={languages} label={labels.language} className="hidden sm:flex" />
          <ButtonLink href={cta.href} ctaId={cta.ctaId} icon={<TelegramIcon />} className="hidden md:inline-flex">
            {cta.label}
          </ButtonLink>

          <details className="group relative lg:hidden">
            <summary
              aria-label={labels.openMenu}
              className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full text-sea-900 hover:bg-sea-50 [&::-webkit-details-marker]:hidden"
            >
              <MenuIcon className="size-6" />
            </summary>
            <div className="absolute right-0 mt-2 w-72 rounded-[var(--radius-card)] border border-line bg-white p-3 shadow-[var(--shadow-card)]">
              <nav aria-label={labels.mainNav}>
                <ul className="flex flex-col">
                  {nav.map((item) => (
                    <li key={item.key}>
                      <Link
                        href={item.href}
                        aria-current={item.current ? "page" : undefined}
                        className={cn(
                          "flex min-h-11 items-center rounded-xl px-3 font-semibold",
                          item.current ? "bg-sea-50 text-sea-900" : "text-ink hover:bg-sea-50",
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                <LanguageSwitch options={languages} label={labels.language} />
              </div>
            </div>
          </details>
        </div>
      </Container>
    </header>
  );
}
