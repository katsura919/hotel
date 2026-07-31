import "server-only"

import type { Business } from "@/lib/queries/business"
import { createClient } from "@/lib/supabase/server"

export type PublicRoom = {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  capacity: number
  featured: boolean
  cover_image: string | null
}

// RLS only exposes rows whose business is published, but we still filter by
// slug + published here for clarity and correct 404s.
export async function getPublicBusiness(slug: string): Promise<Business | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("businesses")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle()
  return data as Business | null
}

export async function getPublicRooms(businessId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("rooms")
    .select(
      "id, name, slug, description, price, capacity, featured, cover_image",
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
  return (data ?? []) as PublicRoom[]
}

export async function getPublicAmenities(businessId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("amenities")
    .select("id, name, icon")
    .eq("business_id", businessId)
    .order("name")
  return data ?? []
}

export async function getPublicGallery(businessId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("gallery")
    .select("id, image_url, category")
    .eq("business_id", businessId)
    .order("category")
  return data ?? []
}

export type PublicSection = {
  id: string
  type: string
  position: number
  config: Record<string, unknown>
}

// Sections of the business's published page, in order. RLS also enforces
// page.published + business.published.
export async function getPublicSections(
  businessId: string,
): Promise<PublicSection[]> {
  const supabase = await createClient()
  const { data: page } = await supabase
    .from("pages")
    .select("id")
    .eq("business_id", businessId)
    .eq("published", true)
    .order("created_at")
    .limit(1)
    .maybeSingle()
  if (!page) return []

  const { data } = await supabase
    .from("page_sections")
    .select("id, type, position, config")
    .eq("page_id", page.id)
    .order("position")
  return (data ?? []) as PublicSection[]
}

export async function getPublicRoom(businessId: string, roomSlug: string) {
  const supabase = await createClient()
  const { data: room } = await supabase
    .from("rooms")
    .select(
      "id, name, slug, description, price, capacity, featured, cover_image",
    )
    .eq("business_id", businessId)
    .eq("slug", roomSlug)
    .maybeSingle()
  if (!room) return null

  const [{ data: images }, { data: links }] = await Promise.all([
    supabase
      .from("room_images")
      .select("id, image_url")
      .eq("room_id", room.id)
      .order("position"),
    supabase.from("room_amenities").select("amenity_id").eq("room_id", room.id),
  ])

  const amenityIds = (links ?? []).map((l) => l.amenity_id)
  let amenities: { id: string; name: string; icon: string | null }[] = []
  if (amenityIds.length > 0) {
    const { data } = await supabase
      .from("amenities")
      .select("id, name, icon")
      .in("id", amenityIds)
    amenities = data ?? []
  }

  return { room: room as PublicRoom, images: images ?? [], amenities }
}
