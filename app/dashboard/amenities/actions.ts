"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { getCurrentBusiness } from "@/lib/queries/business"
import { createClient } from "@/lib/supabase/server"

export type AmenityFormState = { error?: string }

export async function createAmenity(
  _prev: AmenityFormState,
  formData: FormData,
): Promise<AmenityFormState> {
  const name = String(formData.get("name") ?? "").trim()
  const icon = String(formData.get("icon") ?? "").trim()
  if (name.length < 2) return { error: "Enter an amenity name." }

  const business = await getCurrentBusiness()
  if (!business) redirect("/onboarding")

  const supabase = await createClient()
  const { error } = await supabase.from("amenities").insert({
    business_id: business.id,
    name,
    icon: icon || null,
  })
  if (error) return { error: error.message }

  revalidatePath("/dashboard/amenities")
  return {}
}

export async function deleteAmenity(id: string) {
  const business = await getCurrentBusiness()
  if (!business) redirect("/onboarding")

  const supabase = await createClient()
  await supabase
    .from("amenities")
    .delete()
    .eq("id", id)
    .eq("business_id", business.id)

  revalidatePath("/dashboard/amenities")
}
