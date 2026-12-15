import Link from "next/link";

import { Container } from "../ui/container";
import { JsonLd } from "./json-ld";

interface PageHeaderProps {
  title: string;
  lead?: string;
  breadcrumbs: { href?: string; label: string }[];
  breadcrumbLabel: string;
  /** Absolute URL of this page; when set, BreadcrumbList JSON-LD is emitted. */
  currentUrl?: string;
  children?: React.ReactNode;
}

/** Inner-page hero: breadcrumbs, H1, lead, optional actions. */
export function PageHeader({ title, lead, breadcrumbs, breadcrumbLabel, currentUrl, children }: PageHeaderProps) {
  const ld = currentUrl
    ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((b, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: b.label,
          item: b.href ? new URL(b.href, currentUrl).toString() : currentUrl,
        })),
      }
    : null;
  return (
    <div className="bg-gradient-to-b from-sea-50 to-white">
      <JsonLd data={ld} />
      <Container className="pt-6 pb-10 sm:pt-8 sm:pb-14">
        <nav aria-label={breadcrumbLabel} className="mb-6 text-sm">
          <ol className="flex flex-wrap items-center gap-1 text-muted">
            {breadcrumbs.map((b, i) => (
              <li key={b.label} className="flex items-center gap-1">
                {i > 0 && <span aria-hidden>/</span>}
                {b.href ? (
                  <Link href={b.href} className="inline-flex min-h-8 items-center hover:text-sea-800">
                    {b.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="font-semibold text-ink">
                    {b.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">{title}</h1>
        {lead && <p className="mt-4 max-w-2xl text-lg text-muted">{lead}</p>}
        {children && <div className="mt-7 flex flex-col gap-3 sm:flex-row">{children}</div>}
      </Container>
    </div>
  );
}
