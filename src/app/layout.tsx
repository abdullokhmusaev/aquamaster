// The real root layout (with <html>) is `[locale]/layout.tsx`. This pass-through exists so the
// global `not-found.tsx` can render for paths outside the locale segment (next-intl pattern).
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
