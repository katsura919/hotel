"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { getCurrentBusiness } from "@/lib/queries/business"
import { createClient } from "@/lib/supabase/server"

// Confirms the room belongs to the current user's business before mutating.
async function assertOwnRoom(roomId: string) {
  const business = await getCurrentBusiness()
  if (!business) redirect("/onboarding")
  const supabase = await createClient()
  const { data } = await supabase
    .from("rooms")
    .select("id")
    .eq("id", roomId)
    .eq("business_id", business.id)
    .maybeSingle()
  if (!data) redirect("/dashboard/rooms")
  return supabase
}

export async function toggleRoomAmenity(
  roomId: string,
  amenityId: string,
  on: boolean,
) {
  const supabase = await assertOwnRoom(roomId)
  if (on) {
    await supabase
      .from("room_amenities")
      .upsert({ room_id: roomId, amenity_id: amenityId })
  } else {
    await supabase
      .from("room_amenities")
      .delete()
      .eq("room_id", roomId)
      .eq("amenity_id", amenityId)
  }
  revalidatePath(`/dashboard/rooms/${roomId}`)
}

export async function addRoomImage(roomId: string, imageUrl: string) {
  if (!imageUrl) return
  const supabase = await assertOwnRoom(roomId)
  const { count } = await supabase
    .from("room_images")
    .select("id", { count: "exact", head: true })
    .eq("room_id", roomId)
  await supabase
    .from("room_images")
    .insert({ room_id: roomId, image_url: imageUrl, position: count ?? 0 })
  revalidatePath(`/dashboard/rooms/${roomId}`)
}

export async function deleteRoomImage(roomId: string, imageId: string) {
  const supabase = await assertOwnRoom(roomId)
  await supabase.from("room_images").delete().eq("id", imageId)
  revalidatePath(`/dashboard/rooms/${roomId}`)
}
