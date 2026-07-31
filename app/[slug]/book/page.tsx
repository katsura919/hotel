import Link from "next/link"
import { notFound } from "next/navigation"

import { requestBooking } from "@/app/[slug]/book/actions"
import { BookingForm } from "@/app/[slug]/book/booking-form"
import { getPublicBusiness, getPublicRooms } from "@/lib/queries/public"
import { themeToStyle, type HotelTheme } from "@/lib/theme"

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ room?: string }>
}) {
  const { slug } = await params
  const { room } = await searchParams
  const business = await getPublicBusiness(slug)
  if (!business) notFound()

  const rooms = await getPublicRooms(business.id)
  const action = requestBooking.bind(null, slug)

  return (
    <div style={themeToStyle(business.theme as HotelTheme)}>
      <div className="mx-auto max-w-lg px-6 py-12">
        <Link
          href={`/${slug}`}
          className="text-muted-foreground text-sm hover:underline"
        >
          ← {business.name}
        </Link>
        <h1 className="mt-4 text-3xl font-semibold">Request a Booking</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Send your details and {business.name} will confirm by email.
        </p>

        {rooms.length === 0 ? (
          <p className="text-muted-foreground mt-8 text-sm">
            No rooms are available to book right now.
          </p>
        ) : (
          <div className="mt-8">
            <BookingForm
              slug={slug}
              hotelName={business.name}
              rooms={rooms.map((r) => ({
                id: r.id,
                name: r.name,
                slug: r.slug,
                price: r.price,
              }))}
              preselectRoomSlug={room}
              action={action}
            />
          </div>
        )}
      </div>
    </div>
  )
}
