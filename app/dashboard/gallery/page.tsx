import { GalleryManager } from "@/app/dashboard/gallery/gallery-manager"
import { getCurrentBusiness } from "@/lib/queries/business"
import { createClient } from "@/lib/supabase/server"

export default async function GalleryPage() {
  const business = await getCurrentBusiness()
  if (!business) return null

  const supabase = await createClient()
  const { data: items } = await supabase
    .from("gallery")
    .select("id, image_url, category")
    .eq("business_id", business.id)
    .order("category")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Gallery</h1>
        <p className="text-muted-foreground text-sm">
          Upload photos of your hotel, grouped by category.
        </p>
      </div>
      <GalleryManager items={items ?? []} />
    </div>
  )
}
