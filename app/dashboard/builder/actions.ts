"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { getCurrentBusiness } from "@/lib/queries/business"
import { SECTION_DEFS, type SectionType } from "@/lib/sections/registry"
import { createClient } from "@/lib/supabase/server"

export type SavedSection = { type: SectionType; config: Record<string, unknown> }

async function getContext() {
  const business = await getCurrentBusiness()
  if (!business) redirect("/onboarding")
  const supabase = await createClient()
  const { data: page } = await supabase
    .from("pages")
    .select("id")
    .eq("business_id", business.id)
    .order("created_at")
    .limit(1)
    .maybeSingle()

  let pageId = page?.id
  if (!pageId) {
    // Self-heal: seed a page if onboarding didn't (older accounts).
    const { data: created } = await supabase
      .from("pages")
      .insert({ business_id: business.id, title: "Home" })
      .select("id")
      .single()
    pageId = created!.id
  }
  return { supabase, business, pageId }
}

// Replace-all save: wipe the page's sections and re-insert in order.
// Keeps the page itself published so visibility is controlled only by the
// site-level publish toggle (business.published).
export async function saveSections(sections: SavedSection[]) {
  const { supabase, business, pageId } = await getContext()

  const valid = sections.filter((s) => s.type in SECTION_DEFS)
  await supabase.from("page_sections").delete().eq("page_id", pageId)

  if (valid.length > 0) {
    await supabase.from("page_sections").insert(
      valid.map((s, i) => ({
        page_id: pageId,
        type: s.type,
        position: i,
        config: s.config,
        section_version: 1,
      })),
    )
  }

  await supabase.from("pages").update({ published: true }).eq("id", pageId)

  revalidatePath("/dashboard/builder")
  revalidatePath(`/${business.slug}`)
  return { ok: true }
}

// Site-level publish. The public page requires this (RLS gates on
// business.published). Also ensures the page row is published.
export async function setSitePublished(published: boolean) {
  const { supabase, business, pageId } = await getContext()
  await supabase.from("pages").update({ published: true }).eq("id", pageId)
  await supabase
    .from("businesses")
    .update({ published })
    .eq("id", business.id)

  revalidatePath("/dashboard", "layout")
  revalidatePath(`/${business.slug}`)
  return { ok: true }
}
