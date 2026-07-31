import Link from "next/link"
import { notFound } from "next/navigation"

import { Footer } from "@/components/sections/footer"
import { getPublicBusiness, getPublicRoom } from "@/lib/queries/public"
import { themeToStyle, type HotelTheme } from "@/lib/theme"

export default async function RoomDetailPage({
  params,
}: {
  params: Promise<{ slug: string; roomSlug: string }>
}) {
  const { slug, roomSlug } = await params
  const business = await getPublicBusiness(slug)
  if (!business) notFound()

  const result = await getPublicRoom(business.id, roomSlug)
  if (!result) notFound()

  const { room, images, amenities } = result
  const gallery = room.cover_image
    ? [{ id: "cover", image_url: room.cover_image }, ...images]
    : images

  return (
    <div style={themeToStyle(business.theme as HotelTheme)}>
      <div className="mx-auto max-w-5xl px-6 py-12">
        <Link
          href={`/${slug}`}
          className="text-muted-foreground text-sm hover:underline"
        >
          ← {business.name}
        </Link>

        <h1 className="mt-4 text-3xl font-semibold">{room.name}</h1>
        <p className="text-muted-foreground mt-1">
          ${Number(room.price).toFixed(0)} / night · up to {room.capacity} guests
        </p>

        {gallery.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
            {gallery.map((img) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={img.id}
                src={img.image_url}
                alt={room.name}
                className="aspect-square w-full object-cover"
                style={{ borderRadius: "var(--hotel-radius)" }}
              />
            ))}
          </div>
        )}

        {room.description && (
          <p className="mt-8 leading-relaxed whitespace-pre-line">
            {room.description}
          </p>
        )}

        {amenities.length > 0 && (
          <div className="mt-8">
            <h2 className="font-semibold">Amenities</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {amenities.map((a) => (
                <li
                  key={a.id}
                  className="border px-3 py-1 text-sm"
                  style={{ borderRadius: "var(--hotel-radius)" }}
                >
                  {a.icon && <span className="mr-1">{a.icon}</span>}
                  {a.name}
                </li>
              ))}
            </ul>
          </div>
        )}

        <Link
          href={`/${slug}/book?room=${room.slug}`}
          className="mt-10 inline-block px-6 py-3 font-medium text-white transition hover:opacity-90"
          style={{
            background: "var(--hotel-accent)",
            borderRadius: "var(--hotel-radius)",
          }}
        >
          Request Booking
        </Link>
      </div>
      <Footer name={business.name} />
    </div>
  )
}
