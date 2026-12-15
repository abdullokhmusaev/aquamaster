import Link from "next/link";

import { Container } from "../ui/container";
import { TodoBadge } from "../ui/todo-badge";
import { ClockIcon, InstagramIcon, PhoneIcon, PinIcon, TelegramIcon } from "./icons";
import { Logo } from "./logo";
import type { CtaLink, NavItem, PhoneLink } from "./types";

interface FooterProps {
  brand: string;
  homeHref: string;
  tagline: string;
  phones: PhoneLink[];
  nav: NavItem[];
  social: { channel: CtaLink; instagram?: CtaLink; bot: CtaLink };
  labels: { open247: string; coverage: string; contacts: string; follow: string; rights: string; siteNav: string };
  privacy: CtaLink;
}

export function Footer({ brand, homeHref, tagline, phones, nav, social, labels, privacy }: FooterProps) {
  const socialLinks = [
    { ...social.bot, icon: <TelegramIcon /> },
    { ...social.channel, icon: <TelegramIcon /> },
    ...(social.instagram ? [{ ...social.instagram, icon: <InstagramIcon /> }] : []),
  ];
  return (
    <footer className="bg-sea-950 text-sea-100">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4 lg:col-span-1">
          <Logo brand={brand} href={homeHref} invert />
          <p className="text-sea-200">{tagline}</p>
          <p className="flex items-center gap-2 font-bold text-white">
            <ClockIcon className="size-5 text-sea-300" /> {labels.open247}
          </p>
          <p className="flex items-start gap-2">
            <PinIcon className="mt-0.5 size-5 shrink-0 text-sea-300" /> {labels.coverage}
          </p>
        </div>

        <div>
          <h2 className="mb-3 font-bold text-white">{labels.contacts}</h2>
          <ul className="space-y-1">
            {phones.map((p, i) => (
              <li key={`${p.href}-${i}`}>
                <a href={p.href} className="inline-flex min-h-11 items-center gap-2 hover:text-white">
                  <PhoneIcon className="size-4 text-sea-300" />
                  <span>
                    <span className="font-semibold text-white">{p.display}</span> — {p.name}
                  </span>
                  {p.placeholder && <TodoBadge note="Real phone number" />}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label={labels.siteNav}>
          <ul className="grid grid-cols-2 gap-x-4 sm:grid-cols-1">
            {nav.map((item) => (
              <li key={item.key}>
                <Link href={item.href} className="inline-flex min-h-11 items-center hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-3 font-bold text-white">{labels.follow}</h2>
          <ul className="space-y-1">
            {socialLinks.map((s) => (
              <li key={s.href}>
                <a href={s.href} data-cta={s.ctaId} className="inline-flex min-h-11 items-center gap-2 hover:text-white">
                  <span className="text-sea-300">{s.icon}</span> {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-5 text-sm text-sea-200 sm:flex-row sm:items-center sm:justify-between">
          <p>{labels.rights}</p>
          <Link href={privacy.href} className="inline-flex min-h-11 items-center hover:text-white">
            {privacy.label}
          </Link>
        </Container>
      </div>
    </footer>
  );
}
