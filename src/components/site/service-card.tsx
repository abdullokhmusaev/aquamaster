import Link from "next/link";

import { ArrowIcon } from "./icons";

interface ServiceCardProps {
  href: string;
  icon: string;
  title: string;
  summary: string;
  moreLabel: string;
}

export function ServiceCard({ href, icon, title, summary, moreLabel }: ServiceCardProps) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:border-sea-300"
    >
      <span aria-hidden className="mb-4 grid size-12 place-items-center rounded-2xl bg-sea-50 text-2xl">
        {icon}
      </span>
      <h3 className="text-lg font-extrabold text-ink">{title}</h3>
      <p className="mt-2 flex-1 text-muted">{summary}</p>
      <span className="mt-4 inline-flex items-center gap-1 font-bold text-sea-700 group-hover:text-sea-900">
        {moreLabel} <ArrowIcon className="size-4" />
      </span>
    </Link>
  );
}
