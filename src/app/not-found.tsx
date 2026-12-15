import "~/styles/globals.css";

import Link from "next/link";

import { BRAND_NAME } from "~/content/site";
import { routing } from "~/i18n/routing";

// Rendered only for requests the locale middleware doesn't handle (e.g. /api/unknown, /foo.txt).
// No locale is known here, so it shows the default locale and a link home.
export default function GlobalNotFound() {
  return (
    <html lang={routing.defaultLocale}>
      <body className="grid min-h-screen place-items-center p-8 text-center">
        <div>
          <p className="text-6xl font-extrabold text-sea-700">404</p>
          <Link href={`/${routing.defaultLocale}`} className="mt-4 inline-block font-bold text-coral-600 underline">
            {BRAND_NAME}
          </Link>
        </div>
      </body>
    </html>
  );
}
