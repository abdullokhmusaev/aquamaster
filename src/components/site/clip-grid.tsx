"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";

import { cn } from "../ui/cn";
import { PlayIcon } from "./icons";

export interface ClipItem {
  id: string;
  /** Video file URL — NOT requested until the visitor opens the clip. */
  src: string;
  title: string;
  /** Filter keys this clip belongs to (topic, "best", …). */
  tags: string[];
  width: number;
  height: number;
  durationSec?: number;
  /** Small JPEG, loaded with the page. */
  poster: { src: string; width: number; height: number };
}

interface ClipGridProps {
  clips: ClipItem[];
  /** Optional filter chips. A clip matches a chip when `clip.tags` includes `tag` ("*" matches all). First chip is selected initially. */
  filters?: { tag: string; label: string }[];
  /** `play` is a template containing "{title}". */
  labels: { play: string; close: string };
  /** How many leading posters load eagerly (the rest are lazy). */
  eager?: number;
  className?: string;
}

function mmss(sec: number) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

/**
 * Poster tiles that open the video in a native <dialog>. The <video> element only exists while the
 * dialog is open, so no video bytes are downloaded until a visitor taps a tile; closing it stops
 * the download. All tiles are squares so portrait and square clips line up.
 */
export function ClipGrid({ clips, filters, labels, eager = 3, className }: ClipGridProps) {
  const [tag, setTag] = useState(filters?.[0]?.tag ?? "*");
  const [active, setActive] = useState<ClipItem | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const visible = useMemo(() => clips.filter((c) => tag === "*" || c.tags.includes(tag)), [clips, tag]);
  const chips = (filters ?? []).filter((f) => f.tag === "*" || clips.some((c) => c.tags.includes(f.tag)));

  const open = (c: ClipItem) => {
    setActive(c);
    dialog.current?.showModal();
  };

  return (
    <div>
      {chips.length > 1 && (
        <div role="group" className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {chips.map((f) => (
            <button
              key={f.tag}
              type="button"
              aria-pressed={tag === f.tag}
              onClick={() => setTag(f.tag)}
              className={cn(
                "min-h-11 shrink-0 rounded-full px-4 font-bold",
                tag === f.tag ? "bg-sea-700 text-white" : "bg-sea-50 text-sea-800 hover:bg-sea-100",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      <ul className={cn("grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3", className)}>
        {visible.map((c, i) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => open(c)}
              aria-label={labels.play.replace("{title}", c.title)}
              className="group relative block aspect-square w-full overflow-hidden rounded-[var(--radius-card)] bg-sea-900 text-left text-white"
            >
              <Image
                src={c.poster.src}
                alt=""
                width={c.poster.width}
                height={c.poster.height}
                unoptimized
                loading={i < eager ? "eager" : "lazy"}
                sizes="(min-width: 768px) 33vw, 50vw"
                className="size-full object-cover transition duration-300 group-hover:scale-105"
              />
              <span aria-hidden className="absolute inset-0 grid place-items-center">
                <span className="grid size-14 place-items-center rounded-full bg-coral-600 shadow-lg transition group-hover:scale-110 sm:size-16">
                  <PlayIcon className="size-6 sm:size-7" />
                </span>
              </span>
              {c.durationSec ? (
                <span aria-hidden className="absolute top-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-xs font-bold">
                  {mmss(c.durationSec)}
                </span>
              ) : null}
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3 pt-8 text-sm leading-snug font-bold sm:text-base">
                {c.title}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        onClose={() => setActive(null)}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        aria-label={active?.title}
        className="m-auto max-h-[96vh] max-w-[96vw] overflow-visible rounded-2xl bg-transparent p-0 backdrop:bg-black/85"
      >
        {active && (
          <div className="relative">
            <video
              key={active.id}
              src={active.src}
              poster={active.poster.src}
              controls
              autoPlay
              playsInline
              preload="auto"
              style={{
                aspectRatio: `${active.width} / ${active.height}`,
                height: `min(80vh, calc(92vw * ${active.height} / ${active.width}))`,
              }}
              className="block max-w-[92vw] rounded-2xl bg-black"
            />
            <p className="mt-2 px-2 text-center font-bold text-white">{active.title}</p>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="absolute top-3 right-3 min-h-11 rounded-full bg-white px-4 font-bold text-ink shadow"
            >
              {labels.close}
            </button>
          </div>
        )}
      </dialog>
    </div>
  );
}
