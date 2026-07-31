"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { getCurrentBusiness } from "@/lib/queries/business"
import { slugify, validateSlug } from "@/lib/slug"
import { createClient } from "@/lib/supabase/server"

export type SettingsState = { error?: string; message?: string }

export type Theme = {
  primaryColor: string
  secondaryColor: string
  accentColor: string
  borderRadius: string
  fontFamily: string
  buttonStyle: string
}

export async function updateSettings(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const business = await getCurrentBusiness()
  if (!business) redirect("/onboarding")

  const name = String(formData.get("name") ?? "").trim()
  if (name.length < 2) return { error: "Enter your hotel name." }

  const slug = slugify(String(formData.get("slug") ?? "").trim())
  const check = validateSlug(slug)
  if (!check.valid) return { error: check.reason }

  const logo = String(formData.get("logo") ?? "").trim()
  const tagline = String(formData.get("tagline") ?? "").trim()
  const description = String(formData.get("description") ?? "").trim()
  const hero_image = String(formData.get("hero_image") ?? "").trim()
  const address = String(formData.get("address") ?? "").trim()
  const phone = String(formData.get("phone") ?? "").trim()
  const email = String(formData.get("email") ?? "").trim()

  const theme: Theme = {
    primaryColor: String(formData.get("primaryColor") ?? "#0f172a"),
    secondaryColor: String(formData.get("secondaryColor") ?? "#64748b"),
    accentColor: String(formData.get("accentColor") ?? "#f59e0b"),
    borderRadius: String(formData.get("borderRadius") ?? "0.5rem"),
    fontFamily: String(formData.get("fontFamily") ?? "sans"),
    buttonStyle: String(formData.get("buttonStyle") ?? "solid"),
  }

  const published = formData.get("published") === "on"

  const supabase = await createClient()
  const { error } = await supabase
    .from("businesses")
    .update({
      name,
      slug,
      logo: logo || null,
      tagline: tagline || null,
      description: description || null,
      hero_image: hero_image || null,
      address: address || null,
      phone: phone || null,
      email: email || null,
      theme,
      published,
    })
    .eq("id", business.id)

  if (error) {
    if (error.code === "23505") {
      return { error: "That URL is already taken. Try another." }
    }
    return { error: error.message }
  }

  revalidatePath("/dashboard", "layout")
  return { message: "Settings saved." }
}
