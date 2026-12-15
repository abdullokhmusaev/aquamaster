import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";

/** Minimal router so the tRPC plumbing stays type-correct while the MVP has no real routers. */
export const healthRouter = createTRPCRouter({
  ping: publicProcedure.query(() => ({ ok: true as const })),
});
