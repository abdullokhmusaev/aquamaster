import createMiddleware from "next-intl/middleware";

import { routing } from "./i18n/routing";

// Next 15: `middleware.ts` (Next 16 renames it to `proxy.ts`).
export default createMiddleware(routing);

export const config = {
  // Everything except API routes, /book, Next internals and files with an extension.
  matcher: ["/((?!api|book|trpc|_next|_vercel|.*\\..*).*)"],
};
