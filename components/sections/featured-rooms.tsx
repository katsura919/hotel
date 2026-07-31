import { ArrowRight, Users } from "lucide-react"
import Link from "next/link"

import { Reveal } from "@/components/sections/reveal"
import { SectionHeading } from "@/components/sections/section-heading"
import type { PublicRoom } from "@/lib/queries/public"

type Props = {
  rooms: PublicRoom[]
  slug: string
  title?: string
}

export function FeaturedRooms({ rooms, slug, title = "Our Rooms" }: Props) {
  if (rooms.length === 0) return null

  return (
    <section className="bg-muted/40 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading title={title} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room, i) => (
            <Reveal key={room.id} delay={i * 0.08}>
            <Link
              href={`/${slug}/rooms/${room.slug}`}
              className="group bg-background flex h-full flex-col overflow-hidden shadow-sm ring-1 ring-black/5 transition-all hover:-translate-y-1 hover:shadow-xl"
              style={{ borderRadius: "var(--hotel-radius)" }}
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                {room.cover_image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={room.cover_image}
                    alt={room.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="bg-muted h-full w-full" />
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg font-semibold">{room.name}</h3>
                <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-sm">
                  <Users className="size-3.5" />
                  Up to {room.capacity} guests
                </p>
                <div className="mt-4 flex items-end justify-between pt-2">
                  <p className="text-xl font-bold">
                    ${Number(room.price).toFixed(0)}
                    <span className="text-muted-foreground text-sm font-normal">
                      {" "}
                      / night
                    </span>
                  </p>
                  <span
                    className="flex items-center gap-1 text-sm font-medium transition-transform group-hover:translate-x-0.5"
                    style={{ color: "var(--hotel-accent)" }}
                  >
                    View <ArrowRight className="size-4" />
                  </span>
                </div>
              </div>
            </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
