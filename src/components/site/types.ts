/** Shared prop shapes for site chrome components. */
export interface NavItem {
  key: string;
  href: string;
  label: string;
  current?: boolean;
}

export interface LanguageOption {
  locale: string;
  href: string;
  label: string;
  short: string;
  current: boolean;
}

export interface CtaLink {
  href: string;
  label: string;
  ctaId?: string;
}

export interface PhoneLink {
  name: string;
  display: string;
  href: string;
  placeholder?: boolean;
}
