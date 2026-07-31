"use server"

import { redirect } from "next/navigation"

import { slugify, validateSlug } from "@/lib/slug"
import { createClient } from "@/lib/supabase/server"

export type OnboardingState = { error?: string }

export async function createBusiness(
  _prev: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const name = String(formData.get("name") ?? "").trim()
  if (name.length < 2) return { error: "Enter your hotel name." }

  // Prefer a user-supplied slug, else derive from the name.
  const rawSlug = String(formData.get("slug") ?? "").trim()
  const slug = slugify(rawSlug || name)

  const check = validateSlug(slug)
  if (!check.valid) return { error: check.reason }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  // One business per user (MVP). Bail if they already have one.
  const { data: existing } = await supabase
    .from("businesses")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle()
  if (existing) redirect("/dashboard")

  const { data: business, error } = await supabase
    .from("businesses")
    .insert({ user_id: user.id, name, slug })
    .select("id")
    .single()

  if (error) {
    // 23505 = unique_violation on slug.
    if (error.code === "23505") {
      return { error: "That URL is already taken. Try another." }
    }
    return { error: error.message }
  }

  // Seed a default landing page so the builder has something to edit.
  await supabase
    .from("pages")
    .insert({ business_id: business.id, title: "Home" })

  redirect("/dashboard")
}
