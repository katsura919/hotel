import { Reveal } from "@/components/sections/reveal"
import { SectionHeading } from "@/components/sections/section-heading"

type Amenity = { id: string; name: string; icon: string | null }

export function Amenities({
  amenities,
  title = "Amenities",
}: {
  amenities: Amenity[]
  title?: string
}) {
  if (amenities.length === 0) return null

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
      <SectionHeading title={title} />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {amenities.map((a, i) => (
          <Reveal
            key={a.id}
            delay={i * 0.04}
            className="bg-background flex flex-col items-center gap-3 p-6 text-center shadow-sm ring-1 ring-black/5 transition-shadow hover:shadow-md"
            style={{ borderRadius: "var(--hotel-radius)" }}
          >
            <span
              className="flex size-12 items-center justify-center text-xl"
              style={{
                background: "color-mix(in oklab, var(--hotel-accent) 15%, transparent)",
                color: "var(--hotel-accent)",
                borderRadius: "var(--hotel-radius)",
              }}
            >
              {a.icon || "★"}
            </span>
            <span className="text-sm font-medium">{a.name}</span>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
