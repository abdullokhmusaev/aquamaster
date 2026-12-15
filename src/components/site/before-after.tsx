"use client";

import Image from "next/image";
import { useId, useState } from "react";

export interface LocalizedImage {
  src: string;
  width: number;
  height: number;
  alt: string;
  blurDataURL?: string;
}

interface BeforeAfterProps {
  before: LocalizedImage;
  after: LocalizedImage;
  labels: { before: string; after: string; compare: string };
  sizes?: string;
  priority?: boolean;
}

/**
 * Before/after comparison: CSS clip-path + a native range input (keyboard, touch, screen readers).
 * Both images must share an aspect ratio (spec 03 → Media).
 */
export function BeforeAfter({ before, after, labels, sizes = "(min-width: 1024px) 50vw, 100vw", priority }: BeforeAfterProps) {
  const [pos, setPos] = useState(50);
  const id = useId();
  const blur = (img: LocalizedImage) => (img.blurDataURL ? { placeholder: "blur" as const, blurDataURL: img.blurDataURL } : {});

  return (
    <div
      className="relative overflow-hidden rounded-[var(--radius-card)] bg-sea-100 select-none"
      style={{ aspectRatio: `${after.width} / ${after.height}` }}
    >
      <Image src={after.src} alt={after.alt} fill sizes={sizes} priority={priority} className="object-cover" {...blur(after)} />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Image src={before.src} alt={before.alt} fill sizes={sizes} priority={priority} className="object-cover" {...blur(before)} />
      </div>

      <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/60 px-3 py-1 text-sm font-bold text-white">
        {labels.before}
      </span>
      <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-sea-700/90 px-3 py-1 text-sm font-bold text-white">
        {labels.after}
      </span>

      <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${pos}%` }}>
        <span className="absolute top-1/2 left-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-sea-800 shadow-lg">
          ⇆
        </span>
      </div>

      <label htmlFor={id} className="sr-only">
        {labels.compare}
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-valuetext={`${labels.before} ${pos}% · ${labels.after} ${100 - pos}%`}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0 focus-visible:opacity-0"
      />
      <span className="pointer-events-none absolute inset-0 rounded-[var(--radius-card)] ring-coral-500 ring-offset-2 [input:focus-visible~&]:ring-2" />
    </div>
  );
}
