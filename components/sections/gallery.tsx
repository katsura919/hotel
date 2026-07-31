import { Reveal } from "@/components/sections/reveal"
import { SectionHeading } from "@/components/sections/section-heading"

type Item = { id: string; image_url: string; category: string | null }

export function Gallery({
  items,
  title = "Gallery",
}: {
  items: Item[]
  title?: string
}) {
  if (items.length === 0) return null

  return (
    <section className="bg-muted/40 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading title={title} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4">
          {items.map((item, i) => (
            <Reveal
              key={item.id}
              delay={(i % 4) * 0.06}
              className="group relative aspect-square overflow-hidden shadow-sm"
              style={{ borderRadius: "var(--hotel-radius)" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image_url}
                alt={item.category ?? ""}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              {item.category && (
                <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2.5 py-0.5 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                  {item.category}
                </span>
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
