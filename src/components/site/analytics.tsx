"use client";

import Script from "next/script";
import { useEffect } from "react";

type Ym = (id: number, method: string, ...args: unknown[]) => void;
type Gtag = (...args: unknown[]) => void;

interface AnalyticsProps {
  gaId?: string;
  yandexId?: string;
}

/**
 * Decision A9: GA4 + Yandex Metrica, each only when its id is set, loaded after the page is
 * interactive. Clicks on any element with `data-cta` are reported as `cta_click` (GA) and a
 * `cta_<id>` goal (Yandex). Webvisor is off (privacy).
 */
export function Analytics({ gaId, yandexId }: AnalyticsProps) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-cta]");
      const cta = el?.dataset.cta;
      if (!cta) return;
      const w = window as unknown as { gtag?: Gtag; ym?: Ym };
      w.gtag?.("event", "cta_click", { cta, page_path: location.pathname, link_url: el.getAttribute("href") });
      if (yandexId) w.ym?.(Number(yandexId), "reachGoal", `cta_${cta}`);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [yandexId]);

  return (
    <>
      {gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(gaId)});`}
          </Script>
        </>
      )}
      {yandexId && (
        <Script id="ym-init" strategy="afterInteractive">
          {`(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(${Number(yandexId)},"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:false});`}
        </Script>
      )}
    </>
  );
}
