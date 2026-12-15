import { ButtonLink } from "../ui/button-link";
import { InstagramIcon, PhoneIcon, TelegramIcon } from "./icons";
import type { CtaLink } from "./types";

interface CtaBannerProps {
  title: string;
  lead?: string;
  primary: CtaLink;
  call?: CtaLink;
  links?: { href: string; label: string; kind: "telegram" | "instagram" }[];
}

export function CtaBanner({ title, lead, primary, call, links = [] }: CtaBannerProps) {
  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-sea-700 via-sea-800 to-sea-950 p-8 text-white sm:p-12">
      <div aria-hidden className="absolute -top-16 -right-16 size-64 rounded-full bg-sea-400/20 blur-2xl" />
      <h2 className="relative max-w-2xl text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{title}</h2>
      {lead && <p className="relative mt-3 max-w-xl text-lg text-sea-100">{lead}</p>}
      <div className="relative mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <ButtonLink href={primary.href} ctaId={primary.ctaId} size="lg" icon={<TelegramIcon />}>
          {primary.label}
        </ButtonLink>
        {call && (
          <ButtonLink href={call.href} ctaId={call.ctaId} size="lg" variant="light" icon={<PhoneIcon />}>
            {call.label}
          </ButtonLink>
        )}
      </div>
      {links.length > 0 && (
        <ul className="relative mt-6 flex flex-wrap gap-x-6 gap-y-1">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="inline-flex min-h-11 items-center gap-2 font-semibold text-sea-100 hover:text-white">
                {l.kind === "instagram" ? <InstagramIcon /> : <TelegramIcon />} {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
