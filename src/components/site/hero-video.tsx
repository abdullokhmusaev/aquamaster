"use client";

import { useEffect, useRef } from "react";

interface HeroVideoProps {
  mp4: string;
  webm?: string;
  poster: string;
}

/**
 * Muted background loop (decision A7). The poster paints first; the video only plays when the
 * visitor hasn't asked for reduced motion or data saving.
 */
export function HeroVideo({ mp4, webm, poster }: HeroVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (reduced || conn?.saveData) return;
    v.preload = "auto";
    void v.play().catch(() => undefined);
  }, []);

  return (
    <video
      ref={ref}
      aria-hidden
      muted
      loop
      playsInline
      preload="none"
      poster={poster}
      className="absolute inset-0 size-full object-cover"
    >
      {webm && <source src={webm} type="video/webm" />}
      <source src={mp4} type="video/mp4" />
    </video>
  );
}
