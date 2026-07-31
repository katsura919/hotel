import { notFound } from "next/navigation"

import { updateRoom } from "@/app/dashboard/rooms/actions"
import {
  RoomAmenities,
  RoomImages,
} from "@/app/dashboard/rooms/[id]/room-relations"
import { RoomForm } from "@/app/dashboard/rooms/room-form"
import { getCurrentBusiness } from "@/lib/queries/business"
import { createClient } from "@/lib/supabase/server"

export default async function EditRoomPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const business = await getCurrentBusiness()
  if (!business) return null

  const supabase = await createClient()
  const { data: room } = await supabase
    .from("rooms")
    .select("id, name, description, price, capacity, featured, cover_image")
    .eq("id", id)
    .eq("business_id", business.id)
    .maybeSingle()

  if (!room) notFound()

  const [amenitiesRes, linkedRes, imagesRes] = await Promise.all([
    supabase
      .from("amenities")
      .select("id, name, icon")
      .eq("business_id", business.id)
      .order("name"),
    supabase.from("room_amenities").select("amenity_id").eq("room_id", room.id),
    supabase
      .from("room_images")
      .select("id, image_url")
      .eq("room_id", room.id)
      .order("position"),
  ])

  const action = updateRoom.bind(null, room.id)

  return (
    <div className="max-w-2xl space-y-10">
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Edit room</h1>
        <RoomForm
          action={action}
          submitLabel="Save changes"
          defaultValues={{
            name: room.name,
            description: room.description ?? "",
            price: room.price,
            capacity: room.capacity,
            featured: room.featured,
            cover_image: room.cover_image ?? "",
          }}
        />
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Amenities</h2>
        <RoomAmenities
          roomId={room.id}
          amenities={amenitiesRes.data ?? []}
          selectedIds={(linkedRes.data ?? []).map((r) => r.amenity_id)}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Photos</h2>
        <RoomImages roomId={room.id} images={imagesRes.data ?? []} />
      </section>
    </div>
  )
}
