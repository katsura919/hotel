import { AmenityManager } from "@/app/dashboard/amenities/amenity-manager"
import { getCurrentBusiness } from "@/lib/queries/business"
import { createClient } from "@/lib/supabase/server"

export default async function AmenitiesPage() {
  const business = await getCurrentBusiness()
  if (!business) return null

  const supabase = await createClient()
  const { data: amenities } = await supabase
    .from("amenities")
    .select("id, name, icon")
    .eq("business_id", business.id)
    .order("name")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Amenities</h1>
        <p className="text-muted-foreground text-sm">
          Define amenities once, then attach them to rooms.
        </p>
      </div>
      <AmenityManager amenities={amenities ?? []} />
    </div>
  )
}
