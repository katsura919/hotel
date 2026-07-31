"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { getCurrentBusiness } from "@/lib/queries/business"
import { createClient } from "@/lib/supabase/server"

export type GalleryFormState = { error?: string }

export async function addGalleryImage(
  _prev: GalleryFormState,
  formData: FormData,
): Promise<GalleryFormState> {
  const image_url = String(formData.get("image_url") ?? "").trim()
  const category = String(formData.get("category") ?? "").trim()
  if (!image_url) return { error: "Add an image first." }

  const business = await getCurrentBusiness()
  if (!business) redirect("/onboarding")

  const supabase = await createClient()
  const { error } = await supabase.from("gallery").insert({
    business_id: business.id,
    image_url,
    category: category || null,
  })
  if (error) return { error: error.message }

  revalidatePath("/dashboard/gallery")
  return {}
}

export async function deleteGalleryImage(id: string) {
  const business = await getCurrentBusiness()
  if (!business) redirect("/onboarding")

  const supabase = await createClient()
  await supabase
    .from("gallery")
    .delete()
    .eq("id", id)
    .eq("business_id", business.id)

  revalidatePath("/dashboard/gallery")
}
