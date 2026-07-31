import { BedDouble, CalendarClock, Images } from "lucide-react"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getCurrentBusiness } from "@/lib/queries/business"
import { createClient } from "@/lib/supabase/server"

export default async function OverviewPage() {
  const business = await getCurrentBusiness()
  if (!business) return null

  const supabase = await createClient()

  const [rooms, pending, gallery] = await Promise.all([
    supabase
      .from("rooms")
      .select("id", { count: "exact", head: true })
      .eq("business_id", business.id),
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("business_id", business.id)
      .eq("status", "Pending"),
    supabase
      .from("gallery")
      .select("id", { count: "exact", head: true })
      .eq("business_id", business.id),
  ])

  const stats = [
    { label: "Rooms", value: rooms.count ?? 0, icon: BedDouble },
    { label: "Pending bookings", value: pending.count ?? 0, icon: CalendarClock },
    { label: "Gallery photos", value: gallery.count ?? 0, icon: Images },
  ]

  const published = business.published

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Overview</h1>
        <p className="text-muted-foreground text-sm">
          {published
            ? "Your landing page is live."
            : "Your landing page is not published yet."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-muted-foreground text-sm font-medium">
                {label}
              </CardTitle>
              <Icon className="text-muted-foreground size-4" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
