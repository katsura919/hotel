import { Builder } from "@/app/dashboard/builder/builder"
import type { HotelData } from "@/components/sections/section-renderer"
import { getCurrentBusiness } from "@/lib/queries/business"
import type { PublicRoom } from "@/lib/queries/public"
import {
  SECTION_DEFS,
  STARTER_SECTIONS,
  type SectionConfig,
  type SectionType,
} from "@/lib/sections/registry"
import { createClient } from "@/lib/supabase/server"

export default async function BuilderPage() {
  const business = await getCurrentBusiness()
  if (!business) return null

  const supabase = await createClient()

  const [roomsRes, amenitiesRes, galleryRes, pageRes] = await Promise.all([
    supabase
      .from("rooms")
      .select(
        "id, name, slug, description, price, capacity, featured, cover_image",
      )
      .eq("business_id", business.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("amenities")
      .select("id, name, icon")
      .eq("business_id", business.id)
      .order("name"),
    supabase
      .from("gallery")
      .select("id, image_url, category")
      .eq("business_id", business.id)
      .order("category"),
    supabase
      .from("pages")
      .select("id, published")
      .eq("business_id", business.id)
      .order("created_at")
      .limit(1)
      .maybeSingle(),
  ])

  let initialSections: {
    key: string
    type: SectionType
    config: SectionConfig
  }[] = []

  if (pageRes.data) {
    const { data: rows } = await supabase
      .from("page_sections")
      .select("id, type, config")
      .eq("page_id", pageRes.data.id)
      .order("position")
    initialSections = (rows ?? [])
      .filter((r) => r.type in SECTION_DEFS)
      .map((r) => ({
        key: r.id,
        type: r.type as SectionType,
        config: (r.config ?? {}) as SectionConfig,
      }))
  }

  // First-time builder: offer a starter layout instead of a blank page.
  if (initialSections.length === 0) {
    initialSections = STARTER_SECTIONS.map((type) => ({
      key: Math.random().toString(36).slice(2),
      type,
      config: { ...SECTION_DEFS[type].defaultConfig },
    }))
  }

  const data: HotelData = {
    slug: business.slug,
    business,
    rooms: (roomsRes.data ?? []) as PublicRoom[],
    amenities: amenitiesRes.data ?? [],
    gallery: galleryRes.data ?? [],
  }

  return (
    <Builder
      data={data}
      initialSections={initialSections}
      initialPublished={business.published}
    />
  )
}
