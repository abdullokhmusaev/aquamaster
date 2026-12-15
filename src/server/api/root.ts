import { healthRouter } from "~/server/api/routers/health";
import { createCallerFactory, createTRPCRouter } from "~/server/api/trpc";

/**
 * Primary tRPC router.
 *
 * MVP: only a health check. The marketing site reads `src/content` directly and the bot calls
 * `src/server/services` directly. Real routers arrive with the future Mini App / mobile app
 * (see docs/specs/01-architecture.md → "Future path").
 */
export const appRouter = createTRPCRouter({
  health: healthRouter,
});

export type AppRouter = typeof appRouter;

export const createCaller = createCallerFactory(appRouter);
