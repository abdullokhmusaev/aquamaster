import Image from "next/image";

interface TestimonialListProps {
  items: { id: string; name: string; text: string; image?: { src: string; width: number; height: number; alt: string } }[];
}

export function TestimonialList({ items }: TestimonialListProps) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {items.map((t) => (
        <figure key={t.id} className="rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-card)]">
          {t.image && (
            <Image src={t.image.src} width={t.image.width} height={t.image.height} alt={t.image.alt} className="mb-4 rounded-xl" sizes="(min-width: 768px) 33vw, 100vw" />
          )}
          <blockquote className="text-ink">“{t.text}”</blockquote>
          <figcaption className="mt-3 font-bold text-sea-800">— {t.name}</figcaption>
        </figure>
      ))}
    </div>
  );
}
