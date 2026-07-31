"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { getCurrentBusiness } from "@/lib/queries/business"
import { slugify } from "@/lib/slug"
import { createClient } from "@/lib/supabase/server"
import { roomSchema } from "@/lib/validations/room"

export type RoomFormState = { error?: string }

function parse(formData: FormData) {
  return roomSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    capacity: formData.get("capacity"),
    featured: formData.get("featured") === "on" || formData.get("featured") === "true",
    cover_image: formData.get("cover_image"),
  })
}

// Try the base slug, then base-2, base-3… until one is free for this business.
async function uniqueSlug(
  supabase: Awaited<ReturnType<typeof createClient>>,
  businessId: string,
  base: string,
): Promise<string> {
  const { data } = await supabase
    .from("rooms")
    .select("slug")
    .eq("business_id", businessId)
    .like("slug", `${base}%`)

  const taken = new Set((data ?? []).map((r) => r.slug))
  if (!taken.has(base)) return base
  for (let i = 2; i < 1000; i++) {
    const candidate = `${base}-${i}`
    if (!taken.has(candidate)) return candidate
  }
  return `${base}-${Date.now().toString(36)}`
}

export async function createRoom(
  formData: FormData,
): Promise<RoomFormState> {
  const parsed = parse(formData)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." }
  }

  const business = await getCurrentBusiness()
  if (!business) redirect("/onboarding")

  const supabase = await createClient()
  const slug = await uniqueSlug(supabase, business.id, slugify(parsed.data.name))

  const { error } = await supabase.from("rooms").insert({
    business_id: business.id,
    slug,
    name: parsed.data.name,
    description: parsed.data.description || null,
    price: parsed.data.price,
    capacity: parsed.data.capacity,
    featured: parsed.data.featured,
    cover_image: parsed.data.cover_image || null,
  })
  if (error) return { error: error.message }

  revalidatePath("/dashboard/rooms")
  redirect("/dashboard/rooms")
}

export async function updateRoom(
  id: string,
  formData: FormData,
): Promise<RoomFormState> {
  const parsed = parse(formData)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." }
  }

  const business = await getCurrentBusiness()
  if (!business) redirect("/onboarding")

  const supabase = await createClient()
  // Slug stays stable across renames to keep public URLs from breaking.
  const { error } = await supabase
    .from("rooms")
    .update({
      name: parsed.data.name,
      description: parsed.data.description || null,
      price: parsed.data.price,
      capacity: parsed.data.capacity,
      featured: parsed.data.featured,
      cover_image: parsed.data.cover_image || null,
    })
    .eq("id", id)
    .eq("business_id", business.id)
  if (error) return { error: error.message }

  revalidatePath("/dashboard/rooms")
  redirect("/dashboard/rooms")
}

export async function deleteRoom(id: string) {
  const business = await getCurrentBusiness()
  if (!business) redirect("/onboarding")

  const supabase = await createClient()
  await supabase
    .from("rooms")
    .delete()
    .eq("id", id)
    .eq("business_id", business.id)

  revalidatePath("/dashboard/rooms")
}
