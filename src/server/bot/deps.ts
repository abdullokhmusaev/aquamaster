import type { Db } from "~/server/db/types";
import type { BotLinks } from "./context";
import type { StaffNotifier } from "./notify-staff";

/** Everything handlers need, injected by `createBot` (keeps handlers free of env/globals). */
export interface BotDeps {
  db: Db;
  links: BotLinks;
  staff: StaffNotifier;
}
