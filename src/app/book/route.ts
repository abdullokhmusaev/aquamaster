import { type NextRequest } from "next/server";

import { DEFAULT_BOOK_PAYLOAD, parseStartPayload } from "~/lib/start-payload";
import { botDeepLink } from "~/lib/site-links";

export const dynamic = "force-dynamic";

/**
 * Short link for printed materials and Instagram: /book?src=ig_bio → 307 → t.me/<bot>?start=ig_bio.
 * A missing or invalid `src` falls back to `w_book`.
 */
export function GET(req: NextRequest): Response {
  const payload = parseStartPayload(req.nextUrl.searchParams.get("src")) ?? DEFAULT_BOOK_PAYLOAD;
  return Response.redirect(botDeepLink(payload), 307);
}
