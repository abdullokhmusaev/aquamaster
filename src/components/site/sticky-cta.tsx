import { ButtonLink } from "../ui/button-link";
import { PhoneIcon, TelegramIcon } from "./icons";
import type { CtaLink } from "./types";

/** Bottom bar on small screens: Telegram (bot) + Call. */
export function StickyCta({ telegram, call }: { telegram: CtaLink; call: CtaLink }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-md gap-2">
        <ButtonLink href={telegram.href} ctaId={telegram.ctaId} icon={<TelegramIcon />} className="flex-1">
          {telegram.label}
        </ButtonLink>
        <ButtonLink href={call.href} ctaId={call.ctaId} variant="secondary" icon={<PhoneIcon />} className="flex-1">
          {call.label}
        </ButtonLink>
      </div>
    </div>
  );
}
