import type { Context } from "grammy";

import type { Person } from "~/server/services/customers";
import type { BotLocale } from "./texts";

/** Fields set by the `loadPerson` middleware for private-chat messages. */
export interface PersonFlavor {
  person?: Person;
  isNewPerson?: boolean;
  locale?: BotLocale;
}

export type BotContext = Context & PersonFlavor;

/** Links shown under the welcome message (hidden when not set / not public). */
export interface BotLinks {
  siteUrl?: string;
  channelUrl?: string;
  instagramUrl?: string;
}
