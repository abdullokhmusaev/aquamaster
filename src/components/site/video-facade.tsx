"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { cn } from "../ui/cn";
import { PlayIcon } from "./icons";

export interface FacadeVideo {
  kind: "file" | "youtube" | "telegram";
  src: string;
  title: string;
  vertical?: boolean;
  poster?: { src: string; alt: string; blurDataURL?: string };
}

/**
 * Click-to-load video (decision A7): only a poster + play button until tapped, then the player /
 * embed loads. Keeps third-party JS off the page until the visitor asks for it.
 */
export function VideoFacade({ video, playLabel }: { video: FacadeVideo; playLabel: string }) {
  const [active, setActive] = useState(false);
  const tgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active || video.kind !== "telegram" || !tgRef.current) return;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://telegram.org/js/telegram-widget.js?22";
    s.setAttribute("data-telegram-post", video.src);
    s.setAttribute("data-width", "100%");
    tgRef.current.appendChild(s);
  }, [active, video.kind, video.src]);

  const ratio = video.vertical ? "9 / 16" : "16 / 9";

  if (active && video.kind === "telegram") {
    return <div ref={tgRef} className="min-h-64 overflow-hidden rounded-[var(--radius-card)] bg-white" />;
  }

  return (
    <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-sea-900" style={{ aspectRatio: ratio }}>
      {active && video.kind === "youtube" && (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.src)}?autoplay=1&playsinline=1&rel=0`}
          title={video.title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      )}
      {active && video.kind === "file" && (
        <video src={video.src} controls autoPlay playsInline className="absolute inset-0 size-full object-cover" />
      )}
      {!active && (
        <button
          type="button"
          onClick={() => setActive(true)}
          aria-label={playLabel}
          className="group absolute inset-0 grid place-items-center text-white"
        >
          {video.poster ? (
            <Image
              src={video.poster.src}
              alt={video.poster.alt}
              fill
              sizes="(min-width: 768px) 33vw, 100vw"
              className="object-cover"
              {...(video.poster.blurDataURL ? { placeholder: "blur" as const, blurDataURL: video.poster.blurDataURL } : {})}
            />
          ) : (
            <span aria-hidden className="absolute inset-0 bg-gradient-to-br from-sea-600 to-sea-950" />
          )}
          <span className={cn("relative grid size-16 place-items-center rounded-full bg-coral-600 shadow-lg transition group-hover:scale-105")}>
            <PlayIcon className="size-7" />
          </span>
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-left font-bold">
            {video.title}
          </span>
        </button>
      )}
    </div>
  );
}
