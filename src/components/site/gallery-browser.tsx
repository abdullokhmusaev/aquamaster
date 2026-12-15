"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";

import { cn } from "../ui/cn";
import { BeforeAfter, type LocalizedImage } from "./before-after";

export interface BrowserItem {
  id: string;
  serviceSlugs: string[];
  caption: string;
  meta?: string;
  before?: LocalizedImage;
  after?: LocalizedImage;
  images: LocalizedImage[];
}

interface GalleryBrowserProps {
  items: BrowserItem[];
  filters: { slug: string; label: string }[];
  labels: { all: string; before: string; after: string; compare: string; close: string; openPhoto: string };
}

/** Filter chips (client-side) + before/after pairs + photo grid with a native <dialog> lightbox. */
export function GalleryBrowser({ items, filters, labels }: GalleryBrowserProps) {
  const [filter, setFilter] = useState<string | null>(null);
  const [open, setOpen] = useState<LocalizedImage | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const visible = useMemo(
    () => (filter ? items.filter((i) => i.serviceSlugs.includes(filter)) : items),
    [items, filter],
  );
  const usedFilters = filters.filter((f) => items.some((i) => i.serviceSlugs.includes(f.slug)));

  const show = (img: LocalizedImage) => {
    setOpen(img);
    dialog.current?.showModal();
  };

  return (
    <div>
      {usedFilters.length > 1 && (
        <div role="group" className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {[{ slug: null, label: labels.all }, ...usedFilters].map((f) => (
            <button
              key={f.slug ?? "all"}
              type="button"
              aria-pressed={filter === f.slug}
              onClick={() => setFilter(f.slug)}
              className={cn(
                "min-h-11 shrink-0 rounded-full px-4 font-bold",
                filter === f.slug ? "bg-sea-700 text-white" : "bg-sea-50 text-sea-800 hover:bg-sea-100",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      <ul className="grid gap-6 md:grid-cols-2">
        {visible.map((item) => (
          <li key={item.id} className="space-y-3">
            {item.before && item.after && (
              <BeforeAfter before={item.before} after={item.after} labels={labels} />
            )}
            {item.images.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {item.images.map((img) => (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => show(img)}
                    aria-label={labels.openPhoto.replace("{alt}", img.alt)}
                    className="relative aspect-square overflow-hidden rounded-xl"
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="(min-width: 768px) 16vw, 33vw"
                      className="object-cover transition hover:scale-105"
                      {...(img.blurDataURL ? { placeholder: "blur" as const, blurDataURL: img.blurDataURL } : {})}
                    />
                  </button>
                ))}
              </div>
            )}
            <p className="font-bold">{item.caption}</p>
            {item.meta && <p className="text-sm text-muted">{item.meta}</p>}
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="m-auto max-h-[92vh] max-w-[95vw] rounded-2xl bg-transparent p-0 backdrop:bg-black/80"
      >
        {open && (
          <div className="relative">
            <Image src={open.src} alt={open.alt} width={open.width} height={open.height} sizes="95vw" className="max-h-[88vh] w-auto rounded-2xl" />
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="absolute top-3 right-3 min-h-11 rounded-full bg-white px-4 font-bold text-ink"
            >
              {labels.close}
            </button>
          </div>
        )}
      </dialog>
    </div>
  );
}
